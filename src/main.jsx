import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import FeatureReview from './components/FeatureReview.jsx';
import './styles.css';
import './theme-pearl.css';
import './features.css';
import './home-v2.css';

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
    <FeatureReview />
  </React.StrictMode>,
);
