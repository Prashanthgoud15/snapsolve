// Enhanced Puzzle Game with Advanced Features
class PuzzleonEnhanced {
    constructor() {
        this.gridSize = 3;
        this.pieces = [];
        this.correctOrder = []; // Stores the correct sequence of data-index values (e.g., [0, 1, 2, ...])
        this.currentOrder = []; // Stores the current sequence of data-index values in the DOM
        this.moves = 0;
        this.moveHistory = []; // Stores previous states for undo functionality
        this.timerInterval = null;
        this.secondsElapsed = 0;
        this.gameMode = 'casual';
        this.timeLimit = 120;
        this.moveLimit = 50;
        this.isPaused = false;
        this.isGameActive = false;
        this.hintsUsed = 0;
        this.customImage = null; // Stores the Data URL of the uploaded image

        // Array of fun, Indian-style congratulatory messages
        this.congratsMessages = [
            "Wah! Kya baat hai! Puzzle solved!", // Wow! That's amazing!
            "Ekdum Jhakaas! You nailed it!",    // Absolutely brilliant!
            "Chak De! Puzzle Master!",          // Let's go! Puzzle Master!
            "Balle Balle! Puzzle Fateh!",       // Hooray! Puzzle conquered!
            "Arey Wah! Picture Perfect!",       // Oh wow! Picture Perfect!
            "Superb! Jaisa Socha Tha, Waisa Hi Hua!", // Superb! Just as I thought, that's how it happened!
            "Shabaash! You're a Puzzle King/Queen!", // Well done!
            "Dil Khush Kar Diya! Puzzle Solved!", // You made my heart happy!
            "Kya Kamaal Kar Diya! Unbelievable!", // What an amazing feat!
            "Zabardast! You're unstoppable!"    // Awesome!
        ];


        this.initElements();
        this.bindEvents();
        this.createParticles(); // Adds animated background particles
        this.initGame();
        this.addEasterEgg(); // Konami Code easter egg
    }

    /**
     * Initializes references to all necessary DOM elements.
     */
    initElements() {
        this.welcomeScreen = document.getElementById('welcome-screen');
        this.gameScreen = document.getElementById('game-screen');
        this.successScreen = document.getElementById('success-screen');
        this.puzzleContainer = document.getElementById('puzzle-container');
        
        // Control elements
        this.gridSizeSelect = document.getElementById('grid-size');
        this.startButton = document.getElementById('start-button');
        this.uploadInput = document.getElementById('upload-image');
        
        // Game UI elements
        this.movesCounter = document.getElementById('moves-counter');
        this.timerDisplay = document.getElementById('timer-display');
        this.progressDisplay = document.getElementById('progress-display');
        this.progressBar = document.getElementById('progress-bar');
        
        // Game control buttons
        this.hintBtn = document.getElementById('hint-btn');
        this.undoBtn = document.getElementById('undo-btn');
        this.pauseBtn = document.getElementById('pause-btn');
        this.restartBtn = document.getElementById('restart-btn');
        this.homeBtn = document.getElementById('home-btn');
        this.playAgainBtn = document.getElementById('play-again-btn');
        this.newGameBtn = document.getElementById('new-game-btn');

        // Reference to the H2 element on the success screen
        this.successMessageHeading = document.querySelector('#success-screen h2');
    }

    /**
     * Binds event listeners to all interactive elements.
     */
    bindEvents() {
        this.startButton.addEventListener('click', () => this.startGame());
        this.uploadInput.addEventListener('change', (e) => this.handleImageUpload(e));
        
        // Event listeners for difficulty mode selection buttons
        document.querySelectorAll('.difficulty-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectDifficulty(e));
        });

        // Event listeners for in-game control buttons
        this.hintBtn.addEventListener('click', () => this.showHint());
        this.undoBtn.addEventListener('click', () => this.undoMove());
        this.pauseBtn.addEventListener('click', () => this.togglePause());
        this.restartBtn.addEventListener('click', () => this.restartGame());
        this.homeBtn.addEventListener('click', () => this.goHome());
        this.playAgainBtn.addEventListener('click', () => this.restartGame());
        this.newGameBtn.addEventListener('click', () => this.goHome());

        // Event listeners for range inputs (time limit, move limit)
        document.getElementById('time-limit').addEventListener('input', (e) => {
            this.timeLimit = parseInt(e.target.value);
            const minutes = Math.floor(this.timeLimit / 60);
            const seconds = this.timeLimit % 60;
            document.getElementById('time-display').textContent = 
                `${minutes}:${seconds.toString().padStart(2, '0')}`;
        });

        document.getElementById('move-limit').addEventListener('input', (e) => {
            this.moveLimit = parseInt(e.target.value);
            document.getElementById('moves-display').textContent = `${this.moveLimit} moves`;
        });
    }

    /**
     * Creates animated background particles for visual flair.
     */
    createParticles() {
        const particlesContainer = document.querySelector('.particles');
        for (let i = 0; i < 50; i++) {
            const particle = document.createElement('div');
            particle.className = 'particle';
            particle.style.left = Math.random() * 100 + '%';
            particle.style.animationDelay = Math.random() * 20 + 's';
            particle.style.animationDuration = (Math.random() * 10 + 10) + 's';
            particlesContainer.appendChild(particle);
        }
    }

    /**
     * Handles selection of difficulty mode (Casual, Timed, Move Limit).
     * Shows/hides relevant controls based on the selected mode.
     * @param {Event} e - The click event from the difficulty button.
     */
    selectDifficulty(e) {
        document.querySelectorAll('.difficulty-btn').forEach(btn => 
            btn.classList.remove('active'));
        e.target.classList.add('active');
        
        this.gameMode = e.target.dataset.mode;
        
        const timeLimitContainer = document.getElementById('time-limit-container');
        const moveLimitContainer = document.getElementById('move-limit-container');
        
        timeLimitContainer.classList.toggle('hidden', this.gameMode !== 'timed');
        moveLimitContainer.classList.toggle('hidden', this.gameMode !== 'moves');
    }

    /**
     * Handles the user uploading a custom image for the puzzle.
     * Reads the file as a Data URL and stores it.
     * @param {Event} e - The change event from the file input.
     */
    handleImageUpload(e) {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => {
                this.customImage = reader.result;
                // If game is active, re-initialize puzzle with new image
                if (this.isGameActive) {
                    this.initializePuzzle();
                }
            };
            reader.readAsDataURL(file);
        }
    }

    /**
     * Starts the game, transitions from welcome screen to game screen,
     * resets state, initializes puzzle, and starts the timer.
     */
    startGame() {
        this.gridSize = parseInt(this.gridSizeSelect.value);
        this.welcomeScreen.classList.add('hidden');
        this.gameScreen.classList.remove('hidden');
        
        this.resetGameState();
        this.initializePuzzle();
        this.startTimer();
        this.isGameActive = true;
    }

    /**
     * Resets all game-related state variables to their initial values.
     */
    resetGameState() {
        this.moves = 0;
        this.secondsElapsed = 0;
        this.moveHistory = [];
        this.hintsUsed = 0;
        this.isPaused = false;
        this.pauseBtn.textContent = '⏸️'; // Ensure pause button shows play icon
        this.updateUI(); // Update UI elements to reflect reset state
    }

    /**
     * Initializes or re-initializes the puzzle grid.
     * Creates puzzle pieces, sets up their correct order, and shuffles them.
     */
    initializePuzzle() {
        this.puzzleContainer.innerHTML = ''; // Clear existing pieces
        this.puzzleContainer.style.gridTemplateColumns = `repeat(${this.gridSize}, 1fr)`;
        this.pieces = []; // Array to hold the actual DOM puzzle piece elements
        this.correctOrder = []; // Array representing the solved state (e.g., [0, 1, 2, ...])

        // Create each puzzle piece
        for (let i = 0; i < this.gridSize * this.gridSize; i++) {
            const piece = this.createPuzzlePiece(i);
            this.pieces.push(piece);
            this.correctOrder.push(i); // The correct order is always sequential by original index
        }

        this.shufflePuzzle(); // Randomly arrange the pieces
        this.updateProgress(); // Update progress bar based on initial shuffle
    }

    /**
     * Creates a single puzzle piece (div element) with appropriate styling and data.
     * @param {number} index - The original, correct index of this puzzle piece.
     * @returns {HTMLElement} The created puzzle piece div.
     */
    createPuzzlePiece(index) {
        const piece = document.createElement('div');
        piece.className = 'puzzle-piece';
        piece.dataset.index = index; // Store original index for win checking
        piece.draggable = true; // Make pieces draggable

        if (this.customImage) {
            // Apply image styles if a custom image is loaded
            piece.style.backgroundImage = `url(${this.customImage})`;
            // Set background size to cover the entire original image across the grid
            piece.style.backgroundSize = `${this.gridSize * 100}% ${this.gridSize * 100}%`;
            
            // Reverted to original background-position calculation for precise slicing
            const col = index % this.gridSize;
            const row = Math.floor(index / this.gridSize);
            piece.style.backgroundPosition = `${-col * 100}% ${-row * 100}%`;
            
            piece.textContent = ''; // Ensure no numbers are visible
        } else {
            // If no custom image, clear image styles and display numbers
            piece.style.backgroundImage = ''; 
            piece.style.backgroundSize = '';
            piece.style.backgroundPosition = '';
            piece.textContent = index + 1; // Display number (1-based)
        }

        // Add drag and drop event listeners to the piece
        piece.addEventListener('dragstart', (e) => this.handleDragStart(e));
        piece.addEventListener('dragover', (e) => this.handleDragOver(e));
        piece.addEventListener('drop', (e) => this.handleDrop(e));
        piece.addEventListener('dragenter', (e) => this.handleDragEnter(e));
        piece.addEventListener('dragleave', (e) => this.handleDragLeave(e));

        return piece;
    }

    /**
     * Shuffles the puzzle pieces using the Fisher-Yates algorithm.
     * Updates the DOM to reflect the new shuffled order.
     */
    shufflePuzzle() {
        // Shuffle the 'pieces' array (which contains the actual DOM elements)
        for (let i = this.pieces.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            // Swap elements in the array
            [this.pieces[i], this.pieces[j]] = [this.pieces[j], this.pieces[i]];
        }

        // Clear the puzzle container's current content
        this.puzzleContainer.innerHTML = '';
        // Re-append the shuffled pieces to the DOM
        this.pieces.forEach(piece => this.puzzleContainer.appendChild(piece));
        
        this.updateCurrentOrder(); // Update the internal currentOrder array
    }

    /**
     * Handles the start of a drag operation.
     * @param {Event} e - The dragstart event.
     */
    handleDragStart(e) {
        if (!this.isGameActive || this.isPaused) return; // Only allow drag if game is active and not paused
        e.target.classList.add('dragging'); // Add visual feedback for dragging
        e.dataTransfer.setData('text/plain', e.target.dataset.index); // Store the original index of the dragged piece
    }

    /**
     * Prevents default behavior for dragover, allowing a drop to occur.
     * @param {Event} e - The dragover event.
     */
    handleDragOver(e) {
        e.preventDefault();
    }

    /**
     * Adds visual feedback when a draggable item enters a potential drop target.
     * @param {Event} e - The dragenter event.
     */
    handleDragEnter(e) {
        e.target.classList.add('drop-target');
    }

    /**
     * Removes visual feedback when a draggable item leaves a potential drop target.
     * @param {Event} e - The dragleave event.
     */
    handleDragLeave(e) {
        e.target.classList.remove('drop-target');
    }

    /**
     * Handles the drop of a puzzle piece. Swaps the dragged piece with the target piece.
     * @param {Event} e - The drop event.
     */
    handleDrop(e) {
        if (!this.isGameActive || this.isPaused) return;
        
        e.preventDefault();
        const draggedIndex = e.dataTransfer.getData('text/plain');
        const draggedElement = document.querySelector(`[data-index="${draggedIndex}"]`);
        // Ensure the target is a puzzle piece (in case drop occurs on gap or container edge)
        const targetElement = e.target.closest('.puzzle-piece'); 

        if (draggedElement && targetElement && draggedElement !== targetElement) {
            this.swapPieces(draggedElement, targetElement); // Perform the DOM swap
            this.makeMove(); // Increment move count and update game state
        }

        // Clean up classes from all pieces
        document.querySelectorAll('.puzzle-piece').forEach(piece => {
            piece.classList.remove('dragging', 'drop-target');
        });
    }

    /**
     * Swaps the positions of two puzzle pieces in the DOM.
     * @param {HTMLElement} piece1 - The first puzzle piece element.
     * @param {HTMLElement} piece2 - The second puzzle piece element.
     */
    swapPieces(piece1, piece2) {
        // Save current state to move history before performing the swap
        this.moveHistory.push(this.getCurrentOrder().slice()); 

        const tempNextSibling = piece1.nextSibling; // Store reference to element after piece1
        const tempParent = piece1.parentNode; // Store reference to parent of piece1
        
        // Perform the DOM swap
        piece2.parentNode.insertBefore(piece1, piece2.nextSibling);
        tempParent.insertBefore(piece2, tempNextSibling);
        
        this.updateCurrentOrder(); // Update internal order array after DOM manipulation
    }

    /**
     * Records a move, updates UI, progress, and checks for win/game limits.
     */
    makeMove() {
        this.moves++;
        this.updateUI();
        this.updateProgress();
        this.checkWin();
        this.checkGameLimits();
    }

    /**
     * Undoes the last move by restoring the puzzle to its previous state.
     */
    undoMove() {
        // Only allow undo if there's history and game is active
        if (this.moveHistory.length === 0 || !this.isGameActive) return;
        
        const previousState = this.moveHistory.pop(); // Get the last saved state from history
        this.restorePuzzleState(previousState); // Restore the puzzle to that state
        this.moves = Math.max(0, this.moves - 1); // Decrement move count (ensure it doesn't go below 0)
        this.updateUI();
        this.updateProgress();
    }

    /**
     * Restores the puzzle layout to a given historical state.
     * @param {number[]} state - An array representing the data-index order of pieces for the state to restore.
     */
    restorePuzzleState(state) {
        this.puzzleContainer.innerHTML = ''; // Clear current puzzle container content
        
        // Append pieces back into the DOM based on the provided state order
        state.forEach(pieceIndex => {
            // Find the actual DOM piece element using its data-index
            const piece = this.pieces.find(p => parseInt(p.dataset.index) === pieceIndex);
            if (piece) {
                this.puzzleContainer.appendChild(piece);
            }
        });
        
        this.updateCurrentOrder(); // Update internal currentOrder array to reflect restored state
    }

    /**
     * Shows a visual hint by highlighting a misplaced piece.
     * Limited to 3 hints per game.
     */
    showHint() {
        if (!this.isGameActive || this.hintsUsed >= 3) return; // Limit hints usage
        
        const currentOrder = this.getCurrentOrder();
        const correctOrder = this.correctOrder;
        
        // Find the first piece that's out of its correct position
        for (let i = 0; i < currentOrder.length; i++) {
            if (currentOrder[i] !== correctOrder[i]) {
                const wrongPiece = document.querySelector(`[data-index="${currentOrder[i]}"]`);
                const hintOverlay = document.createElement('div');
                hintOverlay.className = 'hint-overlay';
                wrongPiece.style.position = 'relative'; // Ensure parent is relative for absolute overlay
                wrongPiece.appendChild(hintOverlay);
                
                // Remove hint overlay after 3 seconds
                setTimeout(() => {
                    hintOverlay.remove();
                }, 3000);
                
                this.hintsUsed++;
                break; // Show hint for only one piece at a time
            }
        }
    }

    /**
     * Toggles the game's paused state, stopping/resuming the timer.
     */
    togglePause() {
        this.isPaused = !this.isPaused;
        this.pauseBtn.textContent = this.isPaused ? '▶️' : '⏸️'; // Change button icon based on state
        
        if (this.isPaused) {
            clearInterval(this.timerInterval); // Stop the timer if paused
        } else {
            this.startTimer(); // Resume the timer if unpaused
        }
    }

    /**
     * Starts or resumes the game timer.
     */
    startTimer() {
        clearInterval(this.timerInterval); // Clear any existing timer to prevent multiple intervals
        this.timerInterval = setInterval(() => {
            if (!this.isPaused) { // Only increment if not paused
                this.secondsElapsed++;
                this.updateTimerDisplay();
                this.checkGameLimits(); // Check time limit
            }
        }, 1000); // Update every second
    }

    /**
     * Updates the displayed time on the UI.
     */
    updateTimerDisplay() {
        const minutes = Math.floor(this.secondsElapsed / 60);
        const seconds = this.secondsElapsed % 60;
        this.timerDisplay.textContent = 
            `Time: ${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    /**
     * Checks if the game's time or move limits have been reached.
     */
    checkGameLimits() {
        if (this.gameMode === 'timed' && this.secondsElapsed >= this.timeLimit) {
            this.endGame(false, 'Time limit reached! Game Over.');
        } else if (this.gameMode === 'moves' && this.moves >= this.moveLimit) {
            this.endGame(false, 'Move limit reached! Game Over.');
        }
    }

    /**
     * Updates the moves counter and timer display on the UI.
     */
    updateUI() {
        this.movesCounter.textContent = `Moves: ${this.moves}`;
        this.updateTimerDisplay();
    }

    /**
     * Updates the internal `currentOrder` array to reflect the actual order of pieces in the DOM.
     */
    updateCurrentOrder() {
        this.currentOrder = Array.from(this.puzzleContainer.children).map(piece => 
            parseInt(piece.dataset.index));
    }

    /**
     * Returns an array representing the current order of puzzle pieces based on their `data-index`.
     * @returns {number[]} An array of numbers representing the current arrangement.
     */
    getCurrentOrder() {
        return Array.from(this.puzzleContainer.children).map(piece => 
            parseInt(piece.dataset.index));
    }

    /**
     * Calculates and updates the progress bar based on correctly placed pieces.
     */
    updateProgress() {
        const currentOrder = this.getCurrentOrder();
        // Count how many pieces are in their correct final position
        const correctPieces = currentOrder.filter((piece, index) => 
            piece === this.correctOrder[index]).length;
        const progress = (correctPieces / this.correctOrder.length) * 100;
        
        this.progressDisplay.textContent = `Progress: ${Math.round(progress)}%`;
        this.progressBar.style.width = `${progress}%`;
    }

    /**
     * Checks if the puzzle is solved by comparing current order to correct order.
     */
    checkWin() {
        const currentOrder = this.getCurrentOrder();
        // Compare the current order of data-index values with the correct order.
        // This works for both number and image puzzles as it relies on the underlying data.
        if (JSON.stringify(currentOrder) === JSON.stringify(this.correctOrder)) {
            this.endGame(true, 'Congratulations!');
        }
    }

    /**
     * Ends the game, stops the timer, and shows either success or game over message.
     * @param {boolean} won - True if the player won, false otherwise.
     * @param {string} message - A message to display to the player.
     */
    endGame(won, message) {
        this.isGameActive = false;
        clearInterval(this.timerInterval); // Stop the game timer

        if (won) {
            this.showSuccessScreen(); // Show success screen on win
        } else {
            // Use a custom message box instead of browser alert()
            this.showMessage(message, () => this.restartGame());
        }
    }

    /**
     * Displays a custom modal-like message box to the user.
     * @param {string} message - The message content.
     * @param {function} callback - Function to execute when the message box is closed.
     */
    showMessage(message, callback) {
        const messageBox = document.createElement('div');
        messageBox.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: rgba(0, 0, 0, 0.9);
            color: white;
            padding: 20px;
            border-radius: 10px;
            z-index: 1001;
            box-shadow: 0 0 20px rgba(0,0,0,0.5);
            text-align: center;
        `;
        messageBox.textContent = message;

        const okButton = document.createElement('button');
        okButton.textContent = 'OK';
        okButton.style.cssText = `
            margin-top: 15px;
            padding: 10px 20px;
            background: linear-gradient(135deg, #ff6b6b, #ee5a24);
            color: white;
            border: none;
            border-radius: 5px;
            cursor: pointer;
        `;
        okButton.onclick = () => {
            document.body.removeChild(messageBox);
            if (callback) callback();
        };
        messageBox.appendChild(okButton);
        document.body.appendChild(messageBox);
    }

    /**
     * Shows the success screen with final game statistics.
     */
    showSuccessScreen() {
        this.gameScreen.classList.add('hidden'); // Hide game screen
        this.successScreen.classList.remove('hidden'); // Show success screen

        // Select a random congratulatory message
        const randomIndex = Math.floor(Math.random() * this.congratsMessages.length);
        this.successMessageHeading.textContent = this.congratsMessages[randomIndex];

        // Calculate efficiency rating
        const totalPieces = this.gridSize * this.gridSize;
        const efficiency = this.moves === 0 ? 100 : Math.max(0, Math.round((totalPieces / this.moves) * 100)); 
        
        // Update final statistics on the success screen
        document.getElementById('final-time').textContent = this.timerDisplay.textContent.replace('Time: ', '');
        document.getElementById('final-moves').textContent = this.moves;
        document.getElementById('efficiency-rating').textContent = `${efficiency}%`;
    }

    /**
     * Restarts the current game with the same settings.
     */
    restartGame() {
        this.resetGameState(); // Reset game variables
        this.initializePuzzle(); // Re-create and shuffle puzzle pieces
        this.startTimer(); // Start timer again
        this.isGameActive = true;
        
        // Ensure game screen is visible and success screen is hidden
        this.successScreen.classList.add('hidden');
        this.gameScreen.classList.remove('hidden');
    }

    /**
     * Navigates back to the welcome screen, resetting the game state.
     */
    goHome() {
        this.isGameActive = false;
        clearInterval(this.timerInterval); // Stop any active timer
        
        // Hide game and success screens, show welcome screen
        this.gameScreen.classList.add('hidden');
        this.successScreen.classList.add('hidden');
        this.welcomeScreen.classList.remove('hidden');
        
        // Reset custom image upload input and variable
        this.uploadInput.value = '';
        this.customImage = null;
    }

    /**
     * Initializes the game's UI with default values on load.
     */
    initGame() {
        this.updateTimerDisplay();
        this.updateUI();
    }

    /**
     * Implements the Konami Code easter egg (Up, Up, Down, Down, Left, Right, Left, Right, B, A).
     * Activates a rainbow animation on the body when entered.
     */
    addEasterEgg() {
        let konami = [];
        const konamiCode = [38, 38, 40, 40, 37, 39, 37, 39, 66, 65]; // ASCII key codes

        document.addEventListener('keydown', (e) => {
            konami.push(e.keyCode);
            // Keep the array length limited to the konami code length
            if (konami.length > konamiCode.length) {
                konami.shift();
            }
            
            // Check if the entered sequence matches the Konami code
            if (JSON.stringify(konami) === JSON.stringify(konamiCode)) {
                document.body.style.animation = 'rainbow 2s infinite';
                // Remove the animation after 10 seconds
                setTimeout(() => {
                    document.body.style.animation = '';
                }, 10000); 
            }
        });
    }

    // Placeholder for sound effects integration:
    // To add sound effects (e.g., on piece swap, win):
    // 1. Create Audio objects: const clickSound = new Audio('path/to/click.mp3');
    // 2. Call play() on actions: clickSound.play();
    // For background music:
    // const bgMusic = new Audio('path/to/music.mp3');
    // bgMusic.loop = true; // Loop the music
    // bgMusic.play(); // Play when game starts or a button is pressed
}

// Initialize the enhanced game when the DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    new PuzzleonEnhanced();
});
