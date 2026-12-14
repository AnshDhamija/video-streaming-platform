import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// The entry point mounts the reusable React application into the HTML root.
// Avoid re-running the original page controller scripts twice in development.
createRoot(document.getElementById('root')).render(<App />);
