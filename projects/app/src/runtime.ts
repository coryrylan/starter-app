import { invoke, isTauri } from '@tauri-apps/api/core';

export function bindRuntimeCheck(button: HTMLElement, status: HTMLElement): void {
  async function checkRuntime() {
    button.setAttribute('disabled', '');
    status.textContent = 'Checking runtime…';
    try {
      status.textContent = isTauri() ? `Desktop runtime (${await invoke<string>('get_runtime')})` : 'Browser preview';
    } catch {
      status.textContent = 'Could not check the desktop runtime. Try again.';
    } finally {
      button.removeAttribute('disabled');
    }
  }

  button.addEventListener('click', () => void checkRuntime());
}
