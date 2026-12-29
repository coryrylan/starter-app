import { invoke, isTauri } from '@tauri-apps/api/core';
import { beforeEach, expect, test, vi } from 'vitest';
import { bindRuntimeCheck } from './runtime.js';

vi.mock('@tauri-apps/api/core');

const invokeCommand = vi.mocked(invoke);
const isDesktop = vi.mocked(isTauri);

beforeEach(() => {
  vi.resetAllMocks();
});

function startRuntimeCheck() {
  const button = document.createElement('button');
  const status = document.createElement('p');
  bindRuntimeCheck(button, status);
  button.click();
  return { button, status };
}

test('reports the OS returned by the desktop command', async () => {
  isDesktop.mockReturnValue(true);
  invokeCommand.mockResolvedValue('macos');
  const { button, status } = startRuntimeCheck();

  expect(button.disabled).toBe(true);
  expect(status.textContent).toBe('Checking runtime…');
  expect(invokeCommand).toHaveBeenCalledWith('get_runtime');
  await vi.waitFor(() => {
    expect(status.textContent).toBe('Desktop runtime (macos)');
  });
  expect(button.disabled).toBe(false);
});

test('reports browser preview without making an IPC call', () => {
  isDesktop.mockReturnValue(false);
  const { button, status } = startRuntimeCheck();

  expect(status.textContent).toBe('Browser preview');
  expect(invokeCommand).not.toHaveBeenCalled();
  expect(button.disabled).toBe(false);
});

test('shows a native error and lets the user retry', async () => {
  isDesktop.mockReturnValue(true);
  invokeCommand.mockRejectedValueOnce(new Error('IPC unavailable')).mockResolvedValueOnce('linux');
  const { button, status } = startRuntimeCheck();

  await vi.waitFor(() => {
    expect(status.textContent).toBe('Could not check the desktop runtime. Try again.');
  });
  expect(button.disabled).toBe(false);

  button.click();
  await vi.waitFor(() => {
    expect(status.textContent).toBe('Desktop runtime (linux)');
  });
});
