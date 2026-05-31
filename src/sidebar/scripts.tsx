import React from 'react';
import { createRoot } from 'react-dom/client';
import { SidebarApp } from './SidebarApp';
import '../styles/globals.css';

const root = document.getElementById('root');
if (root) {
  createRoot(root).render(
    <React.StrictMode>
      <SidebarApp />
    </React.StrictMode>
  );
}
