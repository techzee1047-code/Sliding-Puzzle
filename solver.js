/**
 * Infinity Shuffle - AI Solver
 * Advanced A* algorithm with Manhattan Distance heuristics and performance optimizations
 */

class PuzzleSolver {
    constructor(size) {
        this.size = size;
        this.goalState = this.createGoalState();
        this.heuristicCache = new Map();
    }

    /**
     * Create the goal state for the puzzle
     * Goal: [1, 2, 3, ..., n-1, 0]
     */
    createGoalState() {
        const goal = [];
        for (let i = 1; i < this.size * this.size; i++) {
            goal.push(i);
        }
        goal.push(0);
        return goal;
    }

    /**
     * Calculate Manhattan Distance heuristic
     * Sum of the distances each tile needs to move
     */
    getHeuristic(board) {
        const cacheKey = board.join(',');
        if (this.heuristicCache.has(cacheKey)) {
            return this.heuristicCache.get(cacheKey);
        }

        let distance = 0;
        for (let i = 0; i < board.length; i++) {
            if (board[i] === 0) continue;

            const value = board[i];
            const targetPosition = value - 1;
            const targetRow = Math.floor(targetPosition / this.size);
            const targetCol = targetPosition % this.size;

            const currentRow = Math.floor(i / this.size);
            const currentCol = i % this.size;

            distance += Math.abs(currentRow - targetRow) + Math.abs(currentCol - targetCol);
        }

        this.heuristicCache.set(cacheKey, distance);
        return distance;
    }

    /**
     * Get all valid neighboring states
     */
    getNeighbors(state) {
        const neighbors = [];
        const board = state.board;
        const emptyIndex = board.indexOf(0);
        const row = Math.floor(emptyIndex / this.size);
        const col = emptyIndex % this.size;

        // Possible moves: Up, Down, Left, Right
        const moves = [
            { r: -1, c: 0, name: 'Up' },
            { r: 1, c: 0, name: 'Down' },
            { r: 0, c: -1, name: 'Left' },
            { r: 0, c: 1, name: 'Right' }
        ];

        for (const move of moves) {
            const newRow = row + move.r;
            const newCol = col + move.c;

            if (newRow >= 0 && newRow < this.size && newCol >= 0 && newCol < this.size) {
                const newIndex = newRow * this.size + newCol;
                const newBoard = [...board];
                const tileValue = newBoard[newIndex];

                [newBoard[emptyIndex], newBoard[newIndex]] = [newBoard[newIndex], newBoard[emptyIndex]];

                neighbors.push({
                    board: newBoard,
                    moveTile: tileValue,
                    emptyIndex: newIndex,
                    direction: move.name
                });
            }
        }

        return neighbors;
    }

    /**
     * Check if goal state is reached
     */
    isGoal(board) {
        for (let i = 0; i < board.length - 1; i++) {
            if (board[i] !== i + 1) return false;
        }
        return board[board.length - 1] === 0;
    }

    /**
     * Main A* search algorithm - optimized with time limits
     */
    getNextMove(currentBoard) {
        if (this.isGoal(currentBoard)) return null;

        const startState = {
            board: currentBoard,
            g: 0,
            h: this.getHeuristic(currentBoard),
            parent: null,
            moveTile: null,
            direction: null
        };

        const openSet = [startState];
        const closedSet = new Map();
        const startTime = performance.now();
        
        // Adaptive time limit based on grid size
        const timeLimits = {
            3: 500,
            4: 800,
            5: 1200,
            6: 1500
        };
        const maxTime = timeLimits[this.size] || 1000;

        let iterations = 0;
        const maxIterations = 10000;

        while (openSet.length > 0 && iterations < maxIterations) {
            iterations++;

            // Check time limit every 100 iterations
            if (iterations % 100 === 0) {
                if (performance.now() - startTime > maxTime) {
                    return this.getGreedyMove(currentBoard);
                }
            }

            // Sort by f-score (g + h) to get the best node
            openSet.sort((a, b) => (a.g + a.h) - (b.g + b.h));
            const current = openSet.shift();

            if (this.isGoal(current.board)) {
                return this.extractFirstMove(current);
            }

            const boardStr = current.board.join(',');
            if (closedSet.has(boardStr)) continue;

            closedSet.set(boardStr, true);

            for (const neighbor of this.getNeighbors(current)) {
                const neighborStr = neighbor.board.join(',');

                if (closedSet.has(neighborStr)) continue;

                const g = current.g + 1;
                const h = this.getHeuristic(neighbor.board);
                const f = g + h;

                // Check if this neighbor is already in openSet with a worse score
                const existingIndex = openSet.findIndex(s => s.board.join(',') === neighborStr);

                if (existingIndex !== -1) {
                    if (g < openSet[existingIndex].g) {
                        openSet[existingIndex].g = g;
                        openSet[existingIndex].parent = current;
                        openSet[existingIndex].moveTile = neighbor.moveTile;
                        openSet[existingIndex].direction = neighbor.direction;
                    }
                } else {
                    // Prune if h > some threshold to manage memory
                    if (h < 50 || g === 0) {
                        openSet.push({
                            board: neighbor.board,
                            g: g,
                            h: h,
                            parent: current,
                            moveTile: neighbor.moveTile,
                            direction: neighbor.direction
                        });
                    }
                }
            }

            // Keep openSet size manageable
            if (openSet.length > 1000) {
                openSet.sort((a, b) => (a.g + a.h) - (b.g + b.h));
                openSet.splice(500); // Keep only top 500
            }
        }

        // Fallback to greedy approach if timeout or max iterations reached
        return this.getGreedyMove(currentBoard);
    }

    /**
     * Extract the first move from the solution path
     */
    extractFirstMove(state) {
        let current = state;
        
        // Walk back to the parent of the start state
        while (current.parent && current.parent.parent) {
            current = current.parent;
        }

        return current.moveTile;
    }

    /**
     * Fallback greedy algorithm - always pick the move that reduces heuristic the most
     */
    getGreedyMove(board) {
        const neighbors = this.getNeighbors({ board });

        let bestMove = null;
        let bestH = Infinity;

        for (const neighbor of neighbors) {
            const h = this.getHeuristic(neighbor.board);
            if (h < bestH) {
                bestH = h;
                bestMove = neighbor.moveTile;
            }
        }

        return bestMove;
    }

    /**
     * Clear heuristic cache to free memory
     */
    clearCache() {
        this.heuristicCache.clear();
    }

    /**
     * Analyze puzzle difficulty (estimated moves to solve)
     */
    estimateDifficulty(board) {
        // Manhattan distance is a good estimate of minimum moves
        return this.getHeuristic(board);
    }
}
