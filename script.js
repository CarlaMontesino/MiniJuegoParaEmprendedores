const symbols = ['🧁', '🍰', '☕', '🍩', '🍪', '🎂'];

const startGameBtn = document.getElementById('startGameBtn');
const memoryGrid = document.getElementById('memoryGrid');
const timeCounter = document.getElementById('timeCounter');
const attemptCounter = document.getElementById('attemptCounter');
const resultModal = document.getElementById('resultModal');
const modalOverlay = document.getElementById('modalOverlay');
const closeModalBtn = document.getElementById('closeModalBtn');
const playAgainBtn = document.getElementById('playAgainBtn');
const finalTime = document.getElementById('finalTime');
const finalAttempts = document.getElementById('finalAttempts');
const performanceMessage = document.getElementById('performanceMessage');
const bestResult = document.getElementById('bestResult');
const leadForm = document.getElementById('leadForm');
const formFeedback = document.getElementById('formFeedback');

let flippedCards = [];
let lockBoard = false;
let attempts = 0;
let matchCount = 0;
let timerInterval = null;
let secondsElapsed = 0;
let gameStarted = false;

function shuffle(array) {
    const arr = [...array];
    for (let i = arr.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
}

function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60)
        .toString()
        .padStart(2, '0');
    const seconds = (totalSeconds % 60).toString().padStart(2, '0');
    return `${minutes}:${seconds}`;
}

function createCard(symbol) {
    const card = document.createElement('button');
    card.className = 'card';
    card.type = 'button';
    card.dataset.symbol = symbol;
    card.setAttribute('aria-label', 'Carta de memoria');

    card.innerHTML = `
        <div class="card__inner">
            <div class="card__face card__face--front" aria-hidden="true"></div>
            <div class="card__face card__face--back">${symbol}</div>
        </div>
    `;

    card.addEventListener('click', handleCardClick);
    return card;
}

function buildBoard() {
    const cardsData = shuffle([...symbols, ...symbols]);
    memoryGrid.innerHTML = '';
    cardsData.forEach((symbol) => {
        const card = createCard(symbol);
        memoryGrid.appendChild(card);
    });
}

function startTimer() {
    stopTimer();
    secondsElapsed = 0;
    timeCounter.textContent = formatTime(secondsElapsed);
    timerInterval = setInterval(() => {
        secondsElapsed += 1;
        timeCounter.textContent = formatTime(secondsElapsed);
    }, 1000);
}

function stopTimer() {
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function newGame() {
    flippedCards = [];
    lockBoard = false;
    attempts = 0;
    matchCount = 0;
    gameStarted = true;
    secondsElapsed = 0;

    attemptCounter.textContent = attempts.toString();
    timeCounter.textContent = formatTime(secondsElapsed);

    buildBoard();
    memoryGrid.classList.remove('is-inactive');
    startTimer();
    startGameBtn.textContent = 'Reiniciar partida';
}

function updateBestResult(currentTime, currentAttempts) {
    const bestData = JSON.parse(localStorage.getItem('gioBestResult') || 'null');
    let newBest = false;

    if (!bestData) {
        newBest = true;
    } else if (currentTime < bestData.time) {
        newBest = true;
    } else if (currentTime === bestData.time && currentAttempts < bestData.attempts) {
        newBest = true;
    }

    if (newBest) {
        const dataToStore = { time: currentTime, attempts: currentAttempts };
        localStorage.setItem('gioBestResult', JSON.stringify(dataToStore));
        return dataToStore;
    }

    return bestData;
}

function showBestResult() {
    const bestData = JSON.parse(localStorage.getItem('gioBestResult') || 'null');
    if (bestData) {
        bestResult.textContent = `Tu mejor partida: ${formatTime(bestData.time)} y ${bestData.attempts} intentos.`;
    } else {
        bestResult.textContent = 'Tu mejor partida está por comenzar ✨';
    }
}

function evaluatePerformance(timeSeconds, attemptCount) {
    if (timeSeconds <= 45 && attemptCount <= 12) {
        return '¡Memoria repostera de otro nivel! 🤩';
    }
    if (timeSeconds <= 75 && attemptCount <= 18) {
        return '¡Muy bien! Tu memoria es tan dulce como nuestros cupcakes 👏';
    }
    return '¡Bien ahí! La próxima te esperamos con más práctica y más dulzura 💪';
}

function openModal() {
    resultModal.classList.add('is-visible');
    resultModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
}

function closeModal() {
    resultModal.classList.remove('is-visible');
    resultModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
}

function finishGame() {
    stopTimer();
    gameStarted = false;
    memoryGrid.classList.add('is-inactive');

    const currentTime = secondsElapsed;
    const currentAttempts = attempts;

    finalTime.textContent = formatTime(currentTime);
    finalAttempts.textContent = currentAttempts.toString();
    performanceMessage.textContent = evaluatePerformance(currentTime, currentAttempts);

    const bestData = updateBestResult(currentTime, currentAttempts);
    if (bestData) {
        bestResult.textContent = `Tu mejor partida: ${formatTime(bestData.time)} y ${bestData.attempts} intentos.`;
    }

    formFeedback.textContent = '';
    leadForm.reset();
    leadForm.classList.remove('is-success');
    leadForm.querySelectorAll('input').forEach((input) => {
        input.disabled = false;
    });

    openModal();
}

function handleCardClick(event) {
    if (!gameStarted || lockBoard) {
        return;
    }

    const card = event.currentTarget;
    if (card.classList.contains('is-flipped') || card.classList.contains('is-matched')) {
        return;
    }

    card.classList.add('is-flipped');
    flippedCards.push(card);

    if (flippedCards.length === 2) {
        lockBoard = true;
        attempts += 1;
        attemptCounter.textContent = attempts.toString();

        const [firstCard, secondCard] = flippedCards;
        const isMatch = firstCard.dataset.symbol === secondCard.dataset.symbol;

        if (isMatch) {
            firstCard.classList.add('is-matched');
            secondCard.classList.add('is-matched');
            flippedCards = [];
            lockBoard = false;
            matchCount += 1;

            if (matchCount === symbols.length) {
                setTimeout(finishGame, 600);
            }
        } else {
            setTimeout(() => {
                firstCard.classList.remove('is-flipped');
                secondCard.classList.remove('is-flipped');
                flippedCards = [];
                lockBoard = false;
            }, 900);
        }
    }
}

function validateEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

function handleFormSubmit(event) {
    event.preventDefault();
    const nameValue = leadForm.nombre.value.trim();
    const emailValue = leadForm.email.value.trim();

    if (!nameValue || nameValue.length < 2) {
        formFeedback.textContent = 'Porfa, contanos tu nombre.';
        return;
    }

    if (!validateEmail(emailValue)) {
        formFeedback.textContent = 'Necesitamos un email válido para contactarte.';
        return;
    }

    formFeedback.textContent = '¡Gracias! Ya estás participando. Te vamos a contactar por email.';
    leadForm.classList.add('is-success');
    leadForm.querySelectorAll('input').forEach((input) => {
        input.disabled = true;
    });

    // Ejemplo de integración futura
    // fetch('https://api.ejemplo.com/lead', {
    //     method: 'POST',
    //     body: JSON.stringify({ nombre: nameValue, email: emailValue }),
    //     headers: { 'Content-Type': 'application/json' },
    // });
}

startGameBtn.addEventListener('click', () => {
    newGame();
});

playAgainBtn.addEventListener('click', () => {
    closeModal();
    newGame();
});

closeModalBtn.addEventListener('click', () => {
    closeModal();
});

modalOverlay.addEventListener('click', () => {
    closeModal();
});

leadForm.addEventListener('submit', handleFormSubmit);

document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && resultModal.classList.contains('is-visible')) {
        closeModal();
    }
});

buildBoard();
memoryGrid.classList.add('is-inactive');
showBestResult();
