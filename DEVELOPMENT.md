# 🔧 Infinity Shuffle - Developer Documentation

## Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                   Infinity Shuffle Engine                │
├─────────────────────────────────────────────────────────┤
│                                                           │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐              │
│  │   UI     │  │  Game    │  │   AI     │              │
│  │ Component│  │ Controller│ │  Solver  │              │
│  └──────────┘  └──────────┘  └──────────┘              │
│       ▲              ▲              ▲                    │
│       │              │              │                    │
│  ┌─────────────────────────────────────┐               │
│  │      Game State Manager              │               │
│  │  (Board, Moves, Score, Timer)       │               │
│  └─────────────────────────────────────┘               │
│       ▲              ▲              ▲                    │
│       │              │              │                    │
│  ┌─────────────────────────────────────┐               │
│  │    Local Storage (Persistence)       │               │
│  │  (Statistics, Theme, Preferences)   │               │
│  └─────────────────────────────────────┘               │
│                                                           │
└─────────────────────────────────────────────────────────┘
```

## Core Classes

### 1. InfinityShuffle (Main Controller)

**File:** `game.js`  
**Responsibility:** Main game loop, event handling, state management

```javascript
class InfinityShuffle {
    // Core methods
    init()                          // Initialize game
    selectDifficulty(button)        // Choose game difficulty
    startGame()                     // Begin gameplay
    generateSolvableBoard()         // Create puzzle
    renderBoard()                   // Display puzzle visually
    handleTileClick(index)          // Process user move
    makeMove(tileIndex, emptyIndex) // Execute tile swap
    checkWin()                      // Verify victory
    handleVictory()                 // Victory sequence
    handleGameOver()                // Game over sequence
    
    // Timer & Scoring
    startTimer()                    // Begin countdown
    calculateScore()                // Compute player score
    
    // AI & Hints
    provideHint()                   // Get AI suggestion
    highlightHint(tileValue)        // Show recommended tile
    
    // Statistics
    recordStatistic(won)            // Track game result
    updateStatsPanel()              // Display statistics
    
    // Theme & UI
    toggleTheme()                   // Switch dark/light mode
    openStats()                     // Show statistics panel
}
```

**Key Properties:**
```javascript
{
    gridSize: 4,              // 3, 4, 5, or 6
    difficulty: 'Intermediate',
    board: [],                // Current puzzle state
    moves: 0,                 // Move counter
    timeElapsed: 0,           // Seconds since start
    timeLimit: 180,           // Max seconds for level
    isGameActive: boolean,    // Game is playable
    isGameStarted: boolean,   // Player made first move
    solver: PuzzleSolver,     // AI instance
    stats: {}                 // Statistics object
}
```

### 2. PuzzleSolver (AI Engine)

**File:** `solver.js`  
**Responsibility:** Pathfinding, move recommendation, heuristic calculation

```javascript
class PuzzleSolver {
    // Initialization
    constructor(size)               // Create solver for grid size
    createGoalState()               // Generate target configuration
    
    // Core Algorithm
    getNextMove(currentBoard)       // Find best next move (A*)
    getHeuristic(board)             // Calculate Manhattan distance
    getNeighbors(state)             // Generate possible moves
    isGoal(board)                   // Check if puzzle solved
    
    // A* Implementation
    extractFirstMove(state)         // Get first move from solution
    getGreedyMove(board)            // Fallback greedy algorithm
    
    // Optimization
    clearCache()                    // Free memory
    estimateDifficulty(board)       // Analyze puzzle complexity
}
```

**Algorithm Details:**

The A* algorithm works by:
1. Maintaining an **open set** of states to explore
2. Evaluating each state with f-score = g + h
   - **g-score**: Cost from start (number of moves)
   - **h-score**: Estimated cost to goal (heuristic)
3. Always exploring the most promising state first
4. Using Manhattan Distance as heuristic

```
Manhattan Distance = Sum of (|tile_row - goal_row| + |tile_col - goal_col|)
```

### 3. Game State

**Structure:**
```javascript
const gameState = {
    board: [1, 2, 3, 4, 5, 6, 7, 8, 0],  // 3×3 puzzle
    gridSize: 3,
    moves: 0,
    timeElapsed: 42,
    timeLimit: 120,
    difficulty: 'Beginner',
    isActive: true,
    stats: {
        '3x3': {
            played: 5,
            won: 4,
            totalTime: 180,
            bestTime: 42,
            bestScore: 1250
        }
        // ... more stats
    }
}
```

---

## Data Flow

### Move Execution Flow

```
User Click
    ↓
handleTileClick(index)
    ↓
isAdjacent()?
    ├→ Yes: makeMove()
    │       ├→ playSound()
    │       ├→ swapTiles()
    │       ├→ moves++
    │       ├→ renderBoard()
    │       ├→ checkWin()
    │       │   ├→ Yes: handleVictory()
    │       │   └→ No: Continue
    │       └→ updateStats()
    │
    └→ No: playSound(errorTone)
```

### Hint Generation Flow

```
User clicks "Get Hint"
    ↓
provideHint()
    ├→ Disable hint button
    ├→ Show "Thinking..." message
    │
    ├→ solver.getNextMove(board)
    │   ├→ A* search up to 1.5s
    │   ├→ Evaluate thousands of states
    │   ├→ Return best tile to move
    │   └→ Fallback to greedy if timeout
    │
    ├→ highlightHint(tileValue)
    │   └→ Add 'hint' class to tile
    │
    ├→ showHintDirection(tileValue)
    │   ├→ Calculate direction
    │   └→ Display tooltip
    │
    ├→ Re-enable button
    └→ Auto-hide hint after 3s
```

### Victory Flow

```
checkWin() → true
    ↓
handleVictory()
    ├→ stopTimer()
    ├→ recordStatistic(true)
    ├→ calculateScore()
    ├→ playSound() × 3 (fanfare)
    ├→ confetti()
    ├→ updateHighestScore()
    │
    └→ Show Victory Modal
        ├→ Moves: X
        ├→ Time: MM:SS
        ├→ Score: NNNN
        └→ Buttons: Play Again / Menu
```

---

## Local Storage Schema

### Statistics Storage

```javascript
localStorage['infinityShuffle-stats'] = JSON.stringify({
    '3x3': {
        played: 10,
        won: 8,
        totalTime: 400,      // Total time for all wins
        bestTime: 35,        // Fastest win
        bestScore: 1600      // Highest score
    },
    '4x4': {
        played: 15,
        won: 12,
        totalTime: 1800,
        bestTime: 85,
        bestScore: 2100
    },
    // ... etc
})
```

### Theme Preference

```javascript
localStorage['theme'] = 'dark'  // or 'light'
```

---

## CSS Architecture

### Core Variables

```css
:root {
    /* Colors */
    --bg-color: #0f172a;
    --primary-color: #38bdf8;
    --secondary-color: #818cf8;
    --accent-color: #fb7185;
    --text-main: #f8fafc;
    
    /* Effects */
    --glass-border: rgba(255, 255, 255, 0.1);
    --shadow-lg: 0 10px 15px -3px rgba(0,0,0,0.1);
    
    /* Fonts */
    --font-main: 'Outfit', sans-serif;
}

/* Light theme override */
[data-theme="light"] {
    --bg-color: #f8fafc;
    --text-main: #0f172a;
    /* ... more overrides ... */
}
```

### Glassmorphism Pattern

```css
.glass-element {
    background: rgba(30, 41, 59, 0.6);      /* Transparency */
    backdrop-filter: blur(12px);             /* Blur background */
    border: 1px solid rgba(255,255,255,0.1); /* Subtle border */
    border-radius: 20px;
    box-shadow: 0 10px 15px rgba(0,0,0,0.1);
}
```

---

## Extending the Game

### Adding a New Difficulty Level

**Step 1:** Update difficulty configuration

```javascript
// In game.js, selectDifficulty()
const timeLimits = {
    3: 120,
    4: 180,
    5: 300,
    6: 420,
    7: 600  // New 7×7 level
};

const difficultyMultiplier = {
    'Beginner': 1,
    'Intermediate': 1.5,
    'Advanced': 2,
    'Expert': 3,
    'Insane': 5  // New multiplier
};
```

**Step 2:** Update HTML

```html
<button class="difficulty-btn" data-size="7" data-level="Insane">
    <span class="diff-size">7 × 7</span>
    <span class="diff-level">Insane</span>
    <span class="diff-time">10:00</span>
</button>
```

### Creating a Custom Heuristic

```javascript
class PuzzleSolver {
    getCustomHeuristic(board) {
        // Manhattan Distance (default)
        let manhattan = this.getHeuristic(board);
        
        // Linear Conflict: tiles in same row/column but wrong order
        let conflicts = this.calculateLinearConflicts(board);
        
        // Combine heuristics (weighted sum)
        return manhattan + (conflicts * 2);
    }
    
    calculateLinearConflicts(board) {
        let conflicts = 0;
        
        for (let i = 0; i < board.length; i++) {
            if (board[i] === 0) continue;
            
            const value = board[i];
            const goalPos = value - 1;
            
            // Check row conflicts
            if (Math.floor(i / this.size) === Math.floor(goalPos / this.size)) {
                for (let j = i + 1; j < board.length; j++) {
                    if (board[j] === 0) continue;
                    const goalJ = board[j] - 1;
                    
                    if (Math.floor(j / this.size) === Math.floor(goalJ / this.size)) {
                        if ((i < j && goalPos > goalJ) || (i > j && goalPos < goalJ)) {
                            conflicts++;
                        }
                    }
                }
            }
        }
        
        return Math.floor(conflicts / 2);
    }
}
```

### Adding Sound Themes

```javascript
// Custom sound generator
playMelody(tiles) {
    const frequencies = {
        1: 262,  // C
        2: 294,  // D
        3: 330,  // E
        4: 349,  // F
        5: 392,  // G
        6: 440,  // A
        7: 494,  // B
        8: 523,  // C (octave)
    };
    
    tiles.forEach((tile, index) => {
        setTimeout(() => {
            this.playSound(frequencies[tile], 0.2);
        }, index * 100);
    });
}
```

### Implementing Achievements

```javascript
class Achievements {
    constructor() {
        this.achievements = {
            'speed_demon': { name: '⚡ Speed Demon', condition: (score) => score > 1000, unlocked: false },
            'perfect_game': { name: '🎯 Perfect Game', condition: (moves) => moves <= 20, unlocked: false },
            'hint_master': { name: '🤖 Hint Master', condition: (hints) => hints === 0, unlocked: false },
            // ... more achievements
        };
    }
    
    checkAchievements(gameResult) {
        for (const [key, achievement] of Object.entries(this.achievements)) {
            if (!achievement.unlocked && achievement.condition(gameResult)) {
                this.unlock(key);
            }
        }
    }
    
    unlock(achievementKey) {
        this.achievements[achievementKey].unlocked = true;
        this.saveToLocalStorage();
        this.displayNotification(this.achievements[achievementKey].name);
    }
}
```

---

## Performance Optimization Guide

### Memory Optimization

```javascript
// ✅ Good: Use object reuse
const state = { board: [...board], g: g, h: h };

// ❌ Avoid: Creating unnecessary arrays
for (let i = 0; i < 1000; i++) {
    const copy = JSON.parse(JSON.stringify(board)); // Expensive!
}
```

### Algorithm Optimization

```javascript
// ✅ Good: Cache expensive computations
this.heuristicCache = new Map();

// ❌ Avoid: Recalculating heuristics
getHeuristic(board) {
    const key = board.join(',');
    return this.cache.has(key) ? this.cache.get(key) : calculate();
}
```

### Rendering Optimization

```css
/* ✅ Good: Use transforms for animation */
.tile {
    transform: translateX(0);
    will-change: transform;
}

/* ❌ Avoid: Animating expensive properties */
.tile {
    left: 0;  /* Triggers reflow */
}
```

---

## Testing Guide

### Unit Tests (Example)

```javascript
// Test: Heuristic calculation
test('Manhattan distance for solved puzzle should be 0', () => {
    const solver = new PuzzleSolver(3);
    const solvedBoard = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    expect(solver.getHeuristic(solvedBoard)).toBe(0);
});

// Test: Win condition
test('Should recognize solved puzzle', () => {
    const game = new InfinityShuffle();
    game.board = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    expect(game.checkWin()).toBe(true);
});

// Test: Adjacent tiles
test('Adjacent check should work correctly', () => {
    const game = new InfinityShuffle();
    game.gridSize = 3;
    expect(game.isAdjacent(0, 1)).toBe(true);  // Same row
    expect(game.isAdjacent(0, 3)).toBe(true);  // Same column
    expect(game.isAdjacent(0, 8)).toBe(false); // Diagonal
});
```

### Manual Testing Checklist

- [ ] Game loads without console errors
- [ ] Splash screen appears for exactly 2 seconds
- [ ] All 4 difficulty levels are selectable
- [ ] Timer counts down correctly
- [ ] Tiles move smoothly
- [ ] Score calculation is accurate
- [ ] Statistics persist after refresh
- [ ] Theme toggle works
- [ ] AI hints work for all grid sizes
- [ ] Victory animation plays
- [ ] Game Over screen appears on timeout
- [ ] PWA installation works
- [ ] Offline mode functions

---

## Browser DevTools Tips

### Debug Game State

```javascript
// In browser console
game.board          // View current puzzle
game.moves          // Check move counter
game.stats          // View statistics
game.calculateScore() // Verify scoring
```

### Profile Performance

```javascript
// Time hint generation
console.time('hint');
game.solver.getNextMove(game.board);
console.timeEnd('hint');

// Memory usage
console.memory
```

### Monitor Events

```javascript
// Track all moves
const originalMakeMove = game.makeMove;
game.makeMove = function(...args) {
    console.log('Move:', args);
    return originalMakeMove.apply(this, args);
};
```

---

## Deployment Checklist

- [ ] All files minified (optional but recommended)
- [ ] Assets compressed and optimized
- [ ] Service Worker enabled and tested
- [ ] Manifest.json properly configured
- [ ] Icons at correct sizes (192×192, 512×512)
- [ ] PWA installable on all browsers
- [ ] HTTPS enabled (required for PWA)
- [ ] Performance tested on low-end devices
- [ ] All browsers tested (Chrome, Firefox, Safari, Edge)
- [ ] Mobile responsiveness verified
- [ ] Load time < 3 seconds
- [ ] Accessibility score > 90

---

## Troubleshooting Development

**Issue:** Game doesn't start after refresh
```javascript
// Solution: Check localStorage corruption
localStorage.clear();
location.reload();
```

**Issue:** AI hints take too long
```javascript
// Solution: Reduce search depth or increase timeout
const timeLimits = {
    6: 500  // Reduced from 1500
};
```

**Issue:** High memory usage
```javascript
// Solution: Clear solver cache periodically
setInterval(() => {
    this.solver.clearCache();
}, 60000);  // Every minute
```

---

## Version History

| Version | Date | Changes |
|---------|------|---------|
| 1.0.0 | 2026-02-23 | Initial release |
| Future | TBD | Leaderboards, Multiplayer |

---

**Happy coding! 🚀**
