import { createRoot } from 'react-dom/client';
import './styles/app.css';
import './styles/studio.css';
import './styles/ui.css';
import './styles/gallery.css';
import './styles/docs-site.css';
import App from './App.jsx';
import { custom } from './lib/custom.js';

custom.load(); // re-register icons the user saved in the Studio
createRoot(document.getElementById('root')).render(<App />);
