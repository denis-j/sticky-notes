import React from 'react';
import ReactDOM from 'react-dom/client';
import { NoteManager } from '../components/NoteManager';
import styles from './styles.css?inline';

const init = () => {
  const hostId = 'sticky-notes-extension-host';
  
  // Verhindern doppelter Injections
  if (document.getElementById(hostId)) return;

  const host = document.createElement('div');
  host.id = hostId;
  // Wichtig: Der Host muss "durchlässig" sein für Klicks auf die Seite, 
  // aber unsere Notizen darin müssen klickbar sein.
  // Wir setzen pointer-events: none auf den Container im CSS, und pointer-events: auto auf die Notizen.
  host.style.position = 'fixed';
  host.style.top = '0';
  host.style.left = '0';
  host.style.width = '100vw';
  host.style.height = '100vh';
  host.style.zIndex = '2147483647'; // Max Z-Index
  host.style.pointerEvents = 'none'; // Lässt Klicks durch auf die Webseite

  document.body.appendChild(host);

  const shadow = host.attachShadow({ mode: 'open' });

  // Styles injecten
  const styleElement = document.createElement('style');
  styleElement.textContent = `
    ${styles}
    .sticky-notes-container {
      width: 100%;
      height: 100%;
      pointer-events: none;
    }
    .sticky-note {
      pointer-events: auto; /* Notizen wieder interaktiv machen */
    }
  `;
  shadow.appendChild(styleElement);

  const root = ReactDOM.createRoot(shadow);
  root.render(
    <React.StrictMode>
      <NoteManager />
    </React.StrictMode>
  );
};

// Warten bis DOM bereit ist oder direkt starten
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

