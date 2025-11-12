/**
 * MacSweeper - Main Electron Process
 * 
 * This file handles the Electron main process, including window creation,
 * window resizing based on difficulty level, and IPC communication with
 * the renderer process.
 */

const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');

let mainWindow = null;

/**
 * Calculates the optimal window size based on the selected difficulty level.
 * The window size is dynamically calculated to fit the game board perfectly.
 * 
 * @param {string} difficulty - The difficulty level: 'easy', 'intermediate', or 'expert'
 * @returns {Object} An object with width and height properties
 */
function calculateWindowSize(difficulty) {
  // Fixed cell size
  const cellSize = 30;
  const cellGap = 2;
  const boardPadding = 8; // 4px padding on each side (board-container padding)
  const gamePadding = 48; // 24px padding on each side (game-container padding)
  // Controls height: header (~50px) + header margin (20px) + difficulty buttons (~55px) + stats bar (~60px) + controls margin (20px) + padding (48px total)
  const controlsHeight = 253; // Header + controls space + padding
  
  const difficulties = {
    easy: { rows: 9, cols: 9 },
    intermediate: { rows: 16, cols: 16 },
    expert: { rows: 16, cols: 30 }
  };
  
  const config = difficulties[difficulty] || difficulties.intermediate;
  const boardWidth = config.cols * cellSize + (config.cols - 1) * cellGap + boardPadding;
  const boardHeight = config.rows * cellSize + (config.rows - 1) * cellGap + boardPadding;
  
  return {
    width: boardWidth + gamePadding,
    height: boardHeight + controlsHeight
  };
}

/**
 * Creates the main application window with appropriate size and settings.
 * The window is frameless and non-resizable to maintain a clean, game-focused UI.
 */
function createWindow() {
  const size = calculateWindowSize('intermediate');
  mainWindow = new BrowserWindow({
    width: size.width,
    height: size.height,
    minWidth: size.width,
    maxWidth: size.width,
    minHeight: size.height,
    maxHeight: size.height,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    frame: false,
    backgroundColor: '#f5f5f5',
    transparent: false,
    resizable: false
  });

  mainWindow.loadFile('index.html');
  
  // Open DevTools in development (comment out for production)
  // mainWindow.webContents.openDevTools();
}

/**
 * IPC handler for window resizing requests from the renderer process.
 * Resizes the window when the user changes difficulty levels.
 */
ipcMain.on('resize-window', (event, difficulty) => {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  
  const newSize = calculateWindowSize(difficulty);
  console.log(`Resizing window to ${difficulty}: ${newSize.width}x${newSize.height}`);
  
  // Temporarily enable resizing to allow size change
  mainWindow.setResizable(true);
  mainWindow.setMinimumSize(newSize.width, newSize.height);
  mainWindow.setMaximumSize(newSize.width, newSize.height);
  mainWindow.setSize(newSize.width, newSize.height, true); // true = animate
  mainWindow.setResizable(false);
  
  // Center window after resize
  setTimeout(() => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.center();
    }
  }, 100);
});

/**
 * IPC handler for window close requests from the renderer process.
 * Allows the custom close button to properly close the application.
 */
ipcMain.on('close-window', () => {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.close();
  }
});

/**
 * Initialize the application when Electron is ready.
 * Creates the main window and handles app activation events.
 */
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

/**
 * Handle application quit behavior.
 * On macOS, apps typically stay active even when all windows are closed.
 */
app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

