document.addEventListener("DOMContentLoaded", () => {
    /* These are the helper functions*/
    const STORAGE_KEY = "memory_match_high_scores";
    const MAX_SCORES = 10;

    function loadScores() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            const arr = raw ? JSON.parse(raw) : [];
            return Array.isArray(arr) ? arr : [];
        } catch {
            return [];
        }
    }

    function saveScores(scores) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
    }

    function addHighScore(entry) {
        const scores = loadScores();
        scores.push(entry);
        scores.sort((a, b) => (a.moves - b.moves) || (a.timeMs - b.timeMs));
        saveScores(scores.slice(0, MAX_SCORES));
    }






    const board = document.getElementById("board");
    if (!board) return;

    const TOTAL_PAIRS = 8;
    const fruits = ["🍎","🍌","🍇","🍊","🍓","🍉","🍍","🥝"];

    // Build symbol list (2 of each)
    const symbols = [];
    fruits.slice(0, TOTAL_PAIRS).forEach(f => symbols.push(f, f));

    // Game state
    let firstCard = null;
    let secondCard = null;
    let lockBoard = false;
    let moves = 0;
    let matches = 0;

    // Timer state (starts on first flip)
    let startTime = 0;
    let elapsedTime = 0;
    let intervalId = null;
    let timerRunning = false;

    const movesEl = document.getElementById("moves");
    const matchesEl = document.getElementById("matches");
    const totalPairsEl = document.getElementById("total-pairs");
    const displayEl = document.getElementById("stopwatch");
    const messageEl = document.getElementById("message");

    if (totalPairsEl) totalPairsEl.textContent = String(TOTAL_PAIRS);

    function getTimeMs() {
        return timerRunning ? elapsedTime + (Date.now() - startTime) : elapsedTime;
    }

    function formatTime(ms) {
        const totalSeconds = Math.floor(ms / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }

    function updateDisplay() {
        if (!displayEl) return;
        const current = timerRunning ? elapsedTime + (Date.now() - startTime) : elapsedTime;
        displayEl.textContent = formatTime(current);
    }

    function startTimer() {
        if (timerRunning) return;
        timerRunning = true;
        startTime = Date.now();
        intervalId = setInterval(updateDisplay, 200);
    }

    function stopTimer() {
        if (!timerRunning) return;
        timerRunning = false;
        clearInterval(intervalId);
        intervalId = null;
        elapsedTime += Date.now() - startTime;
        updateDisplay();
    }

    function resetTimer() {
        clearInterval(intervalId);
        intervalId = null;
        timerRunning = false;
        startTime = 0;
        elapsedTime = 0;
        updateDisplay();
    }

    function showMessage(text, bulmaType = "is-info") {
        if (!messageEl) return;

        if (!text) {
            messageEl.textContent = "";
            messageEl.className = "notification is-hidden mt-3";
            return;
        }

        messageEl.textContent = text;
        messageEl.className = `notification ${bulmaType} mt-3`;
    }

    function shuffle(array) {
        for (let i = array.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [array[i], array[j]] = [array[j], array[i]];
        }
    }

    function resetTurn() {
        firstCard = null;
        secondCard = null;
        lockBoard = false;
    }

    function checkForMatch() {
        const isMatch = firstCard.dataset.symbol === secondCard.dataset.symbol;

        if (isMatch) {
            firstCard.classList.add("is-matched");
            secondCard.classList.add("is-matched");

            matches++;
            if (matchesEl) matchesEl.textContent = String(matches);

            resetTurn();

            if (matches === TOTAL_PAIRS) {
                stopTimer();
                lockBoard = true;

                // --- SAVE HIGH SCORE ---
                const timeMs = getTimeMs();

                let player = prompt("You win! Enter your name for the high score table:") || "Anonymous";
                player = player.trim();
                if (!player) player = "Anonymous";
                if (player.length > 20) player = player.slice(0, 20);

                addHighScore({
                    player,
                    moves,
                    timeMs,
                    dateISO: new Date().toISOString()
                });

                showMessage("You win! 🎉 Score saved.", "is-success");
            }
        } else {
            lockBoard = true;
            setTimeout(() => {
                firstCard.classList.remove("is-flipped");
                secondCard.classList.remove("is-flipped");
                resetTurn();
            }, 700);
        }
    }


    function handleCardClick(cardBtn) {
        if (lockBoard) return;
        if (cardBtn.classList.contains("is-matched")) return;
        if (cardBtn.classList.contains("is-flipped")) return;

        // Start timer on first valid flip
        if (!timerRunning) startTimer();

        cardBtn.classList.add("is-flipped");

        if (!firstCard) {
            firstCard = cardBtn;
            return;
        }

        secondCard = cardBtn;

        moves++;
        if (movesEl) movesEl.textContent = String(moves);

        checkForMatch();
    }

    function generateBoard() {
        board.innerHTML = "";
        resetTurn();
        moves = 0;
        matches = 0;

        if (movesEl) movesEl.textContent = "0";
        if (matchesEl) matchesEl.textContent = "0";
        showMessage("");

        symbols.forEach(symbol => {
            const cardBtn = document.createElement("button");
            cardBtn.type = "button";
            cardBtn.className = "card-tile";
            cardBtn.dataset.symbol = symbol;

            const inner = document.createElement("span");
            inner.className = "card-inner";

            const front = document.createElement("span");
            front.className = "card-front";
            front.textContent = symbol;

            const back = document.createElement("span");
            back.className = "card-back";

            inner.appendChild(front);
            inner.appendChild(back);
            cardBtn.appendChild(inner);

            cardBtn.addEventListener("click", () => handleCardClick(cardBtn));
            board.appendChild(cardBtn);
        });
    }


    // --MAIN CODE--

    // Initial load
    shuffle(symbols);
    resetTimer();
    generateBoard();

    // Buttons
    const newGameBtn = document.getElementById("btn-new-game");
    const resetBtn = document.getElementById("btn-reset");

    if (newGameBtn) {
        newGameBtn.addEventListener("click", () => {
            shuffle(symbols);
            resetTimer();
            generateBoard();
        });
    }

    if (resetBtn) {
        resetBtn.addEventListener("click", () => {
            resetTimer();
            generateBoard(); // same order
        });
    }
});
