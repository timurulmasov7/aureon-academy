document.addEventListener('DOMContentLoaded', () => {
    const menuBtn = document.querySelector('.mobile-menu-btn');
    const navLinks = document.querySelector('.nav-links');

    if (menuBtn && navLinks) {
        menuBtn.addEventListener('click', () => {
            const isOpen = navLinks.classList.toggle('open');
            menuBtn.setAttribute('aria-expanded', String(isOpen));
        });
    }

    const ball = document.getElementById('ball');
    const court = document.querySelector('.court');
    const scoreEl = document.getElementById('score');
    const streakEl = document.getElementById('streak');
    const timerEl = document.getElementById('timer');
    const startBtn = document.getElementById('start-btn');
    const instruction = document.getElementById('instruction');

    if (!ball || !court || !startBtn) return;

    let score = 0;
    let streak = 0;
    let timeLeft = 30;
    let gameInterval = null;
    let isPlaying = false;
    let isDragging = false;
    let startX = 0, startY = 0;
    let currentX = 0, currentY = 0;

    startBtn.addEventListener('click', startGame);

    function startGame() {
        score = 0;
        streak = 0;
        timeLeft = 30;
        if (scoreEl) scoreEl.textContent = score;
        if (streakEl) streakEl.textContent = streak;
        if (timerEl) timerEl.textContent = timeLeft;
        startBtn.style.display = 'none';
        if (instruction) instruction.textContent = 'Drag the ball and release to shoot!';
        isPlaying = true;
        resetBall();

        clearInterval(gameInterval);
        gameInterval = setInterval(() => {
            timeLeft--;
            if (timerEl) timerEl.textContent = timeLeft;
            if (timeLeft <= 0) {
                endGame();
            }
        }, 1000);
    }

    function endGame() {
        isPlaying = false;
        clearInterval(gameInterval);
        startBtn.style.display = 'inline-block';
        startBtn.textContent = 'Play Again';
        if (instruction) instruction.textContent = `Game Over! Final Score: ${score}`;
    }

    function resetBall() {
        ball.style.transition = 'none';
        ball.style.transform = 'translate(-50%, 0px)';
        currentX = 0;
        currentY = 0;
    }

    court.addEventListener('pointerdown', (e) => {
        if (!isPlaying) return;
        isDragging = true;
        startX = e.clientX;
        startY = e.clientY;
        ball.style.transition = 'none';
    });

    court.addEventListener('pointermove', (e) => {
        if (!isDragging || !isPlaying) return;
        currentX = e.clientX - startX;
        currentY = e.clientY - startY;

        if (currentY > 0) currentY = 0;

        ball.style.transform = `translate(calc(-50% + ${currentX}px), ${currentY}px) scale(${1 + Math.abs(currentY) / 300})`;
    });

    court.addEventListener('pointerup', () => {
        if (!isDragging || !isPlaying) return;
        isDragging = false;

        const powerX = -currentX * 1.5;
        const powerY = currentY * 2.2;

        if (powerY < -50) {
            shootBall(powerX, powerY);
        } else {
            resetBall();
        }
    });

    function shootBall(vx, vy) {
        isPlaying = false;
        ball.style.transition = 'transform 0.6s cubic-bezier(0.1, 0.8, 0.3, 1)';
        ball.style.transform = `translate(calc(-50% + ${vx}px), ${vy}px) scale(0.6)`;

        setTimeout(() => {
            const ballRect = ball.getBoundingClientRect();
            const courtRect = court.getBoundingClientRect();
            const hoopX = courtRect.width / 2;
            const ballRelativeX = (ballRect.left + ballRect.width / 2) - courtRect.left;

            const scored = Math.abs(ballRelativeX - hoopX) < 35 && vy < -180;

            if (scored) {
                score += 2;
                streak++;
                if (instruction) instruction.textContent = 'Swish! 🏀 Great Shot!';
            } else {
                streak = 0;
                if (instruction) instruction.textContent = 'Missed! Try again.';
            }

            if (scoreEl) scoreEl.textContent = score;
            if (streakEl) streakEl.textContent = streak;

            setTimeout(() => {
                if (timeLeft > 0) {
                    isPlaying = true;
                    resetBall();
                    if (instruction) instruction.textContent = 'Drag the ball and release to shoot!';
                }
            }, 600);
        }, 500);
    }
});