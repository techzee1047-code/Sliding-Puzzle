/**
 * Infinity Shuffle - Professional Sliding Puzzle Game
 * Advanced game logic with AI, scoring, statistics, and theme support
 */

class InfinityShuffle {
    constructor() {
        // Game state
        this.gridSize = 4;
        this.difficulty = 'Intermediate';
        this.board = [];
        this.moves = 0;
        this.timeElapsed = 0;
        this.timeLimit = 180; // seconds
        this.timerInterval = null;
        this.isGameActive = false;
        this.isGameStarted = false;
        this.gameOver = false;
        this.solver = null;

        // DOM elements
        this.splashScreen = document.getElementById('splash-screen');
        this.appContainer = document.getElementById('app-container');
        this.difficultyMenu = document.getElementById('difficulty-menu');
        this.gameSection = document.getElementById('game-section');
        this.gridElement = document.getElementById('grid');
        this.movesElement = document.getElementById('moves');
        this.timerElement = document.getElementById('timer');
        this.scoreElement = document.getElementById('score');
        this.highestScoreElement = document.getElementById('highest-score');
        this.difficultyBadge = document.getElementById('difficulty-badge');
        this.timeLimitElement = document.getElementById('time-limit');
        this.hintBtn = document.getElementById('hint-btn');
        this.newGameBtn = document.getElementById('new-game-btn');
        this.menuBtn = document.getElementById('menu-btn');
        this.themeToggle = document.getElementById('theme-toggle');
        this.statsToggle = document.getElementById('stats-toggle');
        this.statsPanel = document.getElementById('stats-panel');
        this.closeStatsBtn = document.getElementById('close-stats-btn');
        // Duel DOM
        this.duelBtn = document.getElementById('duel-btn');
        this.duelSection = document.getElementById('duel-section');
        this.duelUserGrid = document.getElementById('duel-user-grid');
        this.duelAiGrid = document.getElementById('duel-ai-grid');
        this.duelUserMovesElem = document.getElementById('duel-user-moves');
        this.duelAiMovesElem = document.getElementById('duel-ai-moves');
        this.duelUserTimerElem = document.getElementById('duel-user-timer');
        this.duelAiTimerElem = document.getElementById('duel-ai-timer');
        this.duelStartBtn = document.getElementById('duel-start-btn');
        this.duelBackBtn = document.getElementById('duel-back-btn');
        this.duelSizeSelect = document.getElementById('duel-size');
        this.duelResult = document.getElementById('duel-result');
        this.duelResultText = document.getElementById('duel-result-text');

        // Modals
        this.victoryModal = document.getElementById('victory-modal');
        this.gameoverModal = document.getElementById('gameover-modal');

        // Duel state
        this.duelActive = false;
        this.duelUserBoard = [];
        this.duelAiBoard = [];
        this.duelUserMoves = 0;
        this.duelAiMoves = 0;
        this.duelUserTime = 0;
        this.duelAiTime = 0;
        this.duelUserTimerInterval = null;
        this.duelAiTimerInterval = null;
        this.duelAiSolver = null;
        this.duelAiInterval = null;

        // Statistics
        this.stats = this.loadStats();

        // Initialize
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadTheme();
        this.hideSplashScreen();
        this.showDifficultyMenu();
        this.updateHighestScore();
    }

    /** ==================== SPLASH SCREEN ==================== */
    hideSplashScreen() {
        setTimeout(() => {
            this.splashScreen.classList.add('fade-out');
            setTimeout(() => {
                this.splashScreen.style.display = 'none';
                this.appContainer.style.display = 'flex';
            }, 500);
        }, 2000);
    }

    /** ==================== THEME MANAGEMENT ==================== */
    setupEventListeners() {
        this.themeToggle.addEventListener('click', () => this.toggleTheme());
        this.statsToggle.addEventListener('click', () => this.openStats());
        this.closeStatsBtn.addEventListener('click', () => this.closeStats());

        // Difficulty selection
        document.querySelectorAll('[data-size]').forEach(btn => {
            if (btn.closest('#difficulty-menu')) {
                btn.addEventListener('click', () => this.selectDifficulty(btn));
            }
        });

        // Game controls
        this.hintBtn.addEventListener('click', () => this.provideHint());
        this.newGameBtn.addEventListener('click', () => this.restartGame());
        this.menuBtn.addEventListener('click', () => this.backToMenu());

        // Duel controls
        if (this.duelBtn) this.duelBtn.addEventListener('click', () => this.openDuel());
        if (this.duelStartBtn) this.duelStartBtn.addEventListener('click', () => this.startDuel());
        if (this.duelBackBtn) this.duelBackBtn.addEventListener('click', () => this.backToMenuFromDuel());

        // Modal buttons
        document.getElementById('play-again-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('back-to-menu-btn').addEventListener('click', () => this.backToMenu());
        document.getElementById('retry-btn').addEventListener('click', () => this.restartGame());
        document.getElementById('gameover-menu-btn').addEventListener('click', () => this.backToMenu());

        // Keyboard controls
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    /* ==================== DUEL: UI & LOGIC ==================== */
    openDuel() {
        this.showDifficultyMenu();
        this.difficultyMenu.style.display = 'none';
        this.duelSection.style.display = 'flex';
        // hide single-player hint button while in duel mode
        if (this.hintBtn) this.hintBtn.style.display = 'none';
    }

    backToMenuFromDuel() {
        this.stopDuel();
        this.duelSection.style.display = 'none';
        this.difficultyMenu.style.display = 'flex';
        if (this.hintBtn) this.hintBtn.style.display = '';
    }

    startDuel() {
        const size = parseInt(this.duelSizeSelect.value, 10) || 4;
        this.duelActive = true;
        this.duelUserMoves = 0;
        this.duelAiMoves = 0;
        this.duelUserTime = 0;
        this.duelAiTime = 0;
        this.duelResult.style.display = 'none';

        this.duelUserBoard = this.generateSolvableBoardFor(size);
        this.duelAiBoard = this.generateSolvableBoardFor(size);

        this.renderDuelBoard(this.duelUserBoard, this.duelUserGrid, true, size);
        this.renderDuelBoard(this.duelAiBoard, this.duelAiGrid, false, size);

        // init solver for AI
        this.duelAiSolver = new PuzzleSolver(size);

        // start timers
        this.startDuelUserTimer();
        this.startDuelAiTimer();

        // start AI auto-play loop
        this.runAiDuelLoop(size);
    }

    stopDuel() {
        this.duelActive = false;
        clearInterval(this.duelUserTimerInterval);
        clearInterval(this.duelAiTimerInterval);
        clearTimeout(this.duelAiInterval);
        this.duelAiSolver = null;
    }

    generateSolvableBoardFor(size) {
        let board = [...Array(size * size).keys()].map(x => (x + 1) % (size * size));
        const iterations = size * size * 40;
        let emptyIndex = board.indexOf(0);

        for (let i = 0; i < iterations; i++) {
            const row = Math.floor(emptyIndex / size);
            const col = emptyIndex % size;
            const neighbors = [];

            if (row > 0) neighbors.push(emptyIndex - size);
            if (row < size - 1) neighbors.push(emptyIndex + size);
            if (col > 0) neighbors.push(emptyIndex - 1);
            if (col < size - 1) neighbors.push(emptyIndex + 1);

            const nextIndex = neighbors[Math.floor(Math.random() * neighbors.length)];
            [board[emptyIndex], board[nextIndex]] = [board[nextIndex], board[emptyIndex]];
            emptyIndex = nextIndex;
        }

        return board;
    }

    renderDuelBoard(board, container, isUser, size) {
        container.innerHTML = '';
        container.setAttribute('data-size', size);
        container.style.gridTemplateColumns = `repeat(${size}, 1fr)`;

        board.forEach((value, index) => {
            const tile = document.createElement('div');
            tile.className = 'tile';
            tile.dataset.index = index;
            tile.dataset.value = value;

            if (value === 0) {
                tile.classList.add('empty');
            } else {
                tile.textContent = value;
                tile.addEventListener('click', () => {
                    if (!this.duelActive || !isUser) return;
                    this.handleDuelUserTileClick(index, size);
                });
            }

            container.appendChild(tile);
        });
    }

    handleDuelUserTileClick(index, size) {
        if (!this.duelActive) return;
        const emptyIndex = this.duelUserBoard.indexOf(0);
        if (this.isAdjacent(index, emptyIndex)) {
            [this.duelUserBoard[index], this.duelUserBoard[emptyIndex]] = [this.duelUserBoard[emptyIndex], this.duelUserBoard[index]];
            this.duelUserMoves++;
            this.duelUserMovesElem.textContent = this.duelUserMoves;
            this.renderDuelBoard(this.duelUserBoard, this.duelUserGrid, true, size);

            if (this.checkDuelWin(this.duelUserBoard)) {
                this.finishDuelParticipant('user');
            }
        }
    }

    checkDuelWin(board) {
        for (let i = 0; i < board.length - 1; i++) {
            if (board[i] !== i + 1) return false;
        }
        return board[board.length - 1] === 0;
    }

    startDuelUserTimer() {
        clearInterval(this.duelUserTimerInterval);
        this.duelUserTime = 0;
        this.duelUserTimerInterval = setInterval(() => {
            this.duelUserTime++;
            this.duelUserTimerElem.textContent = this.formatTime(this.duelUserTime);
        }, 1000);
    }

    startDuelAiTimer() {
        clearInterval(this.duelAiTimerInterval);
        this.duelAiTime = 0;
        this.duelAiTimerInterval = setInterval(() => {
            this.duelAiTime++;
            this.duelAiTimerElem.textContent = this.formatTime(this.duelAiTime);
        }, 1000);
    }

    finishDuelParticipant(who) {
        if (who === 'user') {
            clearInterval(this.duelUserTimerInterval);
        } else if (who === 'ai') {
            clearInterval(this.duelAiTimerInterval);
            clearTimeout(this.duelAiInterval);
        }

        // When both have finished or one finished and other not playing, evaluate
        const userDone = this.checkDuelWin(this.duelUserBoard);
        const aiDone = this.checkDuelWin(this.duelAiBoard);

        if (userDone && aiDone) {
            this.duelActive = false;
            const userTime = this.duelUserTime;
            const aiTime = this.duelAiTime;
            let text = '';
            if (userTime < aiTime) text = `You win! ${this.formatTime(userTime)} vs AI ${this.formatTime(aiTime)}`;
            else if (aiTime < userTime) text = `AI wins! AI ${this.formatTime(aiTime)} vs You ${this.formatTime(userTime)}`;
            else text = `Tie! Both solved in ${this.formatTime(userTime)}`;

            this.duelResultText.textContent = text;
            this.duelResult.style.display = 'block';
            // restore hint button visibility
            if (this.hintBtn) this.hintBtn.style.display = '';
        }
    }

    runAiDuelLoop(size) {
        const step = () => {
            if (!this.duelActive) return;

            const nextTile = this.duelAiSolver.getNextMove([...this.duelAiBoard]);
            if (nextTile == null) {
                // AI already solved
                this.duelAiMovesElem.textContent = this.duelAiMoves;
                this.finishDuelParticipant('ai');
                return;
            }

            const tileIndex = this.duelAiBoard.indexOf(nextTile);
            const emptyIndex = this.duelAiBoard.indexOf(0);
            if (tileIndex !== -1 && this.isAdjacent(tileIndex, emptyIndex)) {
                [this.duelAiBoard[tileIndex], this.duelAiBoard[emptyIndex]] = [this.duelAiBoard[emptyIndex], this.duelAiBoard[tileIndex]];
                this.duelAiMoves++;
                this.duelAiMovesElem.textContent = this.duelAiMoves;
                this.renderDuelBoard(this.duelAiBoard, this.duelAiGrid, false, size);

                if (this.checkDuelWin(this.duelAiBoard)) {
                    this.finishDuelParticipant('ai');
                    return;
                }
            }

            // schedule next AI move quickly
            this.duelAiInterval = setTimeout(step, 80);
        };

        // small initial delay so UI updates render
        this.duelAiInterval = setTimeout(step, 120);
    }

    loadTheme() {
        const savedTheme = localStorage.getItem('theme') || 'dark';
        this.setTheme(savedTheme);
    }

    setTheme(theme) {
        if (theme === 'light') {
            document.documentElement.setAttribute('data-theme', 'light');
            localStorage.setItem('theme', 'light');
        } else {
            document.documentElement.removeAttribute('data-theme');
            localStorage.setItem('theme', 'dark');
        }
    }

    toggleTheme() {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        this.setTheme(currentTheme === 'light' ? 'dark' : 'light');
    }

    /** ==================== DIFFICULTY SELECTION ==================== */
    selectDifficulty(button) {
        const size = parseInt(button.dataset.size);
        const level = button.dataset.level;
        const timeLimits = { 3: 120, 4: 180, 5: 300, 6: 420 };

        this.gridSize = size;
        this.difficulty = level;
        this.timeLimit = timeLimits[size];
        this.solver = new PuzzleSolver(size);

        this.startGame();
    }

    /** ==================== GAME START ==================== */
    startGame() {
        this.moves = 0;
        this.timeElapsed = 0;
        this.isGameActive = true;
        this.isGameStarted = false;
        this.gameOver = false;

        this.difficultyMenu.style.display = 'none';
        this.gameSection.style.display = 'flex';
        this.victoryModal.style.display = 'none';
        this.gameoverModal.style.display = 'none';

        this.difficultyBadge.textContent = this.difficulty;
        this.updateTimeLimitDisplay();

        this.generateSolvableBoard();
        this.renderBoard();
        this.updateStats();
        this.playSound(523, 0.1);
    }

    restartGame() {
        this.victoryModal.style.display = 'none';
        this.gameoverModal.style.display = 'none';
        this.startGame();
    }

    backToMenu() {
        this.stopTimer();
        this.isGameActive = false;
        this.victoryModal.style.display = 'none';
        this.gameoverModal.style.display = 'none';
        this.gameSection.style.display = 'none';
        this.difficultyMenu.style.display = 'flex';
    }

    /** ==================== PUZZLE GENERATION ==================== */
    generateSolvableBoard() {
        let board = [...Array(this.gridSize * this.gridSize).keys()].map(x => (x + 1) % (this.gridSize * this.gridSize));
        const iterations = this.gridSize * this.gridSize * 50;
        let emptyIndex = board.indexOf(0);

        for (let i = 0; i < iterations; i++) {
            const row = Math.floor(emptyIndex / this.gridSize);
            const col = emptyIndex % this.gridSize;
            const neighbors = [];

            if (row > 0) neighbors.push(emptyIndex - this.gridSize);
            if (row < this.gridSize - 1) neighbors.push(emptyIndex + this.gridSize);
            if (col > 0) neighbors.push(emptyIndex - 1);
            if (col < this.gridSize - 1) neighbors.push(emptyIndex + 1);

            const nextIndex = neighbors[Math.floor(Math.random() * neighbors.length)];
            [board[emptyIndex], board[nextIndex]] = [board[nextIndex], board[emptyIndex]];
            emptyIndex = nextIndex;
        }

        this.board = board;
    }

    /** ==================== RENDERING ==================== */
    renderBoard() {
        this.gridElement.innerHTML = '';
        this.gridElement.setAttribute('data-size', this.gridSize);
        this.gridElement.style.gridTemplateColumns = `repeat(${this.gridSize}, 1fr)`;

        this.board.forEach((value, index) => {
            const tile = document.createElement('div');
            tile.className = 'tile';
            tile.dataset.index = index;
            tile.dataset.value = value;

            if (value === 0) {
                tile.classList.add('empty');
            } else {
                tile.textContent = value;
                if (value === index + 1) {
                    tile.classList.add('correct');
                }
                tile.addEventListener('click', () => this.handleTileClick(index));
            }

            this.gridElement.appendChild(tile);
        });
    }

    /** ==================== GAME MECHANICS ==================== */
    handleTileClick(index) {
        if (!this.isGameActive || this.gameOver) return;

        const emptyIndex = this.board.indexOf(0);

        if (this.isAdjacent(index, emptyIndex)) {
            if (!this.isGameStarted) {
                this.isGameStarted = true;
                this.startTimer();
            }

            this.makeMove(index, emptyIndex);
        } else {
            this.playSound(200, 0.1);
        }
    }

    handleKeyboard(e) {
        if (!this.isGameActive || this.gameOver) return;

        const emptyIndex = this.board.indexOf(0);
        const row = Math.floor(emptyIndex / this.gridSize);
        const col = emptyIndex % this.gridSize;
        let targetIndex = -1;

        if (e.key === 'ArrowUp' && row < this.gridSize - 1) targetIndex = emptyIndex + this.gridSize;
        else if (e.key === 'ArrowDown' && row > 0) targetIndex = emptyIndex - this.gridSize;
        else if (e.key === 'ArrowLeft' && col < this.gridSize - 1) targetIndex = emptyIndex + 1;
        else if (e.key === 'ArrowRight' && col > 0) targetIndex = emptyIndex - 1;

        if (targetIndex !== -1) {
            e.preventDefault();
            this.handleTileClick(targetIndex);
        }
    }

    makeMove(tileIndex, emptyIndex) {
        this.playSound(440 + this.board[tileIndex] * 15, 0.1);
        [this.board[tileIndex], this.board[emptyIndex]] = [this.board[emptyIndex], this.board[tileIndex]];
        this.moves++;
        this.updateStats();
        this.renderBoard();
        this.removeHints();

        if (this.checkWin()) {
            this.handleVictory();
        }
    }

    isAdjacent(idx1, idx2) {
        const r1 = Math.floor(idx1 / this.gridSize);
        const c1 = idx1 % this.gridSize;
        const r2 = Math.floor(idx2 / this.gridSize);
        const c2 = idx2 % this.gridSize;
        return Math.abs(r1 - r2) + Math.abs(c1 - c2) === 1;
    }

    checkWin() {
        for (let i = 0; i < this.board.length - 1; i++) {
            if (this.board[i] !== i + 1) return false;
        }
        return this.board[this.board.length - 1] === 0;
    }

    /** ==================== TIMER & SCORING ==================== */
    startTimer() {
        this.timerInterval = setInterval(() => {
            this.timeElapsed++;
            this.updateTimeLimitDisplay();

            if (this.timeElapsed >= this.timeLimit) {
                this.handleGameOver();
            }
        }, 1000);
    }

    stopTimer() {
        clearInterval(this.timerInterval);
    }

    updateTimeLimitDisplay() {
        const remaining = this.timeLimit - this.timeElapsed;
        const mins = Math.floor(remaining / 60);
        const secs = remaining % 60;
        this.timerElement.textContent = this.formatTime(this.timeElapsed);
        this.timeLimitElement.textContent = `${mins}:${secs.toString().padStart(2, '0')}`;

        if (remaining <= 30) {
            this.timeLimitElement.classList.add('warning');
        } else {
            this.timeLimitElement.classList.remove('warning');
        }
    }

    calculateScore() {
        const difficultyMultiplier = { 'Beginner': 1, 'Intermediate': 1.5, 'Advanced': 2, 'Expert': 3 };
        const multiplier = difficultyMultiplier[this.difficulty];
        const timeBonus = Math.max(0, (this.timeLimit - this.timeElapsed) * 10);
        const moveBonus = Math.max(0, (50 - this.moves) * 5);
        const baseScore = 1000 * multiplier;

        return Math.floor(baseScore + timeBonus + moveBonus);
    }

    formatTime(seconds) {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }

    updateStats() {
        this.movesElement.textContent = this.moves;
        this.timerElement.textContent = this.formatTime(this.timeElapsed);
        const score = this.calculateScore();
        this.scoreElement.textContent = score;
    }

    /** ==================== GAME END STATES ==================== */
    handleVictory() {
        this.stopTimer();
        this.isGameActive = false;
        this.gameOver = true;

        const score = this.calculateScore();
        this.recordStatistic(true);
        this.updateHighestScore();

        // Victory animations
        this.playSound(523, 0.15);
        setTimeout(() => this.playSound(659, 0.15), 150);
        setTimeout(() => this.playSound(784, 0.3), 300);

        // Show confetti
        if (typeof confetti !== 'undefined') {
            confetti({
                particleCount: 200,
                spread: 100,
                origin: { y: 0.6 },
                colors: ['#38bdf8', '#818cf8', '#fb7185']
            });
        }

        // Update modal
        document.getElementById('victory-moves').textContent = this.moves;
        document.getElementById('victory-time').textContent = this.formatTime(this.timeElapsed);
        document.getElementById('victory-score').textContent = score;
        document.getElementById('victory-message').textContent = 
            `You solved the ${this.gridSize}×${this.gridSize} puzzle! Score: ${score}`;

        setTimeout(() => {
            this.victoryModal.style.display = 'flex';
        }, 500);
    }

    handleGameOver() {
        this.stopTimer();
        this.isGameActive = false;
        this.gameOver = true;
        this.recordStatistic(false);

        document.getElementById('gameover-moves').textContent = this.moves;
        document.getElementById('gameover-time').textContent = this.formatTime(this.timeElapsed);

        this.playSound(150, 0.3);
        setTimeout(() => {
            this.gameoverModal.style.display = 'flex';
        }, 300);
    }

    /** ==================== HINTS & AI ==================== */
    provideHint() {
        if (!this.isGameActive || !this.solver) return;

        this.hintBtn.disabled = true;
        this.hintBtn.textContent = 'Thinking...';

        setTimeout(() => {
            const nextTile = this.solver.getNextMove([...this.board]);
            if (nextTile !== null) {
                this.highlightHint(nextTile);
                this.showHintDirection(nextTile);
            }
            this.hintBtn.disabled = false;
            this.hintBtn.innerHTML = `
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                    <circle cx="12" cy="12" r="10"></circle>
                    <path d="M12 16v-4"></path>
                    <path d="M12 8h.01"></path>
                </svg>
                Get Hint
            `;
        }, 100);
    }

    highlightHint(tileValue) {
        document.querySelectorAll('.tile').forEach(tile => {
            if (parseInt(tile.dataset.value) === tileValue) {
                tile.classList.add('hint');
            } else {
                tile.classList.remove('hint');
            }
        });
    }

    showHintDirection(tileValue) {
        const emptyIndex = this.board.indexOf(0);
        const tileIndex = this.board.indexOf(tileValue);

        const tileRow = Math.floor(tileIndex / this.gridSize);
        const tileCol = tileIndex % this.gridSize;
        const emptyRow = Math.floor(emptyIndex / this.gridSize);
        const emptyCol = emptyIndex % this.gridSize;

        let direction = '';
        if (tileRow < emptyRow) direction = 'Down';
        else if (tileRow > emptyRow) direction = 'Up';
        else if (tileCol < emptyCol) direction = 'Right';
        else if (tileCol > emptyCol) direction = 'Left';

        document.getElementById('hint-tile').textContent = tileValue;
        document.getElementById('hint-direction').textContent = direction;
        document.getElementById('hint-tooltip').style.display = 'block';

        setTimeout(() => {
            document.getElementById('hint-tooltip').style.display = 'none';
        }, 3000);
    }

    removeHints() {
        document.querySelectorAll('.tile').forEach(tile => tile.classList.remove('hint'));
        document.getElementById('hint-tooltip').style.display = 'none';
    }

    /** ==================== STATISTICS ==================== */
    recordStatistic(won) {
        const key = `${this.gridSize}x${this.gridSize}`;
        
        if (!this.stats[key]) {
            this.stats[key] = {
                played: 0,
                won: 0,
                totalTime: 0,
                bestTime: Infinity,
                bestScore: 0
            };
        }

        this.stats[key].played++;
        if (won) {
            this.stats[key].won++;
            this.stats[key].totalTime += this.timeElapsed;
            this.stats[key].bestTime = Math.min(this.stats[key].bestTime, this.timeElapsed);
            const score = this.calculateScore();
            this.stats[key].bestScore = Math.max(this.stats[key].bestScore, score);
        }

        this.saveStats();
    }

    loadStats() {
        const saved = localStorage.getItem('infinityShuffle-stats');
        return saved ? JSON.parse(saved) : {};
    }

    saveStats() {
        localStorage.setItem('infinityShuffle-stats', JSON.stringify(this.stats));
    }

    updateHighestScore() {
        const levelMap = {
            '3x3': 'Beginner',
            '4x4': 'Intermediate',
            '5x5': 'Advanced',
            '6x6': 'Expert'
        };
        
        let fastestTime = Infinity;
        let fastestLevel = '';
        
        for (const key in this.stats) {
            if (this.stats[key].bestTime < fastestTime) {
                fastestTime = this.stats[key].bestTime;
                fastestLevel = levelMap[key];
            }
        }
        
        if (fastestTime === Infinity) {
            this.highestScoreElement.textContent = 'Best: -';
        } else {
            const minutes = Math.floor(fastestTime / 60);
            const seconds = Math.floor(fastestTime % 60);
            const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            const levelText = fastestLevel ? ` [${fastestLevel}]` : '';
            this.highestScoreElement.textContent = `Best: ${timeStr}${levelText}`;
        }
    }

    openStats() {
        this.updateStatsPanel();
        this.statsPanel.style.display = 'flex';
    }

    closeStats() {
        this.statsPanel.classList.add('hide');
        setTimeout(() => {
            this.statsPanel.style.display = 'none';
            this.statsPanel.classList.remove('hide');
        }, 300);
    }

    updateStatsPanel() {
        let totalGames = 0;
        let totalWins = 0;
        let totalTime = 0;

        for (const key in this.stats) {
            totalGames += this.stats[key].played;
            totalWins += this.stats[key].won;
            totalTime += this.stats[key].totalTime;
        }

        document.getElementById('total-games').textContent = totalGames;
        document.getElementById('win-rate').textContent = totalGames > 0 ? `${Math.round(totalWins / totalGames * 100)}%` : '0%';
        document.getElementById('avg-time').textContent = totalWins > 0 ? this.formatTime(Math.round(totalTime / totalWins)) : '-';

        // Difficulty stats
        const container = document.getElementById('difficulty-stats-container');
        container.innerHTML = '';

        const difficulties = [
            { size: 3, level: 'Beginner' },
            { size: 4, level: 'Intermediate' },
            { size: 5, level: 'Advanced' },
            { size: 6, level: 'Expert' }
        ];

        difficulties.forEach(({ size, level }) => {
            const key = `${size}x${size}`;
            const stat = this.stats[key];

            if (stat && stat.played > 0) {
                const winRate = Math.round(stat.won / stat.played * 100);
                const avgTime = stat.won > 0 ? this.formatTime(Math.round(stat.totalTime / stat.won)) : '-';

                const item = document.createElement('div');
                item.className = 'difficulty-stats-item';
                item.innerHTML = `
                    <strong>${level} (${size}×${size})</strong>
                    <p>Played: ${stat.played} | Won: ${stat.won} | Win Rate: ${winRate}%</p>
                    <p>Best Time: ${stat.bestTime !== Infinity ? this.formatTime(stat.bestTime) : '-'}</p>
                    <p>Avg Time: ${avgTime}</p>
                `;
                container.appendChild(item);
            }
        });
    }

    showDifficultyMenu() {
        this.gameSection.style.display = 'none';
        this.difficultyMenu.style.display = 'flex';
    }

    /** ==================== AUDIO ==================== */
    playSound(freq, duration, type = 'sine') {
        try {
            const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioCtx.createOscillator();
            const gainNode = audioCtx.createGain();

            oscillator.type = type;
            oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
            gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);

            oscillator.connect(gainNode);
            gainNode.connect(audioCtx.destination);

            oscillator.start();
            oscillator.stop(audioCtx.currentTime + duration);
        } catch (e) {
            // Audio context not available
        }
    }
}

// Load confetti library
const script = document.createElement('script');
script.src = "https://cdn.jsdelivr.net/npm/canvas-confetti@1.5.1/dist/confetti.browser.min.js";
document.head.appendChild(script);

// Initialize the game when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    new InfinityShuffle();
});