const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  version: process.versions.electron,
  onNavigate: (callback) => ipcRenderer.on('navigate-to', (_event, value) => callback(value)),
});
