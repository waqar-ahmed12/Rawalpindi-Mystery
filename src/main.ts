/* Fonts are bundled (open licences), so the game looks the same offline. */
import '@fontsource/spectral/400.css';
import '@fontsource/spectral/400-italic.css';
import '@fontsource/spectral/600.css';
import '@fontsource/im-fell-english/400.css';
import '@fontsource/im-fell-english/400-italic.css';
import '@fontsource/kalam/400.css';
import '@fontsource/kalam/700.css';
import '@fontsource/courier-prime/400.css';
import '@fontsource/noto-nastaliq-urdu/400.css';
import '@fontsource/noto-sans-gurmukhi/400.css';
import '@fontsource/noto-sans-gujarati/400.css';
import './styles/main.css';
import { loadSettings } from './core/settings';
import { App } from './ui/app';

loadSettings();
new App(document.getElementById('app')!).start();
