const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  platform: process.platform,
  version: process.versions.electron,
  getAppVersion: () => ipcRenderer.invoke('get-app-version'),
  onNavigate: (callback) => ipcRenderer.on('navigate-to', (_event, value) => callback(value)),
  minimizeWindow: () => ipcRenderer.send('window-minimize'),
  toggleMaximizeWindow: () => ipcRenderer.send('window-toggle-maximize'),
  closeWindow: () => ipcRenderer.send('window-close'),
  isWindowMaximized: () => ipcRenderer.invoke('window-is-maximized'),
  onWindowMaximizedChange: (callback) => {
    const handler = (_event, isMax) => callback(isMax);
    ipcRenderer.on('window-maximized-changed', handler);
    return () => ipcRenderer.removeListener('window-maximized-changed', handler);
  },
  startForceUpdate: (payload) => ipcRenderer.invoke('force-update-download', payload),
  installForceUpdate: (filePath) => ipcRenderer.invoke('force-update-install', filePath),
  onForceUpdateProgress: (callback) => {
    const handler = (_event, data) => callback(data);
    ipcRenderer.on('force-update-progress', handler);
    return () => ipcRenderer.removeListener('force-update-progress', handler);
  },
});
