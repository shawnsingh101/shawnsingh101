import { createRoot } from 'react-dom/client';
import { App } from './App';
import 'katex/dist/katex.min.css';
import './coverScale';
import './styles.css';

createRoot(document.getElementById('root')!).render(<App />);
