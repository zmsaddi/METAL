import React from 'react';
import ReactDOM from 'react-dom/client';
import App from '@presentation/App';
import '@app/index.css';

// Set document direction to RTL
document.documentElement.dir = 'rtl';
document.documentElement.lang = 'ar';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
