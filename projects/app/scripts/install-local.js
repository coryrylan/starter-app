import { execFileSync } from 'node:child_process';
import console from 'node:console';
import { lstat, mkdir, mkdtemp, readFile, rename, rm, rmdir } from 'node:fs/promises';
import { basename, join, resolve } from 'node:path';
import process from 'node:process';
import { fileURLToPath, URL } from 'node:url';

const projectDirectory = fileURLToPath(new URL('../', import.meta.url));

function readBundleProperty(plist, key) {
  return execFileSync('/usr/bin/plutil', ['-extract', key, 'raw', '-expect', 'string', '-n', '-o', '-', plist], {
    encoding: 'utf8'
  });
}

async function checkExistingApp(target, identifier) {
  const existing = await lstat(target).catch(error => {
    if (error.code === 'ENOENT') return undefined;
    throw error;
  });
  if (!existing) return undefined;

  const refused = `Refusing to replace ${target}. Expected an app bundle with identifier ${identifier}.`;
  const contents = join(target, 'Contents');
  const plist = join(contents, 'Info.plist');
  try {
    if (
      existing.isDirectory() &&
      (await lstat(contents)).isDirectory() &&
      (await lstat(plist)).isFile() &&
      readBundleProperty(plist, 'CFBundlePackageType') === 'APPL' &&
      readBundleProperty(plist, 'CFBundleIdentifier') === identifier
    ) {
      return existing;
    }
  } catch (error) {
    throw new Error(refused, { cause: error });
  }
  throw new Error(refused);
}

async function replaceApp({ incoming, target, backup, identifier }) {
  const existing = await checkExistingApp(target, identifier);
  if (existing) await rename(target, backup);
  try {
    if (existing) {
      const moved = await lstat(backup);
      if (moved.dev !== existing.dev || moved.ino !== existing.ino) {
        throw new Error(`The item at ${target} changed during installation.`);
      }
    }
    await rename(incoming, target);
  } catch (error) {
    if (existing) {
      await rename(backup, target).catch(restoreError => {
        throw new AggregateError([error, restoreError], `Could not restore the previous app from ${backup}`, {
          cause: error
        });
      });
    }
    throw error;
  }
  if (existing) await rm(backup, { recursive: true });
}

async function copyBundle(source, destination, identifier) {
  await mkdir(destination, { recursive: true });
  const target = join(destination, basename(source));
  const staging = await mkdtemp(join(destination, '.starter-app-install-'));
  const incoming = join(staging, 'incoming.app');
  try {
    execFileSync('/usr/bin/ditto', [source, incoming], { stdio: 'inherit' });
    await replaceApp({ incoming, target, backup: join(staging, 'previous.app'), identifier });
  } finally {
    await rm(incoming, { recursive: true, force: true });
    // Preserve the previous app if it could not be restored.
    await rmdir(staging).catch(error => {
      if (error.code !== 'ENOTEMPTY') throw error;
    });
  }

  return target;
}

async function install() {
  if (process.platform !== 'darwin') throw new Error('Local installation is supported on macOS only.');

  const config = new URL('../src-tauri/tauri.conf.json', import.meta.url);
  const { productName, identifier } = JSON.parse(await readFile(config, 'utf8'));
  if (!productName || basename(productName) !== productName) throw new Error('Set a productName in tauri.conf.json.');
  if (typeof identifier !== 'string' || !identifier) throw new Error('Set an identifier in tauri.conf.json.');

  const { target_directory: targetDirectory } = JSON.parse(
    execFileSync(
      'cargo',
      ['metadata', '--format-version', '1', '--no-deps', '--locked', '--manifest-path', 'src-tauri/Cargo.toml'],
      {
        cwd: projectDirectory,
        encoding: 'utf8'
      }
    )
  );
  execFileSync('pnpm', ['tauri', 'build', '--bundles', 'app', '--', '--locked'], {
    cwd: projectDirectory,
    stdio: 'inherit'
  });

  const source = join(targetDirectory, 'release', 'bundle', 'macos', `${productName}.app`);
  const destination = resolve(process.env.STARTER_APP_DESTINATION || '/Applications');
  const installed = await copyBundle(source, destination, identifier);
  const launchPath = `'${installed.replaceAll("'", "'\\''")}'`;
  console.log(`Installed: ${installed}`);
  console.log(`Launch with: /usr/bin/open ${launchPath}`);
}

install().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
