# MacSweeper

A full-featured Minesweeper game built with Electron for Mac and Linux. Enjoy the classic puzzle game with a modern, clean interface and smooth gameplay.

![MacSweeper](https://img.shields.io/badge/platform-Mac%20%7C%20Linux-lightgrey)
![License](https://img.shields.io/badge/license-MIT-blue)

## Features

- **Three Difficulty Levels**: 
  - Easy: 9×9 grid with 10 mines
  - Intermediate: 16×16 grid with 40 mines
  - Expert: 16×30 grid with 99 mines
- **Right-Click Cycling**: Cycle through mine flag → question mark → reset
- **Chording**: Left + Right click on a number to reveal all adjacent unflagged cells (when flag count matches)
- **Timer**: Track your game time
- **Mine Counter**: Shows remaining mines based on flags placed
- **Safe First Click**: The first click is always safe, and adjacent cells are protected
- **Modern UI**: Beautiful, responsive design with smooth animations
- **Frameless Window**: Clean, game-focused interface

## Screenshots

*Add screenshots of your game here*

## Installation

### Prerequisites

- Node.js (v14 or higher)
- npm (comes with Node.js)

### Steps

1. Clone the repository:
```bash
git clone https://github.com/YOUR_USERNAME/MacSweeper.git
cd MacSweeper
```

2. Install dependencies:
```bash
npm install
```

## Running

Start the application in development mode:
```bash
npm start
```

## Building

### Build for Current Platform

Build for your current platform:
```bash
npm run build
```

### Build for Mac

Build a DMG installer for macOS:
```bash
npm run build:mac
```

The built application will be in the `dist/` directory.

### Build for Linux

Build AppImage and DEB packages for Linux:
```bash
npm run build:linux
```

## How to Play

### Basic Controls

- **Left Click**: Reveal a cell
- **Right Click**: Cycle through flag, question mark, and reset
- **Left + Right Click**: On a revealed number, reveal all adjacent unflagged cells (if flag count matches the number)
- **Reset Button**: Start a new game
- **Difficulty Buttons**: Change game difficulty (resizes window automatically)

### Game Rules

1. The goal is to reveal all cells that don't contain mines
2. Numbers indicate how many mines are adjacent to that cell (horizontally, vertically, or diagonally)
3. Use flags (🚩) to mark suspected mines
4. Use question marks (?) to mark uncertain cells
5. If you click on a mine, you lose!
6. The first click is always safe - mines are placed after your first click
7. Win by revealing all non-mine cells

### Tips

- Start with the corners and edges - they have fewer adjacent cells
- Use the numbers to deduce mine locations
- Use chording (left+right click) to quickly reveal safe cells
- Question marks can help you track uncertain cells without committing to a flag

## Project Structure

```
MacSweeper/
├── main.js          # Electron main process (window management, IPC)
├── game.js          # Game logic and state management
├── index.html       # UI structure
├── styles.css       # Styling and animations
├── package.json     # Project configuration and dependencies
└── README.md        # This file
```

## Development

### Code Structure

- **main.js**: Handles Electron main process, window creation, and IPC communication
- **game.js**: Contains the `MinesweeperGame` class with all game logic
- **index.html**: Defines the UI structure
- **styles.css**: Contains all styling and animations

### Key Features Implementation

- **Safe First Click**: Board generation happens after the first click, ensuring the clicked cell and its neighbors are safe
- **Flood Fill**: Empty cells (0) automatically reveal adjacent cells recursively
- **Chording**: Detects simultaneous left+right clicks on revealed numbers
- **Dynamic Window Sizing**: Window resizes automatically when difficulty changes

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgments

- Built with [Electron](https://www.electronjs.org/)
- Inspired by the classic Windows Minesweeper game

## Troubleshooting

### Application won't start

- Make sure Node.js is installed: `node --version`
- Reinstall dependencies: `rm -rf node_modules && npm install`

### Build fails

- Ensure you have all required build tools installed
- For Mac builds, you may need Xcode Command Line Tools
- For Linux builds, you may need additional packages depending on your distribution

## Future Enhancements

- [ ] High score tracking
- [ ] Custom difficulty settings
- [ ] Theme customization
- [ ] Sound effects
- [ ] Statistics tracking
- [ ] Multiplayer mode (future consideration)

---

Enjoy playing MacSweeper! 🎮
