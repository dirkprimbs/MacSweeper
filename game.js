/**
 * MacSweeper - Game Logic
 * 
 * This class implements the core Minesweeper game logic, including:
 * - Board generation with safe first click
 * - Cell revelation and flood fill
 * - Flag and question mark management
 * - Win/loss detection
 * - Timer functionality
 * - Chording (left+right click on numbers)
 */

class MinesweeperGame {
    /**
     * Initializes a new Minesweeper game instance.
     * Sets up difficulty levels, game state, and event listeners.
     */
    constructor() {
        this.difficulties = {
            easy: { rows: 9, cols: 9, mines: 10 },
            intermediate: { rows: 16, cols: 16, mines: 40 },
            expert: { rows: 16, cols: 30, mines: 99 }
        };
        
        this.currentDifficulty = 'intermediate';
        this.board = [];
        this.revealed = [];
        this.flags = [];
        this.questionMarks = [];
        this.gameState = 'ready'; // ready, playing, won, lost
        this.timer = 0;
        this.timerInterval = null;
        this.firstClick = true;
        
        this.init();
    }
    
    /**
     * Initializes the game by setting up event listeners and resetting the board.
     */
    init() {
        this.setupEventListeners();
        this.reset();
    }
    
    /**
     * Sets up all event listeners for UI interactions:
     * - Difficulty selection buttons
     * - Reset button
     * - Close button
     */
    setupEventListeners() {
        // Difficulty buttons
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.difficulty-btn').forEach(b => b.classList.remove('active'));
                e.target.classList.add('active');
                this.currentDifficulty = e.target.dataset.difficulty;
                this.reset();
                // Resize after render completes - use requestAnimationFrame to ensure DOM is updated
                requestAnimationFrame(() => {
                    requestAnimationFrame(() => {
                        this.resizeWindow();
                    });
                });
            });
        });
        
        // Reset button
        document.getElementById('reset-btn').addEventListener('click', () => {
            this.reset();
        });
        
        // Close button
        const closeBtn = document.getElementById('close-btn');
        if (closeBtn) {
            closeBtn.addEventListener('click', () => {
                this.closeWindow();
            });
        }
    }
    
    /**
     * Requests the main process to resize the window based on current difficulty.
     * Uses IPC to communicate with the Electron main process.
     */
    resizeWindow() {
        const { ipcRenderer } = require('electron');
        console.log('Requesting window resize to:', this.currentDifficulty);
        ipcRenderer.send('resize-window', this.currentDifficulty);
    }
    
    /**
     * Closes the application window via IPC.
     */
    closeWindow() {
        const { ipcRenderer } = require('electron');
        ipcRenderer.send('close-window');
    }
    
    /**
     * Resets the game to its initial state.
     * Clears the board, resets flags, stops the timer, and prepares for a new game.
     */
    reset() {
        const config = this.difficulties[this.currentDifficulty];
        this.rows = config.rows;
        this.cols = config.cols;
        this.mineCount = config.mines;
        
        // Initialize arrays with correct dimensions (but board not generated yet)
        this.board = Array(this.rows).fill(null).map(() => 
            Array(this.cols).fill(0)
        );
        this.revealed = Array(this.rows).fill(null).map(() => 
            Array(this.cols).fill(false)
        );
        this.flags = Array(this.rows).fill(null).map(() => 
            Array(this.cols).fill(false)
        );
        this.questionMarks = Array(this.rows).fill(null).map(() => 
            Array(this.cols).fill(false)
        );
        this.gameState = 'ready';
        this.timer = 0;
        this.firstClick = true;
        
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
        
        this.updateTimer();
        this.updateMineCount();
        this.updateResetButton('😊');
        this.render();
        this.hideMessage();
    }
    
    /**
     * Generates a new game board with mines placed randomly.
     * Ensures the first click and its adjacent cells are always safe.
     * 
     * @param {number} firstClickRow - The row of the first cell clicked
     * @param {number} firstClickCol - The column of the first cell clicked
     */
    generateBoard(firstClickRow, firstClickCol) {
        // Initialize board
        this.board = Array(this.rows).fill(null).map(() => 
            Array(this.cols).fill(0)
        );
        this.revealed = Array(this.rows).fill(null).map(() => 
            Array(this.cols).fill(false)
        );
        this.flags = Array(this.rows).fill(null).map(() => 
            Array(this.cols).fill(false)
        );
        this.questionMarks = Array(this.rows).fill(null).map(() => 
            Array(this.cols).fill(false)
        );
        
        // Place mines (avoiding first click position)
        let minesPlaced = 0;
        while (minesPlaced < this.mineCount) {
            const row = Math.floor(Math.random() * this.rows);
            const col = Math.floor(Math.random() * this.cols);
            
            // Don't place mine on first click or adjacent cells
            if (this.board[row][col] !== -1 && 
                !(row === firstClickRow && col === firstClickCol) &&
                !(Math.abs(row - firstClickRow) <= 1 && Math.abs(col - firstClickCol) <= 1)) {
                this.board[row][col] = -1;
                minesPlaced++;
            }
        }
        
        // Calculate numbers
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (this.board[row][col] !== -1) {
                    let count = 0;
                    for (let dr = -1; dr <= 1; dr++) {
                        for (let dc = -1; dc <= 1; dc++) {
                            const nr = row + dr;
                            const nc = col + dc;
                            if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
                                if (this.board[nr][nc] === -1) count++;
                            }
                        }
                    }
                    this.board[row][col] = count;
                }
            }
        }
    }
    
    /**
     * Reveals a cell on the board. If it's the first click, generates the board.
     * Handles mine hits, flood fill for empty cells, and win detection.
     * 
     * @param {number} row - The row of the cell to reveal
     * @param {number} col - The column of the cell to reveal
     */
    revealCell(row, col) {
        if (this.gameState === 'won' || this.gameState === 'lost') return;
        if (this.revealed[row][col]) return;
        if (this.flags[row][col] || this.questionMarks[row][col]) return;
        
        // First click - generate board
        if (this.firstClick) {
            this.generateBoard(row, col);
            this.firstClick = false;
            this.gameState = 'playing';
            this.startTimer();
        }
        
        if (this.board[row][col] === -1) {
            // Hit a mine
            this.gameState = 'lost';
            this.revealAll();
            this.render();
            this.showMessage('Game Over! 💣', 'lost');
            this.updateResetButton('😢');
            this.stopTimer();
            return;
        }
        
        this.revealed[row][col] = true;
        
        // If cell is 0, reveal adjacent cells
        if (this.board[row][col] === 0) {
            for (let dr = -1; dr <= 1; dr++) {
                for (let dc = -1; dc <= 1; dc++) {
                    const nr = row + dr;
                    const nc = col + dc;
                    if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
                        if (!this.revealed[nr][nc] && !this.flags[nr][nc] && !this.questionMarks[nr][nc]) {
                            this.revealCell(nr, nc);
                        }
                    }
                }
            }
        }
        
        this.checkWin();
        this.render();
    }
    
    /**
     * Handles right-click events on cells.
     * Cycles through: none -> flag -> question mark -> none
     * 
     * @param {number} row - The row of the cell
     * @param {number} col - The column of the cell
     * @param {Event} event - The mouse event
     */
    handleRightClick(row, col, event) {
        event.preventDefault();
        if (this.gameState === 'won' || this.gameState === 'lost') return;
        if (this.revealed[row][col]) return;
        
        // Cycle through: none -> flag -> question mark -> none
        if (!this.flags[row][col] && !this.questionMarks[row][col]) {
            // Set flag
            this.flags[row][col] = true;
            this.questionMarks[row][col] = false;
        } else if (this.flags[row][col]) {
            // Switch to question mark
            this.flags[row][col] = false;
            this.questionMarks[row][col] = true;
        } else if (this.questionMarks[row][col]) {
            // Reset to none
            this.flags[row][col] = false;
            this.questionMarks[row][col] = false;
        }
        
        this.updateMineCount();
        this.render();
    }
    
    /**
     * Handles chording (left + right click) on revealed number cells.
     * If the number of adjacent flags matches the cell's number,
     * reveals all adjacent unflagged cells.
     * 
     * @param {number} row - The row of the cell
     * @param {number} col - The column of the cell
     * @param {Event} event - The mouse event
     */
    handleChord(row, col, event) {
        // Left + Right click on a revealed number
        if (!this.revealed[row][col] || this.board[row][col] === 0) return;
        if (this.gameState === 'won' || this.gameState === 'lost') return;
        
        // Count adjacent flags
        let flagCount = 0;
        const adjacentCells = [];
        
        for (let dr = -1; dr <= 1; dr++) {
            for (let dc = -1; dc <= 1; dc++) {
                const nr = row + dr;
                const nc = col + dc;
                if (nr >= 0 && nr < this.rows && nc >= 0 && nc < this.cols) {
                    if (this.flags[nr][nc]) {
                        flagCount++;
                    }
                    if (!this.revealed[nr][nc] && !this.flags[nr][nc] && !this.questionMarks[nr][nc]) {
                        adjacentCells.push({ row: nr, col: nc });
                    }
                }
            }
        }
        
        // If flag count matches the number, reveal all adjacent unflagged cells
        if (flagCount === this.board[row][col]) {
            let hitMine = false;
            adjacentCells.forEach(({ row: nr, col: nc }) => {
                if (this.board[nr][nc] === -1) {
                    hitMine = true;
                }
                this.revealCell(nr, nc);
            });
            
            if (hitMine) {
                this.gameState = 'lost';
                this.revealAll();
                this.render();
                this.showMessage('Game Over! 💣', 'lost');
                this.updateResetButton('😢');
                this.stopTimer();
            } else {
                this.checkWin();
                this.render();
            }
        }
    }
    
    /**
     * Checks if the player has won the game.
     * A win occurs when all non-mine cells have been revealed.
     */
    checkWin() {
        let revealedCount = 0;
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (this.revealed[row][col]) revealedCount++;
            }
        }
        
        const totalCells = this.rows * this.cols;
        if (revealedCount === totalCells - this.mineCount) {
            this.gameState = 'won';
            this.showMessage('You Win! 🎉', 'won');
            this.updateResetButton('😎');
            this.stopTimer();
        }
    }
    
    /**
     * Reveals all cells on the board (used when the game is lost).
     */
    revealAll() {
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                this.revealed[row][col] = true;
            }
        }
    }
    
    /**
     * Starts the game timer when the first cell is clicked.
     */
    startTimer() {
        if (this.timerInterval) return;
        this.timerInterval = setInterval(() => {
            this.timer++;
            this.updateTimer();
        }, 1000);
    }
    
    /**
     * Stops the game timer (called when game ends).
     */
    stopTimer() {
        if (this.timerInterval) {
            clearInterval(this.timerInterval);
            this.timerInterval = null;
        }
    }
    
    /**
     * Updates the timer display in the UI.
     */
    updateTimer() {
        document.getElementById('timer').textContent = this.timer;
    }
    
    /**
     * Updates the mine counter display based on flags placed.
     */
    updateMineCount() {
        let flagCount = 0;
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                if (this.flags[row][col]) flagCount++;
            }
        }
        const remaining = this.mineCount - flagCount;
        document.getElementById('mine-count').textContent = remaining;
    }
    
    /**
     * Updates the reset button emoji to reflect game state.
     * 
     * @param {string} emoji - The emoji to display (😊, 😢, 😎)
     */
    updateResetButton(emoji) {
        document.getElementById('reset-btn').textContent = emoji;
    }
    
    /**
     * Shows a game message (win or lose).
     * 
     * @param {string} text - The message text to display
     * @param {string} type - The message type: 'won' or 'lost'
     */
    showMessage(text, type) {
        const messageEl = document.getElementById('game-message');
        messageEl.textContent = text;
        messageEl.className = `game-message ${type}`;
        messageEl.style.display = 'block';
    }
    
    /**
     * Hides the game message.
     */
    hideMessage() {
        document.getElementById('game-message').style.display = 'none';
    }
    
    /**
     * Renders the game board to the DOM.
     * Creates cell elements and sets up event listeners for each cell.
     */
    render() {
        const container = document.getElementById('board-container');
        container.innerHTML = '';
        container.style.gridTemplateColumns = `repeat(${this.cols}, 30px)`;
        container.style.gridTemplateRows = `repeat(${this.rows}, 30px)`;
        
        for (let row = 0; row < this.rows; row++) {
            for (let col = 0; col < this.cols; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                
                if (this.revealed[row][col]) {
                    cell.classList.add('revealed');
                    if (this.board[row][col] === -1) {
                        cell.textContent = '💣';
                        cell.classList.add('mine');
                    } else if (this.board[row][col] > 0) {
                        cell.textContent = this.board[row][col];
                        cell.classList.add(`number-${this.board[row][col]}`);
                    }
                } else {
                    if (this.flags[row][col]) {
                        cell.textContent = '🚩';
                        cell.classList.add('flagged');
                    } else if (this.questionMarks[row][col]) {
                        cell.textContent = '?';
                        cell.classList.add('question');
                    }
                }
                
                // Left + Right click (chording) - track mouse state
                let leftMouseDown = false;
                let rightMouseDown = false;
                let chordTriggered = false;
                
                cell.addEventListener('mousedown', (e) => {
                    if (e.button === 0) {
                        leftMouseDown = true;
                        if (rightMouseDown && this.revealed[row][col] && this.board[row][col] > 0) {
                            e.preventDefault();
                            chordTriggered = true;
                            this.handleChord(row, col, e);
                        }
                    } else if (e.button === 2) {
                        rightMouseDown = true;
                        if (leftMouseDown && this.revealed[row][col] && this.board[row][col] > 0) {
                            e.preventDefault();
                            chordTriggered = true;
                            this.handleChord(row, col, e);
                        }
                    }
                });
                
                cell.addEventListener('mouseup', (e) => {
                    if (e.button === 0) {
                        leftMouseDown = false;
                    } else if (e.button === 2) {
                        rightMouseDown = false;
                    }
                    // Reset chord flag after a short delay to prevent click from triggering
                    setTimeout(() => { chordTriggered = false; }, 10);
                });
                
                cell.addEventListener('mouseleave', () => {
                    leftMouseDown = false;
                    rightMouseDown = false;
                    chordTriggered = false;
                });
                
                // Left click
                cell.addEventListener('click', (e) => {
                    if (!chordTriggered && !rightMouseDown) {
                        this.revealCell(row, col);
                    }
                });
                
                // Right click - handle both cycling and chording
                cell.addEventListener('contextmenu', (e) => {
                    e.preventDefault();
                    if (leftMouseDown && this.revealed[row][col] && this.board[row][col] > 0) {
                        // Chording: left + right on revealed number
                        chordTriggered = true;
                        this.handleChord(row, col, e);
                    } else if (!this.revealed[row][col]) {
                        // Normal right-click cycling for unrevealed cells
                        this.handleRightClick(row, col, e);
                    }
                });
                
                container.appendChild(cell);
            }
        }
    }
}

/**
 * Initialize the game when the DOM is fully loaded.
 */
document.addEventListener('DOMContentLoaded', () => {
    new MinesweeperGame();
});

