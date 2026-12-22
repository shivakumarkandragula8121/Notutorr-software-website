const { app, BrowserWindow, Menu, shell, ipcMain } = require('electron');
const path = require('path');
const fs = require('fs');
const http = require('http');
const https = require('https');
const crypto = require('crypto');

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
const LIVE_ORIGIN = (process.env.NOTUTORR_LIVE_URL || 'https://www.notutorr.com').replace(/\/+$/, '');
let backendStarted = false;
let offlineFallbackLoaded = false;

const appIconPath = process.platform === 'win32'
  ? path.join(__dirname, '../build/icon.ico')
  : path.join(__dirname, '../build/icon.png');

function startBackend() {
  if (isDev || backendStarted) {
    // In dev, backend runs separately on port 3031 via npm run server
    return;
  }
  backendStarted = true;

  try {
    const runtimeEnvPath = path.join(__dirname, 'runtime.env');
    const rootEnvPath = path.join(__dirname, '..', '.env');
    const envPath = fs.existsSync(runtimeEnvPath) ? runtimeEnvPath : rootEnvPath;
    if (fs.existsSync(envPath)) {
      const envLines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
      for (const line of envLines) {
        const trimmed = line.trim();
        if (!trimmed || trimmed.startsWith('#')) continue;
        const eqIdx = trimmed.indexOf('=');
        if (eqIdx === -1) continue;
        const key = trimmed.slice(0, eqIdx).trim();
        let val = trimmed.slice(eqIdx + 1).trim();
        if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
          val = val.slice(1, -1);
        }
        if (!(key in process.env)) {
          process.env[key] = val;
        }
      }
    }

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

const isAdminBuild =
  fs.existsSync(path.join(__dirname, 'admin-mode.flag')) ||
  process.argv.includes('--admin');

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440,
    height: 920,
    minWidth: 1024,
    minHeight: 700,
    frame: false,
    autoHideMenuBar: true,
    title: isAdminBuild
      ? 'Notutorr Admin Panel — Management Dashboard'
      : 'Notutorr Study Space — UPSC Civil Services Preparation Platform',
    icon: appIconPath,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.cjs'),
    },
    backgroundColor: '#0F172A',
    show: false,
  });

  mainWindow.webContents.on('did-fail-load', (_event, errorCode, errorDescription, validatedURL, isMainFrame) => {
    console.error('[Electron] Failed to load:', errorCode, errorDescription, validatedURL);
    if (
      !isDev &&
      isMainFrame &&
      !offlineFallbackLoaded &&
      errorCode !== -3 &&
      validatedURL &&
      validatedURL.startsWith(LIVE_ORIGIN)
    ) {
      offlineFallbackLoaded = true;
      console.warn('[Electron] Live server unreachable; starting local offline fallback.');
      startBackend();
      mainWindow.loadFile(
        path.join(__dirname, '../dist/index.html'),
        isAdminBuild ? { hash: '/admin' } : undefined
      );
    }
  });

  // Allow keyboard refresh shortcuts (F5, Ctrl/Cmd+R, Ctrl/Cmd+Shift+R) for instant sync
  mainWindow.webContents.on('before-input-event', (event, input) => {
    const isReloadKey = input.key === 'F5' || ((input.control || input.meta) && input.key.toLowerCase() === 'r');
    if (isReloadKey && input.type === 'keyDown') {
      event.preventDefault();
      if (input.shift) {
        mainWindow.webContents.reloadIgnoringCache();
      } else {
        mainWindow.webContents.reload();
      }
    }
  });

  // Open external links in default browser while keeping OAuth, payment & Notutorr popups in-app
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (
      url.includes('razorpay.com') ||
      url.includes('accounts.google.com') ||
      url.includes('notutorr.com')
    ) {
      return { action: 'allow' };
    }
    if (url.startsWith('http:') || url.startsWith('https:')) {
      shell.openExternal(url);
      return { action: 'deny' };
    }
    return { action: 'allow' };
  });

  const showSafetyTimer = setTimeout(() => {
    if (mainWindow && !mainWindow.isDestroyed() && !mainWindow.isVisible()) {
      mainWindow.show();
    }
  }, 4000);

  mainWindow.once('ready-to-show', () => {
    clearTimeout(showSafetyTimer);
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.show();
    }
  });

  if (isDev) {
    mainWindow.loadURL(isAdminBuild ? 'http://localhost:3030/#/admin' : 'http://localhost:3030');
  } else {
    // Load the live web application directly so every Admin Panel update & deploy is reflected immediately
    const liveUrl = isAdminBuild ? `${LIVE_ORIGIN}/admin` : `${LIVE_ORIGIN}/app`;
    mainWindow.loadURL(liveUrl);
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  const emitMaximizeState = () => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send(
        'window-maximized-changed',
        mainWindow.isMaximized() || mainWindow.isFullScreen()
      );
    }
  };
  mainWindow.on('maximize', emitMaximizeState);
  mainWindow.on('unmaximize', emitMaximizeState);
  mainWindow.on('enter-full-screen', emitMaximizeState);
  mainWindow.on('leave-full-screen', emitMaximizeState);

  Menu.setApplicationMenu(null);
}

ipcMain.on('window-minimize', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.minimize();
  }
});

ipcMain.on('window-toggle-maximize', () => {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (mainWindow.isFullScreen()) {
    mainWindow.setFullScreen(false);
  } else if (mainWindow.isMaximized()) {
    mainWindow.unmaximize();
  } else {
    mainWindow.maximize();
  }
});

ipcMain.on('window-close', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.close();
  }
});

ipcMain.handle('window-is-maximized', () => {
  if (!mainWindow || mainWindow.isDestroyed()) return false;
  return mainWindow.isMaximized() || mainWindow.isFullScreen();
});

ipcMain.handle('get-app-version', () => {
  return app.getVersion();
});

let activeUpdateDownload = false;

function sendUpdateProgress(payload) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('force-update-progress', payload);
  }
}

function downloadFileWithRedirects(targetUrl, destPartPath, expectedSha256, maxRedirects = 8) {
  return new Promise((resolve, reject) => {
    const follow = (currentUrl, redirectsLeft) => {
      let parsed;
      try {
        parsed = new URL(currentUrl);
      } catch (err) {
        reject(new Error('Invalid update download URL.'));
        return;
      }

      const client = parsed.protocol === 'http:' ? http : https;
      const req = client.get(
        currentUrl,
        {
          headers: {
            'User-Agent': `Notutorr-Study-Space/${app.getVersion()}`,
          },
        },
        (res) => {
          const status = res.statusCode || 0;
          if (status >= 300 && status < 400 && res.headers.location) {
            res.resume();
            if (redirectsLeft <= 0) {
              reject(new Error('Too many redirects while downloading update.'));
              return;
            }
            const nextUrl = new URL(res.headers.location, currentUrl).toString();
            follow(nextUrl, redirectsLeft - 1);
            return;
          }

          if (status !== 200) {
            res.resume();
            reject(new Error(`Download failed with HTTP ${status}.`));
            return;
          }

          const totalBytes = parseInt(res.headers['content-length'] || '0', 10) || 0;
          let receivedBytes = 0;
          let lastEmitAt = 0;
          const hash = crypto.createHash('sha256');
          const outStream = fs.createWriteStream(destPartPath);

          res.on('data', (chunk) => {
            receivedBytes += chunk.length;
            hash.update(chunk);
            const now = Date.now();
            if (now - lastEmitAt >= 120) {
              lastEmitAt = now;
              const percent =
                totalBytes > 0 ? Math.min(99, Math.round((receivedBytes / totalBytes) * 100)) : null;
              sendUpdateProgress({
                stage: 'downloading',
                receivedBytes,
                totalBytes,
                percent,
              });
            }
          });

          res.pipe(outStream);

          outStream.on('finish', () => {
            outStream.close(() => {
              if (receivedBytes <= 0) {
                reject(new Error('Downloaded installer file was empty.'));
                return;
              }
              const actualSha256 = hash.digest('hex').toLowerCase();
              const normalizedExpected = String(expectedSha256 || '').trim().toLowerCase();
              if (normalizedExpected && actualSha256 !== normalizedExpected) {
                try {
                  fs.unlinkSync(destPartPath);
                } catch {}
                reject(new Error('Update package checksum verification failed. Please retry.'));
                return;
              }
              resolve({ receivedBytes, totalBytes, actualSha256 });
            });
          });

          outStream.on('error', (err) => {
            try {
              fs.unlinkSync(destPartPath);
            } catch {}
            reject(err);
          });

          res.on('error', (err) => {
            outStream.destroy();
            try {
              fs.unlinkSync(destPartPath);
            } catch {}
            reject(err);
          });
        }
      );

      req.on('error', (err) => reject(err));
      req.setTimeout(60000, () => {
        req.destroy(new Error('Update download timed out. Please check your connection.'));
      });
    };

    follow(targetUrl, maxRedirects);
  });
}

ipcMain.handle('force-update-download', async (_event, payload) => {
  if (activeUpdateDownload) {
    return { success: false, message: 'An update download is already in progress.' };
  }
  const { url, filename, expectedSha256 } = payload || {};
  if (!url || typeof url !== 'string') {
    return { success: false, message: 'Missing update download URL.' };
  }

  activeUpdateDownload = true;
  const safeName = path
    .basename(String(filename || 'Notutorr-Update-Installer.exe'))
    .replace(/[^a-zA-Z0-9._-]/g, '_');
  const updatesDir = path.join(app.getPath('temp'), 'notutorr-updates');
  const finalPath = path.join(updatesDir, safeName);
  const partPath = `${finalPath}.part`;

  try {
    fs.mkdirSync(updatesDir, { recursive: true });
    if (fs.existsSync(partPath)) fs.unlinkSync(partPath);
    if (fs.existsSync(finalPath)) fs.unlinkSync(finalPath);

    sendUpdateProgress({
      stage: 'downloading',
      receivedBytes: 0,
      totalBytes: 0,
      percent: 0,
    });

    const result = await downloadFileWithRedirects(url, partPath, expectedSha256);
    fs.renameSync(partPath, finalPath);

    sendUpdateProgress({
      stage: 'downloaded',
      receivedBytes: result.receivedBytes,
      totalBytes: result.totalBytes || result.receivedBytes,
      percent: 100,
      filePath: finalPath,
    });

    return { success: true, filePath: finalPath, receivedBytes: result.receivedBytes };
  } catch (err) {
    const msg = err && err.message ? err.message : 'Unable to download software update.';
    sendUpdateProgress({ stage: 'error', message: msg });
    return { success: false, message: msg };
  } finally {
    activeUpdateDownload = false;
  }
});

ipcMain.handle('force-update-install', async (_event, filePath) => {
  try {
    const updatesDir = path.resolve(path.join(app.getPath('temp'), 'notutorr-updates'));
    const resolvedTarget = path.resolve(String(filePath || ''));
    if (!resolvedTarget.startsWith(updatesDir + path.sep) || !fs.existsSync(resolvedTarget)) {
      return { success: false, message: 'Downloaded installer file not found. Please re-download.' };
    }

    sendUpdateProgress({ stage: 'installing', filePath: resolvedTarget, percent: 100 });

    const ext = path.extname(resolvedTarget).toLowerCase();
    const openError = await shell.openPath(resolvedTarget);
    if (openError) {
      return { success: false, message: `Could not launch installer: ${openError}` };
    }

    // Close running Electron app shortly after launching setup so NSIS/PKG can replace files cleanly
    if (ext === '.exe' || ext === '.msi' || ext === '.pkg') {
      setTimeout(() => {
        app.quit();
      }, 750);
    }

    return { success: true, filePath: resolvedTarget, autoQuit: ext === '.exe' || ext === '.msi' || ext === '.pkg' };
  } catch (err) {
    return {
      success: false,
      message: err && err.message ? err.message : 'Failed to start installer.',
    };
  }
});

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
  // Online mode connects directly to live Notutorr servers; local backend starts on-demand if offline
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
