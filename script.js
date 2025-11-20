document.addEventListener('DOMContentLoaded', () => {
    const setupScreen = document.getElementById('setup-screen');
    const raceScreen = document.getElementById('race-screen');
    const resultsScreen = document.getElementById('results-screen');
    const namesInput = document.getElementById('names-input');
    const durationInput = document.getElementById('duration-input');
    const startBtn = document.getElementById('start-btn');
    const restartBtn = document.getElementById('restart-btn');
    const winnerNameDisplay = document.getElementById('winner-name-display');
    const fireworksCanvas = document.getElementById('fireworks-canvas');
    const ctx = fireworksCanvas.getContext('2d');

    let ducks = [];
    let raceDuration = 10;
    let startTime = null;
    let winnerIndex = -1;
    let trackWidth = 0;
    const duckWidth = 60;
    const finishLinePadding = 100; // Increased padding for visual clarity
    let particles = [];
    let animationFrameId;

    // Audio Context
    let audioCtx;

    function initAudio() {
        if (!audioCtx) {
            audioCtx = new (window.AudioContext || window.webkitAudioContext)();
        }
        if (audioCtx.state === 'suspended') {
            audioCtx.resume();
        }
    }

    // Sound Generators
    function playTone(freq, type, duration, volume = 0.1) {
        if (!audioCtx) return;
        const osc = audioCtx.createOscillator();
        const gain = audioCtx.createGain();
        osc.type = type;
        osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
        gain.gain.setValueAtTime(volume, audioCtx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + duration);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start();
        osc.stop(audioCtx.currentTime + duration);
    }

    function playQuack() {
        if (!audioCtx) return;
        const t = audioCtx.currentTime;

        // Source: Sawtooth for harmonics
        const osc = audioCtx.createOscillator();
        osc.type = 'sawtooth';
        // Randomize pitch slightly for variety
        const startFreq = 400 + Math.random() * 100;
        osc.frequency.setValueAtTime(startFreq, t);
        osc.frequency.exponentialRampToValueAtTime(startFreq * 0.6, t + 0.15); // Pitch drop

        // Filter: Formant-like sweep
        const filter = audioCtx.createBiquadFilter();
        filter.type = 'bandpass';
        filter.Q.value = 1;
        filter.frequency.setValueAtTime(1200, t);
        filter.frequency.exponentialRampToValueAtTime(600, t + 0.15);

        // Gain: Envelope
        const gain = audioCtx.createGain();
        gain.gain.setValueAtTime(0, t);
        gain.gain.linearRampToValueAtTime(0.15, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.2);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(audioCtx.destination);

        osc.start(t);
        osc.stop(t + 0.25);
    }

    function playStartSound() {
        initAudio();
        playTone(440, 'sine', 0.1);
        setTimeout(() => playTone(440, 'sine', 0.1), 500);
        setTimeout(() => playTone(880, 'square', 0.3), 1000);
    }

    function playWinSound() {
        if (!audioCtx) return;
        // Fanfare-ish
        const now = audioCtx.currentTime;
        [523.25, 659.25, 783.99, 1046.50].forEach((freq, i) => {
            setTimeout(() => playTone(freq, 'triangle', 0.3, 0.2), i * 100);
        });
    }

    // NEW FEATURE: Shuffle, Sort, History
    const shuffleBtn = document.getElementById('shuffle-btn');
    const sortBtn = document.getElementById('sort-btn');
    const clearHistoryBtn = document.getElementById('clear-history-btn');
    const historyList = document.getElementById('history-list');

    let originalNames = '';
    let sortState = 0; // 0: original, 1: A-Z, 2: Z-A
    let winnerHistory = [];

    // Load history from localStorage
    function loadHistory() {
        const saved = localStorage.getItem('duckRaceHistory');
        if (saved) {
            try {
                winnerHistory = JSON.parse(saved);
                renderHistory();
            } catch (e) {
                winnerHistory = [];
            }
        }
    }

    // Save history to localStorage
    function saveHistory() {
        localStorage.setItem('duckRaceHistory', JSON.stringify(winnerHistory));
    }

    // Render history display
    function renderHistory() {
        if (winnerHistory.length === 0) {
            historyList.innerHTML = '<p class="no-history">Chưa có lịch sử</p>';
        } else {
            historyList.innerHTML = winnerHistory.map(entry => `
                <div class="history-item">
                    <div class="history-item-name">🏆 ${entry.name}</div>
                    <div class="history-item-time">${entry.time}</div>
                </div>
            `).join('');
        }
    }

    // Add to history
    function addToHistory(winnerName) {
        const now = new Date();
        const timeStr = now.toLocaleString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit'
        });

        winnerHistory.unshift({  // Add to beginning
            name: winnerName,
            time: timeStr,
            timestamp: now.getTime()
        });

        // Keep only last 50 entries
        if (winnerHistory.length > 50) {
            winnerHistory = winnerHistory.slice(0, 50);
        }

        saveHistory();
        renderHistory();
    }

    // Clear history
    function clearHistory() {
        if (confirm('Bạn có chắc muốn xóa toàn bộ lịch sử?')) {
            winnerHistory = [];
            saveHistory();
            renderHistory();
        }
    }

    // Shuffle list
    function shuffleList() {
        const text = namesInput.value.trim();
        if (!text) return;

        const names = text.split('\n').map(n => n.trim()).filter(n => n.length > 0);
        if (names.length < 2) return;

        // Fisher-Yates shuffle
        for (let i = names.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [names[i], names[j]] = [names[j], names[i]];
        }

        namesInput.value = names.join('\n');
    }

    // Sort list
    function sortList() {
        const text = namesInput.value.trim();
        if (!text) return;

        const names = text.split('\n').map(n => n.trim()).filter(n => n.length > 0);
        if (names.length < 2) return;

        sortState = (sortState + 1) % 3;

        let result;
        if (sortState === 0) {
            // Restore original
            if (originalNames) {
                namesInput.value = originalNames;
            }
            sortBtn.textContent = '🔤 A-Z';
        } else if (sortState === 1) {
            // Sort A-Z
            result = [...names].sort((a, b) => a.localeCompare(b, 'vi'));
            namesInput.value = result.join('\n');
            sortBtn.textContent = '🔤 Z-A';
        } else {
            // Sort Z-A
            result = [...names].sort((a, b) => b.localeCompare(a, 'vi'));
            namesInput.value = result.join('\n');
            sortBtn.textContent = '🔤 Gốc';
        }
    }

    // Event listeners for new buttons
    shuffleBtn.addEventListener('click', shuffleList);
    sortBtn.addEventListener('click', sortList);
    clearHistoryBtn.addEventListener('click', clearHistory);

    // Load history on page load
    loadHistory();

    startBtn.addEventListener('click', startRace);
    restartBtn.addEventListener('click', resetGame);

    let finishLineX = 0;

    function startRace() {
        // Store original names before race starts
        if (!originalNames) {
            originalNames = namesInput.value.trim();
        }

        initAudio();
        playStartSound();

        const namesText = namesInput.value.trim();
        if (!namesText) {
            alert("Please enter at least one name!");
            return;
        }

        const names = namesText.split('\n').map(n => n.trim()).filter(n => n.length > 0);
        if (names.length === 0) {
            alert("Please enter valid names!");
            return;
        }

        raceDuration = parseInt(durationInput.value);

        setupScreen.style.display = 'none';
        raceScreen.style.display = 'flex';
        resultsScreen.style.display = 'none';

        // Reset Race Screen (keep canvas and finish line)
        const lanes = raceScreen.querySelectorAll('.lane');
        lanes.forEach(l => l.remove());

        trackWidth = raceScreen.clientWidth;

        // Dynamic Finish Line Position
        // If race is short (< 15s), move finish line closer to avoid "super speed" look
        let currentFinishPadding = finishLinePadding;
        if (raceDuration < 15) {
            currentFinishPadding = trackWidth * 0.2; // 20% of screen width
        }

        // Update visual finish line
        const finishLineEl = document.querySelector('.finish-line');
        if (finishLineEl) {
            // Default CSS right is 50px when padding is 100px. 
            // So we set right to currentFinishPadding - 50.
            // Ensure it doesn't go negative.
            const rightPos = Math.max(0, currentFinishPadding - 50);
            finishLineEl.style.right = `${rightPos}px`;
        }

        finishLineX = trackWidth - currentFinishPadding - duckWidth;

        winnerIndex = Math.floor(Math.random() * names.length);

        ducks = names.map((name, index) => {
            const lane = document.createElement('div');
            lane.className = 'lane';

            const duckWrapper = document.createElement('div');
            duckWrapper.className = 'duck-wrapper';

            const img = document.createElement('img');
            img.src = 'duck.svg';
            img.className = 'duck-img';
            // Random Color
            const hue = Math.floor(Math.random() * 360);
            img.style.filter = `hue-rotate(${hue}deg)`;

            const nameTag = document.createElement('div');
            nameTag.className = 'duck-name';
            nameTag.textContent = name;

            const numberTag = document.createElement('div');
            numberTag.className = 'duck-number';
            numberTag.textContent = index + 1;

            duckWrapper.appendChild(img);
            duckWrapper.appendChild(nameTag);
            duckWrapper.appendChild(numberTag);
            lane.appendChild(duckWrapper);
            raceScreen.appendChild(lane);

            return {
                element: duckWrapper,
                name: name,
                x: 0,
                isWinner: index === winnerIndex,
                finished: false,
                finishTime: 0
            };
        });


        startTime = performance.now();
        particles = [];
        resizeCanvas();
        animationFrameId = requestAnimationFrame(gameLoop);
    }

    function gameLoop(timestamp) {
        if (!startTime) startTime = timestamp;
        const elapsed = (timestamp - startTime) / 1000;
        const progress = Math.min(elapsed / raceDuration, 1.0);

        let allFinished = true;

        // Random quacks
        if (Math.random() < 0.01) playQuack();

        ducks.forEach((duck, duckIndex) => {
            if (duck.finished) {
                // Winner keeps swimming a bit
                if (duck.isWinner) {
                    duck.x += 2;
                } else {
                    // Losers drift a bit
                    if (duck.x < trackWidth) duck.x += 0.5;
                }
                duck.element.style.transform = `translateX(${duck.x}px)`;
                return;
            }
            allFinished = false;

            // Dynamic Racing Logic with Overtaking!
            let moveStep = 0;
            // Base target position (where duck "should" be at this time)
            const baseTarget = progress * finishLineX;

            if (progress < 1.0) {

                // Create wave-based speed variations for each duck
                // REDUCED SPEED: Slower frequencies for more natural overtaking
                const waveFrequency = 1.0 + (duckIndex * 0.2);
                const wave = Math.sin(elapsed * waveFrequency);

                // Surge amplitude - how much the duck can pull ahead/fall behind
                let surgeAmplitude;

                if (progress < 0.85) {
                    // During the race (0-85%), allow position changes but less chaotic
                    // REDUCED SPEED: Reduced amplitude from 0.1 to 0.06
                    surgeAmplitude = trackWidth * 0.06;

                    // Random "burst" moments
                    if (Math.random() < 0.003) { // Reduced chance from 0.005
                        duck.burstUntil = timestamp + 800; // Longer, smoother burst
                    }
                } else {
                    // Final stretch (85-100%), tighten up
                    surgeAmplitude = trackWidth * 0.03; // Reduced from 0.05
                }

                // Apply wave variation
                let targetX = baseTarget + (wave * surgeAmplitude);

                // Burst speed bonus
                if (duck.burstUntil && timestamp < duck.burstUntil) {
                    targetX += trackWidth * 0.03;
                }

                // Final stretch logic - ensure winner wins
                if (progress > 0.90) {
                    if (duck.isWinner) {
                        // Winner pulls ahead
                        const finalBoost = (progress - 0.90) / 0.1;
                        targetX = baseTarget + (trackWidth * 0.05 * finalBoost);
                    } else {
                        // Others fall back slightly
                        const finalDrop = (progress - 0.90) / 0.1;
                        targetX = baseTarget - (trackWidth * 0.02 * finalDrop);
                    }
                }

                // Smooth movement toward target
                moveStep = (targetX - duck.x) * 0.1;

                // Ensure a minimum forward speed so they don't stall completely
                const minSpeed = (trackWidth / raceDuration) * 0.002;
                moveStep += minSpeed;

            } else {
                // Sprint to finish!
                moveStep = 2 + Math.random();
                if (duck.isWinner) moveStep += 1.5;
            }

            // Prevent moving backwards (ensure forward progress)
            if (moveStep < 0) moveStep = 0;

            // Apply movement
            let nextX = duck.x + moveStep;

            // CRITICAL: Prevent non-winners from crossing finish line before winner
            // Check if anyone has finished yet
            const winnerHasFinished = ducks.some(d => d.isWinner && d.finished);

            if (!duck.isWinner && !winnerHasFinished) {
                // If winner hasn't finished, cap others just before the line
                if (nextX >= finishLineX - 5) {
                    nextX = finishLineX - 5;
                }
            }

            duck.x = nextX;

            // Prevent moving backwards too much relative to base (rubber band floor)
            if (duck.x < baseTarget * 0.6) duck.x = baseTarget * 0.6;

            // Check Finish
            if (duck.x >= finishLineX) {
                duck.finished = true;
                duck.finishTime = timestamp;

                if (duck.isWinner) {
                    playWinSound();
                    startFireworks();
                    setTimeout(() => showResults(duck), 1000);
                }
            }

            duck.element.style.transform = `translateX(${duck.x}px)`;
        });

        updateFireworks();

        if (!allFinished || particles.length > 0) {
            animationFrameId = requestAnimationFrame(gameLoop);
        }
    }

    function showResults(winnerDuck) {
        winnerNameDisplay.textContent = winnerDuck.name;
        resultsScreen.style.display = 'flex';

        // Add to history
        addToHistory(winnerDuck.name);
    }

    function resetGame() {
        cancelAnimationFrame(animationFrameId);
        resultsScreen.style.display = 'none';
        setupScreen.style.display = 'flex';
        raceScreen.style.display = 'none';
        particles = [];
        ctx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);
    }

    // Fireworks System
    function resizeCanvas() {
        fireworksCanvas.width = window.innerWidth;
        fireworksCanvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);

    function startFireworks() {
        // Launch a few fireworks
        for (let i = 0; i < 5; i++) {
            setTimeout(() => createFirework(), i * 300);
        }
    }

    function createFirework() {
        const x = Math.random() * fireworksCanvas.width;
        const y = Math.random() * (fireworksCanvas.height / 2);
        const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff', '#00ffff'];
        const color = colors[Math.floor(Math.random() * colors.length)];

        for (let i = 0; i < 30; i++) {
            const angle = (Math.PI * 2 * i) / 30;
            const speed = Math.random() * 3 + 2;
            particles.push({
                x: x,
                y: y,
                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,
                alpha: 1,
                color: color
            });
        }
    }

    function updateFireworks() {
        ctx.clearRect(0, 0, fireworksCanvas.width, fireworksCanvas.height);

        for (let i = particles.length - 1; i >= 0; i--) {
            const p = particles[i];
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.05; // Gravity
            p.alpha -= 0.01;

            ctx.globalAlpha = p.alpha;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
            ctx.fill();

            if (p.alpha <= 0) {
                particles.splice(i, 1);
            }
        }
        ctx.globalAlpha = 1;
    }
});
