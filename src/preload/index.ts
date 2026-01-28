/**
 * Electron Preload Script
 * This runs in a sandboxed context and exposes safe APIs to the renderer
 */

import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods that allow the renderer process to use
// ipcRenderer without exposing the entire object
contextBridge.exposeInMainWorld('electronAPI', {
  // Database operations will be added here in Iteration 1
  // For now, just expose a hello method for testing
  hello: () => ipcRenderer.invoke('hello'),
});

// Type definitions for the exposed API
export interface ElectronAPI {
  hello: () => Promise<string>;
}

declare global {
  interface Window {
    electronAPI: ElectronAPI;
  }
}
