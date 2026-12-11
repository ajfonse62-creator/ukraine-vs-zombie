const { app, BrowserWindow } = require('electron');
const fs = require('fs');
const path = require('path');

app.whenReady().then(() => {
  const win = new BrowserWindow({
    width: 980,
    height: 640,
    autoHideMenuBar: true,
    backgroundColor: '#111111'
  });

  win.loadURL('data:text/html;charset=utf-8,').then(() => {
    const gameCode = fs.readFileSync(path.join(__dirname, 'game.js'), 'utf8');
    win.webContents.executeJavaScript(gameCode);
  });
});

app.on('window-all-closed', () => app.quit());
