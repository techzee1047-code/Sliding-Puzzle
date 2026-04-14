# 🎮 Infinity Shuffle - Quick Start Guide

## Getting Started in 60 Seconds

### Step 1: Launch the Game
Open `index.html` in any modern web browser (Chrome, Firefox, Safari, Edge)

### Step 2: Watch the Intro
A professional splash screen with "Infinity Shuffle" branding appears for 2 seconds

### Step 3: Select Your Difficulty
Choose from 4 levels:
- **3×3 Beginner** (2 minutes) - Perfect for learning
- **4×4 Intermediate** (3 minutes) - Standard puzzle
- **5×5 Advanced** (5 minutes) - For experienced players
- **6×6 Expert** (7 minutes) - Ultimate challenge

### Step 4: Play!
- **Click tiles** to move them into the empty space
- **Use arrow keys** for keyboard control
- **Click "Get Hint"** to ask the AI for help
- **Complete the puzzle** before time runs out
- **View stats** by clicking the statistics icon

---

## 🎯 Game Objectives

1. **Arrange all tiles in numerical order** (1, 2, 3, ... n-1, empty)
2. **Complete before time expires** - shown in top right countdown
3. **Maximize your score** - based on speed, efficiency, and difficulty
4. **Beat your previous records** - track stats by difficulty level

---

## 🕹️ Controls

### Mouse/Touch
- Tap any tile adjacent to the empty space to move it

### Keyboard
- **↑ Arrow Up** - Move tile down (empty moves up)
- **↓ Arrow Down** - Move tile up (empty moves down)
- **← Arrow Left** - Move tile right (empty moves left)
- **→ Arrow Right** - Move tile left (empty moves right)

---

## 🤖 AI Hint System

**What it does:**
- Analyzes the current puzzle state
- Calculates the most efficient next move
- Highlights the recommended tile
- Shows movement direction

**How to use:**
1. Click the "Get Hint" button
2. Watch the tile flash with a pulsing glow
3. Read the suggestion: "AI Suggests: Move Tile X (Direction)"
4. You're free to follow the hint or make your own move

**How often can I use hints?**
- Unlimited hints per game
- Each hint takes ~50-500ms to calculate

---

## 📊 Scoring System

Your score increases based on three factors:

```
Final Score = Base Score + Time Bonus + Move Bonus

Base Score = 1000 × Difficulty Multiplier
- Beginner: 1,000 points
- Intermediate: 1,500 points
- Advanced: 2,000 points
- Expert: 3,000 points

Time Bonus = (Time Limit - Time Elapsed) × 10
- Faster completion = higher bonus
- Complete in 1 minute on Expert = 2,100 bonus points

Move Bonus = (50 - Number of Moves) × 5
- Fewer moves = higher bonus
- 25 moves = 125 bonus points
```

**Example Score Calculation (Intermediate, 2 minutes, 35 moves):**
- Base: 1,500
- Time Bonus: (180 - 120) × 10 = 600
- Move Bonus: (50 - 35) × 5 = 75
- **Total: 2,175 points**

---

## 📈 Statistics Tracking

The game automatically tracks:

**Overall Stats:**
- Total games played
- Win rate (wins / total games)
- Average completion time

**Per-Difficulty Stats:**
- Games played per difficulty
- Win rate by difficulty
- Best time achieved
- Best score achieved

**Access Statistics:**
Click the 📊 icon in the top-right corner to view your statistics panel

---

## 🌓 Theme Customization

### Toggle Theme
Click the ☀️ icon in the top-right corner to switch between:
- **Dark Mode** - Professional dark theme (default)
- **Light Mode** - Bright, accessible theme

Your preference is saved automatically!

---

## 🏆 Difficulty Comparison

| Level | Grid | Time | AI Moves | Difficulty |
|-------|------|------|----------|------------|
| 🟢 Beginner | 3×3 | 2:00 | 15-20 | Easy |
| 🟡 Intermediate | 4×4 | 3:00 | 30-40 | Medium |
| 🔴 Advanced | 5×5 | 5:00 | 50-80 | Hard |
| ⚫ Expert | 6×6 | 7:00 | 100+ | Very Hard |

---

## ⚡ Pro Tips

### Tips for Better Scores

1. **Understand the Goal**
   - Tiles should be in order: 1, 2, 3, ... n-1, (empty)
   - The empty space should be in the bottom-right

2. **Efficient Solving**
   - Try to minimize moves (fewer moves = higher bonus)
   - Work on segments of the puzzle (e.g., top row first)
   - Use the hint system strategically

3. **Speed vs. Efficiency**
   - Time bonuses are significant
   - Don't sacrifice too much time for perfect optimization
   - Balance between speed and move efficiency

4. **Practice Difficulty Progression**
   - Start with Beginner (3×3)
   - Master Intermediate (4×4)
   - Challenge Advanced (5×5)
   - Conquer Expert (6×6)

### AI Hint Strategy

1. **Use hints early** - Especially at the start of Expert level
2. **Follow the algorithm** - A* search is optimal
3. **Cut hints at the end** - Final moves are usually obvious
4. **Don't over-rely** - Using too many hints lowers your score

---

## 🚀 Advanced Features

### Progressive Web App (PWA)

**Install as an App:**
1. Open the game in Chrome or Edge
2. Look for the "Install" button in the address bar
3. Click "Install Infinity Shuffle"
4. The app appears on your home screen or app drawer

**Offline Play:**
- Play without internet connection
- All features work offline
- Statistics sync when online

### Keyboard Shortcuts (Coming Soon)
- `R` - Restart current game
- `M` - Return to menu
- `S` - Toggle statistics
- `T` - Toggle theme

---

## 🐛 Troubleshooting

### "The puzzle seems unsolvable"
- Don't worry! All puzzles are mathematically solvable
- The AI uses advanced pathfinding to always find a solution
- Try using hints to guide you through

### "The timer ran out unexpectedly"
- The time limit matches the difficulty level
- To practice more, try an easier difficulty
- Higher scores from faster completion are worth the challenge

### "My statistics disappeared"
- Statistics are saved to your browser's local storage
- Clearing browser data will reset statistics
- Consider exporting statistics data (feature coming soon)

### "The game seems slow"
- The AI hint calculation takes time on 6×6 grids
- Closing other browser tabs helps
- Use a modern browser (Chrome, Firefox, Edge) for best performance

---

## 🌐 Browser & Device Support

✅ **Full Support:**
- Chrome/Edge (Desktop & Mobile)
- Firefox (Desktop & Mobile)
- Safari (Desktop & iOS)
- Discord Browser

✅ **Responsive Design:**
- Desktop (1920×1080+) - Full experience
- Tablet (768×1024) - Optimized layout
- Mobile (320×568+) - Touch-optimized interface

---

## 🎓 Understanding the AI

The AI uses the **A* Algorithm** with **Manhattan Distance** heuristic:

**What does this mean?**
- A* is one of the best pathfinding algorithms
- Manhattan Distance = sum of tiles' distance from goal
- The AI calculates the most efficient path to solve the puzzle
- It finds the next single move that makes the most progress

**Why is it sometimes slow?**
- Finding the optimal move requires searching many possibilities
- 6×6 grids have trillions of possible configurations
- The algorithm times out after 1-2 seconds (adaptive)
- If timeout occurs, it uses a greedy backup strategy

---

## 💡 Game Design Philosophy

Infinity Shuffle was designed with these principles:

1. **Skill Progression** - Easy learning curve, high skill ceiling
2. **Fair Competition** - Random generation guarantees fairness
3. **Visual Feedback** - Every action provides immediate feedback
4. **Accessibility** - Multiple input methods (mouse, touch, keyboard)
5. **Competitiveness** - Statistics motivate self-improvement
6. **Professional Quality** - Premium feel and polish

---

## 📞 Support & Feedback

Have a question? Found a bug? Want to suggest a feature?

**Please note:** This is a demonstration project built as a proof of professional game development capability.

---

## 🎮 Ready to Play?

**Level up your puzzle skills with Infinity Shuffle!**

Start with Beginner, climb to Expert, and see if you can top the leaderboards! 🏆

Remember:
- Every master was once a beginner
- Practice makes perfect
- The AI is here to help, not replace your thinking
- Most importantly: Have fun! 🎉

---

**Version:** 1.0.0  
**Last Updated:** February 23, 2026  
**Status:** Production Ready ✅

Enjoy &amp; Happy Puzzling! 🧩✨
