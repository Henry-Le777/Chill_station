let animationFrame = 0;
let resizeObserver = null;
let audioContext = null;
let oscillator = null;
let gainNode = null;

function loadStyles() {
    const href = "./game_js/sound-wave/sound-wave.css";
    if (document.querySelector(`link[href="${href}"]`)) return;

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
}

function stopTone() {
    if (!oscillator) return;

    oscillator.stop();
    oscillator.disconnect();
    gainNode.disconnect();
    oscillator = null;
    gainNode = null;
}

export function init({ container }) {
    loadStyles();
    container.innerHTML = `
        <div class="sound-wave-game">
            <section class="wave-intro">
                <div>
                    <span class="wave-eyebrow">INTERACTIVE PHYSICS</span>
                    <h2>Shape the sound</h2>
                    <p>Change the wave and see how it affects the sound you hear.</p>
                </div>
                <div class="wave-live-badge"><span></span> LIVE WAVE</div>
            </section>

            <section class="wave-display-card" aria-label="Animated sound wave">
                <div class="wave-chart-heading">
                    <span>WAVEFORM</span>
                    <span id="wave-readout">440 Hz · 50% amplitude</span>
                </div>
                <canvas class="wave-canvas" role="img" aria-label="Animated sound wave"></canvas>
                <div class="wave-axis-labels"><span>LOW PRESSURE</span><span>TIME →</span><span>HIGH PRESSURE</span></div>
            </section>

            <section class="wave-controls" aria-label="Sound wave controls">
                <label class="wave-control" for="wave-amplitude">
                    <span class="wave-control-heading">
                        <span><span class="wave-control-icon amplitude-icon" aria-hidden="true">↕</span> Amplitude</span>
                        <output id="amplitude-value" for="wave-amplitude">50%</output>
                    </span>
                    <input id="wave-amplitude" type="range" min="0" max="100" value="50">
                    <span class="wave-control-hint">Controls the wave's height and sound volume</span>
                </label>
                <label class="wave-control" for="wave-frequency">
                    <span class="wave-control-heading">
                        <span><span class="wave-control-icon frequency-icon" aria-hidden="true">↔</span> Frequency</span>
                        <output id="frequency-value" for="wave-frequency">440 Hz</output>
                    </span>
                    <input id="wave-frequency" type="range" min="100" max="1000" value="440" step="10">
                    <span class="wave-control-hint">Controls how close the waves are and the pitch</span>
                </label>
            </section>

            <footer class="wave-footer">
                <p><strong>Amplitude</strong> = loudness <span aria-hidden="true">·</span> <strong>Frequency</strong> = pitch</p>
                <button class="wave-audio-button" type="button" aria-pressed="false">
                    <span aria-hidden="true">▶</span> Play sound
                </button>
            </footer>
            <p class="wave-audio-status" aria-live="polite"></p>
        </div>
    `;

    const canvas = container.querySelector(".wave-canvas");
    const context = canvas.getContext("2d");
    const amplitudeInput = container.querySelector("#wave-amplitude");
    const frequencyInput = container.querySelector("#wave-frequency");
    const amplitudeValue = container.querySelector("#amplitude-value");
    const frequencyValue = container.querySelector("#frequency-value");
    const readout = container.querySelector("#wave-readout");
    const audioButton = container.querySelector(".wave-audio-button");
    const audioStatus = container.querySelector(".wave-audio-status");

    const updateControls = () => {
        const amplitude = Number(amplitudeInput.value);
        const frequency = Number(frequencyInput.value);
        amplitudeValue.value = `${amplitude}%`;
        frequencyValue.value = `${frequency} Hz`;
        readout.textContent = `${frequency} Hz · ${amplitude}% amplitude`;
        canvas.setAttribute(
            "aria-label",
            `Sound wave at ${frequency} hertz with ${amplitude} percent amplitude`
        );
        if (gainNode) gainNode.gain.setTargetAtTime(amplitude / 400, audioContext.currentTime, 0.03);
        if (oscillator) oscillator.frequency.setTargetAtTime(frequency, audioContext.currentTime, 0.03);
    };

    const drawWave = (time) => {
        const bounds = canvas.getBoundingClientRect();
        const pixelRatio = window.devicePixelRatio || 1;
        const width = Math.max(1, Math.round(bounds.width * pixelRatio));
        const height = Math.max(1, Math.round(bounds.height * pixelRatio));
        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
        }

        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        const chartWidth = bounds.width;
        const chartHeight = bounds.height;
        const centerY = chartHeight / 2;
        const amplitude = Number(amplitudeInput.value) / 100 * chartHeight * 0.42;
        const cycles = 1 + (Number(frequencyInput.value) - 100) / 900 * 7;
        const phase = time * 0.0012;

        context.clearRect(0, 0, chartWidth, chartHeight);
        context.strokeStyle = "rgba(191, 211, 240, 0.14)";
        context.lineWidth = 1;
        context.setLineDash([4, 7]);
        context.beginPath();
        context.moveTo(0, centerY);
        context.lineTo(chartWidth, centerY);
        context.stroke();
        context.setLineDash([]);

        const gradient = context.createLinearGradient(0, 0, chartWidth, 0);
        gradient.addColorStop(0, "#36d9f2");
        gradient.addColorStop(1, "#9a8cff");
        context.strokeStyle = gradient;
        context.lineWidth = 4;
        context.lineJoin = "round";
        context.shadowColor = "rgba(54, 217, 242, 0.48)";
        context.shadowBlur = 14;
        context.beginPath();
        for (let x = 0; x <= chartWidth; x += 2) {
            const y = centerY - Math.sin((x / chartWidth * cycles * Math.PI * 2) - phase) * amplitude;
            if (x === 0) context.moveTo(x, y);
            else context.lineTo(x, y);
        }
        context.stroke();
        context.shadowBlur = 0;
        animationFrame = window.requestAnimationFrame(drawWave);
    };

    amplitudeInput.addEventListener("input", updateControls);
    frequencyInput.addEventListener("input", updateControls);
    audioButton.addEventListener("click", async () => {
        if (oscillator) {
            stopTone();
            audioButton.setAttribute("aria-pressed", "false");
            audioButton.innerHTML = '<span aria-hidden="true">▶</span> Play sound';
            audioStatus.textContent = "Sound stopped.";
            return;
        }

        const AudioContextClass = window.AudioContext;
        if (!AudioContextClass) {
            audioStatus.textContent = "Audio playback is not supported in this browser.";
            return;
        }

        audioContext = audioContext || new AudioContextClass();
        await audioContext.resume();
        oscillator = audioContext.createOscillator();
        gainNode = audioContext.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = Number(frequencyInput.value);
        gainNode.gain.value = Number(amplitudeInput.value) / 400;
        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);
        oscillator.start();
        audioButton.setAttribute("aria-pressed", "true");
        audioButton.innerHTML = '<span aria-hidden="true">■</span> Stop sound';
        audioStatus.textContent = `Playing a ${frequencyInput.value} hertz tone.`;
    });

    updateControls();
    resizeObserver = new ResizeObserver(() => {
        canvas.width = 0;
    });
    resizeObserver.observe(canvas);
    animationFrame = window.requestAnimationFrame(drawWave);
}
