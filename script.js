const words = [
    "JAVASCRIPT", "INTERFACE", "ANIMATION", "BEAUTIFUL",
    "DEVELOPER", "EXPERIENCE", "AESTHETIC", "GRADIENT",
    "COMPONENT", "FRAMEWORK", "INNOVATION", "TECHNOLOGY",
    "UNIVERSE", "GALACTIC", "SYMPHONY", "BRILLIANT"
];

let selectedWord = "";
let guessedLetters = [];
let wrongGuesses = 0;
const maxWrongGuesses = 6;

const wordDisplay = document.getElementById("word-display");
const keyboard = document.getElementById("keyboard");
const message = document.getElementById("message");
const restartBtn = document.getElementById("restart-btn");
const figureParts = document.querySelectorAll(".figure-part");

// Sound syntheziser for micro-interactions
const audioCtx = new (window.AudioContext || window.webkitAudioContext)();

function playTone(freq, type, duration, vol = 0.1) {
    if (audioCtx.state === 'suspended') audioCtx.resume();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + duration);
}

function initGame() {
    selectedWord = words[Math.floor(Math.random() * words.length)];
    guessedLetters = [];
    wrongGuesses = 0;

    message.textContent = "";
    message.className = "message";
    restartBtn.classList.add("hidden");

    // Hide hangman parts
    figureParts.forEach(part => {
        part.classList.remove("visible");
        part.style.stroke = "var(--primary-color)";
    });

    renderWord();
    renderKeyboard();
}

function renderWord() {
    wordDisplay.innerHTML = "";
    selectedWord.split("").forEach(letter => {
        const letterBox = document.createElement("div");
        letterBox.classList.add("letter-box");

        if (guessedLetters.includes(letter)) {
            letterBox.innerText = letter;
            letterBox.classList.add("visible");
        } else {
            letterBox.innerText = "";
        }

        wordDisplay.appendChild(letterBox);
    });
}

function renderKeyboard() {
    keyboard.innerHTML = "";
    for (let i = 65; i <= 90; i++) {
        const letter = String.fromCharCode(i);
        const button = document.createElement("button");
        button.innerText = letter;
        button.classList.add("key");

        if (guessedLetters.includes(letter)) {
            button.disabled = true;
            if (selectedWord.includes(letter)) {
                button.classList.add("correct");
            } else {
                button.classList.add("incorrect");
            }
        }

        button.addEventListener("click", () => handleGuess(letter));
        keyboard.appendChild(button);
    }
}

function handleGuess(letter) {
    if (guessedLetters.includes(letter) || wrongGuesses >= maxWrongGuesses || checkWin()) {
        return;
    }

    guessedLetters.push(letter);

    if (selectedWord.includes(letter)) {
        playTone(600, 'sine', 0.2);
        playTone(800, 'sine', 0.3); // success blip
    } else {
        wrongGuesses++;
        playTone(200, 'triangle', 0.3); // error bzz
        updateHangman();
    }

    renderWord();
    renderKeyboard();
    checkGameOver();
}

function updateHangman() {
    if (wrongGuesses <= maxWrongGuesses && wrongGuesses > 0) {
        const part = document.getElementById(`part-${wrongGuesses - 1}`);
        if (part) part.classList.add("visible");
    }
}

function checkWin() {
    return selectedWord.split("").every(letter => guessedLetters.includes(letter));
}

function checkGameOver() {
    if (checkWin()) {
        message.textContent = "Spectacular Victory! 🎉";
        message.classList.add("win");
        playTone(523.25, 'sine', 0.2);
        setTimeout(() => playTone(659.25, 'sine', 0.2), 200);
        setTimeout(() => playTone(783.99, 'sine', 0.4), 400);
        endGame();
    } else if (wrongGuesses >= maxWrongGuesses) {
        message.textContent = `Game Over! The word was ${selectedWord}`;
        message.classList.add("lose");
        playTone(300, 'sawtooth', 0.3);
        setTimeout(() => playTone(250, 'sawtooth', 0.5), 300);

        // Color hangman red
        figureParts.forEach(part => {
            part.style.stroke = "var(--error-color)";
        });

        // Reveal Word
        selectedWord.split("").forEach((letter, index) => {
            if (!guessedLetters.includes(letter)) {
                const boxes = wordDisplay.querySelectorAll('.letter-box');
                boxes[index].innerText = letter;
                boxes[index].style.color = "var(--error-color)";
                boxes[index].classList.add("visible");
            }
        });

        endGame();
    }
}

function endGame() {
    const keys = document.querySelectorAll(".key");
    keys.forEach(key => key.disabled = true);
    restartBtn.classList.remove("hidden");
}

// Global Event Listeners
document.addEventListener("keydown", (e) => {
    const key = e.key.toUpperCase();
    if (/^[A-Z]$/.test(key)) {
        handleGuess(key);
    }
});

restartBtn.addEventListener("click", () => {
    playTone(400, 'sine', 0.2);
    initGame();
});

// Start game
initGame();
