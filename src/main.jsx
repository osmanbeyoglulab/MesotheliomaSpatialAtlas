import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import ThemeSwitch from './components/ThemeSwitch.jsx';
import FeatureReview from './components/FeatureReview.jsx';
import './styles.css';
import './theme-pearl.css';
import './theme-classic.css';
import './features.css';
import './home-v2.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <ThemeSwitch />
    <FeatureReview />
  </React.StrictMode>,
);
