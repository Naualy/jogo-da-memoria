const themes = {
    emoji: ["🍎","🎈","🎮","🐶","⭐","🎵","🚗","🧸"],
    animais: ["🐶","🐱","🐭","🐹","🐰","🦊","🐻","🐯"],
    herois: ["🦸‍♂️","🦸‍♀️","🛡️","⚡","🗡️","🔥","🌪️","💥"],
    bandeiras: ["🇧🇷","🇯🇵","🇫🇷","🇦🇷","🇺🇸","🇪🇸","🇮🇹","🇩🇪"]
};

let cards = [];
let firstCard = null;
let secondCard = null;
let lockBoard = false;

let moves = 0;
let timer = 0;
let timerInterval = null;
let score = 0;

const container = document.getElementById("gameContainer");
const restartBtn = document.getElementById("restart");
const themeSelect = document.getElementById("themeSelect");

function startTimer() {
    clearInterval(timerInterval);
    timerInterval = setInterval(() => {
        timer++;
        updateTimerDisplay();
    }, 1000);
}

function updateTimerDisplay() {
    let m = Math.floor(timer / 60).toString().padStart(2, '0');
    let s = (timer % 60).toString().padStart(2, '0');
    document.getElementById("timer").textContent = `${m}:${s}`;
}

function updateScore() {
    score = Math.max(0, 2000 - (moves * 50 + timer * 10));
    document.getElementById("score").textContent = score;
}

function shuffle(array) {
    return array.sort(() => Math.random() - 0.5);
}

function playSound(type) {
    let sound = new Audio();

    if (type === "flip") sound.src = "https://assets.mixkit.co/sfx/preview/mixkit-quick-win-video-game-notification-269.wav";
    if (type === "match") sound.src = "https://assets.mixkit.co/sfx/preview/mixkit-achievement-bell-600.wav";
    if (type === "error") sound.src = "https://assets.mixkit.co/sfx/preview/mixkit-wrong-answer-fail-notification-946.wav";

    sound.volume = 0.3;
    sound.play();
}

function createBoard() {
    container.innerHTML = "";

    const selectedTheme = themes[themeSelect.value];
    const duplicated = [...selectedTheme, ...selectedTheme];

    cards = shuffle(duplicated);

    cards.forEach(icon => {
        const card = document.createElement("div");
        card.classList.add("card");

        card.innerHTML = `
            <div class="card-inner card-front"></div>
            <div class="card-inner card-back">${icon}</div>
        `;

        card.dataset.icon = icon;
        card.addEventListener("click", revealCard);

        container.appendChild(card);
    });

    moves = 0;
    timer = 0;
    score = 0;
    timerStarted = false;


    document.getElementById("moves").textContent = moves;
    updateTimerDisplay();
    updateScore();
    
}

function revealCard() {
    if (lockBoard) return;
    if (this.classList.contains("revealed")) return;

    playSound("flip");

   this.classList.add("revealed");

// Iniciar o cronômetro somente ao virar a primeira carta do jogo
if (!timerStarted) {
    timerStarted = true;
    startTimer();
}

if (!firstCard) {
    firstCard = this;
    return;
}


    secondCard = this;
    moves++;
    document.getElementById("moves").textContent = moves;

    checkMatch();
}

function checkMatch() {
    const match = firstCard.dataset.icon === secondCard.dataset.icon;

    if (match) {
        playSound("match");
        firstCard.classList.add("matched");
        secondCard.classList.add("matched");
        resetSelection();
        updateScore();
    } else {
        playSound("error");
        lockBoard = true;

        setTimeout(() => {
            firstCard.classList.remove("revealed");
            secondCard.classList.remove("revealed");
            resetSelection();
        }, 900);
    }
}

function resetSelection() {
    [firstCard, secondCard, lockBoard] = [null, null, false];

    if (document.querySelectorAll(".matched").length === cards.length) {
        clearInterval(timerInterval);
    }
}

restartBtn.addEventListener("click", createBoard);
themeSelect.addEventListener("change", createBoard);

createBoard();

