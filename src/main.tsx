import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.tsx';
import 'primereact/resources/themes/saga-blue/theme.css'; // or any theme you’re using
import 'primereact/resources/primereact.min.css';
import 'primeicons/primeicons.css'; // ✅ This is the critical line
import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
