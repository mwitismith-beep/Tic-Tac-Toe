// HTML elements
const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");

const startButton = document.getElementById("start");
const pvpButton = document.getElementById("pvp");
const pvcButton = document.getElementById("pvc");

const restartButton = document.getElementById("restart");
const forfeitButton = document.getElementById("forfeit");
const newRoundButton = document.getElementById("new-round");

const player1Input = document.getElementById("player1");
const player2Input = document.getElementById("player2");
const symbol1 = document.getElementById("symbol1");
const symbol2 = document.getElementById("symbol2");

// Game variables
let board = Array(9).fill("");
let currentPlayer = 0;
let roundStarter = 0;
let gameActive = false;
let roundFinished = false;
let gameMode = null;
let players = [];
let computerTimer;
const statistics = {
    pvp: { wins: 0, losses: 0, draws: 0, streak: 0, history: [] },
    pvc: { wins: 0, losses: 0, draws: 0, streak: 0, history: [] }
};

// Restore saved statistics
try {
    const savedData = localStorage.getItem("ticTacToeStats");

    if (savedData) {
        const saved = JSON.parse(savedData);

        Object.assign(statistics.pvp, saved.pvp);
        Object.assign(statistics.pvc, saved.pvc);
    }
} catch (error) {
    console.warn("Unable to restore statistics.", error);
}

// Possible winning combinations
const winningCombinations = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
];

// Initial button states
restartButton.disabled = true;
forfeitButton.disabled = true;
newRoundButton.disabled = true;

pvpButton.setAttribute("aria-pressed", "false");
pvcButton.setAttribute("aria-pressed", "false");

cells.forEach(cell => cell.disabled = true);

// Game mode selection
pvpButton.addEventListener("click", () => {
    selectMode("pvp");
});

pvcButton.addEventListener("click", () => {
    selectMode("pvc");
});

function selectMode(mode) {
    if (gameMode !== mode) {
        roundStarter = 0;
        roundFinished = false;
        newRoundButton.disabled = true;
        board = Array(9).fill("");
        resetBoard();
        saveGame();
    }

    gameMode = mode;
updateStatistics();
    pvpButton.classList.toggle("active", mode === "pvp");
    pvcButton.classList.toggle("active", mode === "pvc");

    pvpButton.setAttribute("aria-pressed", mode === "pvp");
    pvcButton.setAttribute("aria-pressed", mode === "pvc");

    if (mode === "pvc") {
        player2Input.value = "Computer";
        player2Input.disabled = true;
    } else {
        if (player2Input.value === "Computer") {
            player2Input.value = "";
        }

        player2Input.disabled = false;
    }

    statusText.textContent = "Enter player details and start.";
}


// Start the game
startButton.addEventListener("click", startNextRound);

function startNextRound() {
    const starter =
        gameMode === "pvc" && roundFinished
            ? 1 - roundStarter
            : 0;

    startGame(starter);
}

function startGame(starter = 0) {
    if (!gameMode) {
        statusText.textContent = "Please select a game mode.";
        return;
    }

    if (symbol1.value === symbol2.value) {
        statusText.textContent =
            "Players must choose different symbols.";
        return;
    }

    clearTimeout(computerTimer);

    players = [
        {
            name: player1Input.value.trim() || "Player 1",
            symbol: symbol1.value
        },
        {
            name: gameMode === "pvc"
                ? "Computer"
                : player2Input.value.trim() || "Player 2",
            symbol: symbol2.value
        }
    ];

    board = Array(9).fill("");
    roundStarter = starter;
    currentPlayer = starter;
    gameActive = true;
    roundFinished = false;

    resetBoard();

    restartButton.disabled = false;
    forfeitButton.disabled = false;
    newRoundButton.disabled = true;

    toggleSetup(true);
    updateStatus();
}

// Reset the board appearance
function resetBoard() {
    cells.forEach((cell, index) => {
        cell.textContent = "";

        cell.classList.remove(
            "player-one",
            "player-two",
            "winning"
        );

        cell.disabled = true;

        cell.setAttribute(
            "aria-label",
            `Row ${Math.floor(index / 3) + 1}, Column ${index % 3 + 1}, Empty`
        );
    });
}

// Handle human moves
cells.forEach(cell => {
    cell.addEventListener("click", () => {
        if (gameMode === "pvc" && currentPlayer === 1) {
            return;
        }

        playMove(Number(cell.dataset.index));
    });
});

// Place a symbol on the board
function playMove(index) {
    if (!gameActive || board[index] !== "") {
        return;
    }

    const player = players[currentPlayer];
    const cell = cells[index];

    board[index] = player.symbol;
    cell.textContent = player.symbol;

    cell.classList.add(
        currentPlayer === 0 ? "player-one" : "player-two"
    );

    cell.setAttribute(
        "aria-label",
        `Row ${Math.floor(index / 3) + 1}, Column ${index % 3 + 1}, ${player.symbol}`
    );

   cell.disabled = true;

playWoodSound();
checkResult();
}

// Check for a winner or draw
function checkResult() {
    for (const combination of winningCombinations) {
        const [a, b, c] = combination;

        if (
            board[a] !== "" &&
            board[a] === board[b] &&
            board[a] === board[c]
        ) {
            statusText.textContent =
                `${players[currentPlayer].name} wins!`;

            combination.forEach(index => {
                cells[index].classList.add("winning");
            });

          recordResult(currentPlayer);
endGame();
return;
        }
    }

    if (!board.includes("")) {
    statusText.textContent = "It's a draw!";
    recordResult(null);
    endGame();
    return;
}

    currentPlayer = 1 - currentPlayer;
    updateStatus();
}

// Computer randomly selects an empty square
function computerMove() {
    if (!gameActive || gameMode !== "pvc" || currentPlayer !== 1) {
        return;
    }

    const availableCells = [];

    board.forEach((value, index) => {
        if (value === "") {
            availableCells.push(index);
        }
    });

    if (availableCells.length === 0) {
        return;
    }

    // Activate hard mode after five consecutive wins
    if (statistics.pvc.streak >= 3) {
        const smartMove = findBestMove();

        if (smartMove !== -1) {
            playMove(smartMove);
            return;
        }
    }

    const randomIndex = Math.floor(
        Math.random() * availableCells.length
    );

    playMove(availableCells[randomIndex]);
}

// Update game status
function updateStatus() {
    clearTimeout(computerTimer);

    const computerTurn =
        gameMode === "pvc" && currentPlayer === 1;

    cells.forEach((cell, index) => {
        cell.disabled =
            !gameActive || board[index] !== "" || computerTurn;
    });

    if (computerTurn) {
        statusText.textContent = "Computer is thinking...";

        computerTimer = setTimeout(computerMove, 600);
    } else {
        statusText.textContent =
            `${players[currentPlayer].name}'s turn (${players[currentPlayer].symbol})`;
    }
    saveGame();
}

// Lock player settings during gameplay
function toggleSetup(locked) {
    player1Input.disabled = locked;
    player2Input.disabled = locked || gameMode === "pvc";

    symbol1.disabled = locked;
    symbol2.disabled = locked;

    startButton.disabled = locked;
    pvpButton.disabled = locked;
    pvcButton.disabled = locked;
}

// End the round
function endGame() {
    gameActive = false;
    roundFinished = true;

    clearTimeout(computerTimer);

    cells.forEach(cell => cell.disabled = true);

    restartButton.disabled = true;
    forfeitButton.disabled = true;
    newRoundButton.disabled = false;

    toggleSetup(false);
    saveGame();
}

// Restart the current round
restartButton.addEventListener("click", () => {
    if (gameActive) {
        startGame(roundStarter);
    }
});

// Forfeit the current round
forfeitButton.addEventListener("click", () => {
    if (!gameActive) {
        return;
    }

    const loser = gameMode === "pvc" ? 0 : currentPlayer;
    const winner = 1 - loser;

    statusText.textContent =
        `${players[loser].name} forfeited. ${players[winner].name} wins!`;

    recordResult(winner);
    endGame();
});


// Start another round
newRoundButton.addEventListener("click", startNextRound);
// Record the outcome from Player 1's perspective
function recordResult(winner) {
    const stats = statistics[gameMode];
    let result;

    if (winner === null) {
        stats.draws++;
        result = "Match ended in a draw";
    } else if (winner === 0) {
        stats.wins++;
        stats.streak++;
        result = `${players[0].name} defeated ${players[1].name}`;
    } else {
        stats.losses++;
        stats.streak = 0;
        result = `${players[1].name} defeated ${players[0].name}`;
    }

    stats.history.unshift(result);

 saveStatistics();
updateStatistics();
showComputerReaction(winner);
}

// Display updated game statistics
function updateStatistics() {
    const stats = statistics[gameMode];

    document.getElementById("wins").textContent = stats.wins;
    document.getElementById("losses").textContent = stats.losses;
    document.getElementById("draws").textContent = stats.draws;
    document.getElementById("streak").textContent = stats.streak;

    document.getElementById("difficulty").textContent =
        gameMode === "pvp"
            ? "Not applicable"
            : stats.streak >= 3 ? "Hard" : "Easy";

    const historyList = document.getElementById("match-history");

    historyList.innerHTML = "";

    stats.history.forEach(result => {
        const item = document.createElement("li");

        item.textContent = result;
        historyList.appendChild(item);
    });
}
// Identify a potential winning move
function findWinningMove(symbol) {
    for (const combination of winningCombinations) {
        const values = combination.map(index => board[index]);

        const symbolCount = values.filter(
            value => value === symbol
        ).length;

        const emptyCount = values.filter(
            value => value === ""
        ).length;

        if (symbolCount === 2 && emptyCount === 1) {
            return combination.find(index => board[index] === "");
        }
    }

    return -1;
}

// Choose the best available move
function findBestMove() {
    const winningMove = findWinningMove(players[1].symbol);

    if (winningMove !== -1) {
        return winningMove;
    }

    const blockingMove = findWinningMove(players[0].symbol);

    if (blockingMove !== -1) {
        return blockingMove;
    }

    if (board[4] === "") {
        return 4;
    }

    const corners = [0, 2, 6, 8].filter(
        index => board[index] === ""
    );

    if (corners.length > 0) {
        return corners[Math.floor(Math.random() * corners.length)];
    }

    return -1;
}
// Save statistics permanently across page refreshes
function saveStatistics() {
    try {
        localStorage.setItem(
            "ticTacToeStats",
            JSON.stringify(statistics)
        );
    } catch (error) {
        console.warn("Unable to save statistics.", error);
    }
}
// Save the current game and player settings
function saveGame() {
    const gameData = {
        board,
        currentPlayer,
        roundStarter,
        gameActive,
        roundFinished,
        gameMode,
        players,
        player1Name: player1Input.value,
        player2Name: player2Input.value,
        symbol1Value: symbol1.value,
        symbol2Value: symbol2.value,
        status: statusText.textContent
    };

    try {
        localStorage.setItem(
            "ticTacToeGame",
            JSON.stringify(gameData)
        );
    } catch (error) {
        console.warn("Unable to save game.", error);
    }
}
// Restore the previous game after refreshing
function restoreGame() {
    try {
        const saved = localStorage.getItem("ticTacToeGame");

        if (!saved) {
            return;
        }

        const data = JSON.parse(saved);

        board = data.board;
        currentPlayer = data.currentPlayer;
        roundStarter = data.roundStarter;
        gameActive = data.gameActive;
        roundFinished = data.roundFinished;
        gameMode = data.gameMode;
        players = data.players;

        player1Input.value = data.player1Name;
        player2Input.value = data.player2Name;

        symbol1.value = data.symbol1Value;
        symbol2.value = data.symbol2Value;

        pvpButton.classList.toggle("active", gameMode === "pvp");
        pvcButton.classList.toggle("active", gameMode === "pvc");

        pvpButton.setAttribute("aria-pressed", gameMode === "pvp");
        pvcButton.setAttribute("aria-pressed", gameMode === "pvc");

        resetBoard();

        // Restore symbols on the board
        board.forEach((value, index) => {
            cells[index].textContent = value;

            if (value !== "") {
                cells[index].classList.add(
                    value === players[0].symbol
                        ? "player-one"
                        : "player-two"
                );

                cells[index].setAttribute(
                    "aria-label",
                    `Row ${Math.floor(index / 3) + 1}, Column ${index % 3 + 1}, ${value}`
                );
            }
        });

        // Restore winning squares
        if (roundFinished) {
            for (const [a, b, c] of winningCombinations) {
                if (
                    board[a] !== "" &&
                    board[a] === board[b] &&
                    board[a] === board[c]
                ) {
                    [a, b, c].forEach(index => {
                        cells[index].classList.add("winning");
                    });
                }
            }
        }

        restartButton.disabled = !gameActive;
        forfeitButton.disabled = !gameActive;
        newRoundButton.disabled = !roundFinished;

        toggleSetup(gameActive);

        if (gameMode) {
            updateStatistics();
        }

        statusText.textContent = data.status;

        if (gameActive) {
            updateStatus();
        }

    } catch (error) {
        console.warn("Unable to restore game.", error);
    }
}
// Save player customization
player1Input.addEventListener("input", saveGame);
player2Input.addEventListener("input", saveGame);
symbol1.addEventListener("change", saveGame);
symbol2.addEventListener("change", saveGame);

// Load saved game when the website opens
restoreGame();
// Sound effects
let soundEnabled = false;
let audioContext;

const soundButton = document.getElementById("sound-toggle");
const soundState = document.getElementById("sound-state");

soundButton.addEventListener("click", () => {
    soundEnabled = !soundEnabled;

    soundState.textContent = soundEnabled ? "On" : "Off";
    soundButton.setAttribute("aria-pressed", soundEnabled);

    if (soundEnabled) {
        playWoodSound();
    }
});

// Generate a short wooden tapping sound
async function playWoodSound() {
    if (!soundEnabled) {
        return;
    }

    try {
        if (!audioContext) {
            audioContext = new AudioContext();
        }

        await audioContext.resume();

        const oscillator = audioContext.createOscillator();
        const gain = audioContext.createGain();
        const now = audioContext.currentTime;

        oscillator.type = "triangle";

        oscillator.frequency.setValueAtTime(180, now);
        oscillator.frequency.exponentialRampToValueAtTime(
            60, now + 0.12
        );

        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(
            0.001, now + 0.15
        );

        oscillator.connect(gain);
        gain.connect(audioContext.destination);

        oscillator.start(now);
        oscillator.stop(now + 0.15);

    } catch (error) {
        console.warn("Sound unavailable.", error);
    }
}
// Computer personality and reactions
function showComputerReaction(winner) {
    if (gameMode !== "pvc") {
        return;
    }

    let message;
    const streak = statistics.pvc.streak;

    if (winner === null) {
        message = "We're evenly matched. Let's go again.";
    } else if (winner === 1) {
        message = "Looks like I outsmarted you!";
    } else if (streak === 3) {
        message = "Impressive. Time to get serious!";
    } else if (streak > 3) {
        message = "You're tougher than I expected.";
    } else {
        message = "Well played! You got me this time.";
    }

    statusText.textContent += ` — ${message}`;
}