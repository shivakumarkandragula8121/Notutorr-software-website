const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');

// Prevent uncaught exceptions from triggering modal error dialogs
process.on('uncaughtException', (err) => {
  console.error('[Electron] Caught unhandled exception:', err);
});
process.on('unhandledRejection', (reason) => {
  console.error('[Electron] Caught unhandled rejection:', reason);
});

// Enforce single instance so port 3031 and files never collide
const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  console.log('[Electron] Another instance is already running. Focusing existing window and exiting.');
  app.quit();
  process.exit(0);
}

let mainWindow = null;

const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
const BACKEND_PORT = 3031;

const appIconPath = process.platform === 'win32'
  ? path.join(__dirname, '../build/icon.ico')
  : path.join(__dirname, '../build/icon.png');

function startBackend() {
  if (isDev) {
    // In dev, backend runs separately on port 3031 via npm run server
    return;
  }

  try {
    const userDataPath = app.getPath('userData');
    process.env.NOTUTORR_DATA_DIR = path.join(userDataPath, 'notutorr-data');
    process.env.PORT = BACKEND_PORT.toString();

    // In production, execute the bundled Express backend in-process
    const serverPath = path.join(__dirname, '..', 'dist-server', 'server.cjs');
    require(serverPath);
    console.log('[Electron] In-process Express backend server loaded successfully.');
  } catch (err) {
    console.error('[Electron] Error starting backend:', err);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1024,
    minHeight: 700,
    title: 'Notutorr Study Space — UPSC Civil Services Preparation Platform',
    icon: appIconPath,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
    },
    backgroundColor: '#0F172A',
    show: false,
  });

  mainWindow.webContents.on('did-fail-load', (event, errorCode, errorDescription) => {
    console.error('[Electron] Failed to load:', errorCode, errorDescription);
  });

  // Open links in external default browser
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http:') || url.startsWith('https:')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:3030');
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  createMenu();
}

function createMenu() {
  const template = [
    {
      label: 'Notutorr',
      submenu: [
        { label: 'About Notutorr Study Space', role: 'about' },
        { type: 'separator' },
        { label: 'Hide Notutorr', role: 'hide' },
        { label: 'Hide Others', role: 'hideOthers' },
        { label: 'Show All', role: 'unhide' },
        { type: 'separator' },
        { label: 'Quit Notutorr', role: 'quit' },
      ],
    },
    {
      label: 'Edit',
      submenu: [
        { role: 'undo' },
        { role: 'redo' },
        { type: 'separator' },
        { role: 'cut' },
        { role: 'copy' },
        { role: 'paste' },
        { role: 'selectAll' },
      ],
    },
    {
      label: 'View',
      submenu: [
        { role: 'reload' },
        { role: 'forceReload' },
        { role: 'toggleDevTools' },
        { type: 'separator' },
        { role: 'resetZoom' },
        { role: 'zoomIn' },
        { role: 'zoomOut' },
        { type: 'separator' },
        { role: 'togglefullscreen' },
      ],
    },
    {
      label: 'Help',
      submenu: [
        {
          label: 'Documentation & UPSC Guide',
          click: async () => {
            await shell.openExternal('https://upsc.gov.in');
          },
        },
        {
          label: 'Support & Help Desk',
          click: async () => {
            if (mainWindow) {
              mainWindow.webContents.send('navigate-to', 'help-desk');
            }
          },
        },
      ],
    },
  ];

  const menu = Menu.buildFromTemplate(template);
  Menu.setApplicationMenu(menu);
}

app.on('second-instance', () => {
  if (mainWindow) {
    if (mainWindow.isMinimized()) mainWindow.restore();
    mainWindow.focus();
  }
});

app.whenReady().then(() => {
  startBackend();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  // In-process Express server shuts down cleanly when Node/Electron process exits
});
