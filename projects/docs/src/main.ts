import '@nvidia-elements/themes/fonts/inter.css';
import '@nvidia-elements/themes/index.css';
import '@nvidia-elements/themes/dark.css';
import '@nvidia-elements/styles/layout.css';
import '@nvidia-elements/styles/typography.css';
import '@nvidia-elements/core/button/define.js';
import '@nvidia-elements/core/card/define.js';
import '@nvidia-elements/core/divider/define.js';
import '@nvidia-elements/core/icon/define.js';
import '@nvidia-elements/core/icon/icons/computer.js';
import '@nvidia-elements/core/page/define.js';
import '@nvidia-elements/core/page-header/define.js';
import './styles.css';

const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
const updateTheme = () => {
  document.documentElement.setAttribute('nve-theme', systemTheme.matches ? 'dark' : 'light');
};
systemTheme.addEventListener('change', updateTheme);
updateTheme();
