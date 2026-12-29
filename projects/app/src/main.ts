import '@nvidia-elements/themes/fonts/inter.css';
import '@nvidia-elements/themes/index.css';
import '@nvidia-elements/themes/dark.css';
import '@nvidia-elements/styles/layout.css';
import '@nvidia-elements/styles/typography.css';
import '@nvidia-elements/core/page/define.js';
import '@nvidia-elements/core/page-header/define.js';
import '@nvidia-elements/core/button/define.js';
import { bindRuntimeCheck } from './runtime.js';

const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const updateTheme = () => {
  document.documentElement.setAttribute('nve-theme', systemTheme.matches ? 'dark' : 'light');
};
systemTheme.addEventListener('change', updateTheme);
updateTheme();

const button = document.getElementById('check-runtime');
const status = document.getElementById('runtime-status');
if (button && status) {
  bindRuntimeCheck(button, status);
}
