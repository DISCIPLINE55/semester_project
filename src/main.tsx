import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import './index.css'
import './styles/responsive.css'

// Register service worker for PWA functionality
import './registerSW'

createRoot(document.getElementById("root")!).render(<App />);
