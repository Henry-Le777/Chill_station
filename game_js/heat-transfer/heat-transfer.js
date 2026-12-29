const MODES = [
    {
        id: "conduction",
        name: "Conduction",
        icon: "▥",
        title: "Heat moves through touch",
        description: "In a solid, neighboring particles pass energy along by vibrating. The material itself does not flow.",
        example: "A metal spoon warms up in hot soup.",
        imageLabel: "A hot source heats one end of a solid metal bar as energy travels toward its cool end."
    },
    {
        id: "convection",
        name: "Convection",
        icon: "↻",
        title: "Warm fluid rises",
        description: "In liquids and gases, warmer, less-dense fluid rises while cooler fluid sinks, creating a circulating current.",
        example: "Water circulates as it heats in a pot.",
        imageLabel: "Warm water rises and cool water sinks in a circulating current above a heat source."
    },
    {
        id: "radiation",
        name: "Radiation",
        icon: "☼",
        title: "Energy travels as waves",
        description: "Infrared waves carry energy from a warm source. Radiation can travel through empty space without touching or moving fluid.",
        example: "Sunlight warms your face across space.",
        imageLabel: "Infrared energy waves travel from a glowing source across empty space to warm an object."
    },
    {
        id: "evaporation",
        name: "Evaporation",
        icon: "↑",
        title: "Fast molecules escape",
        description: "Some fast-moving molecules at a liquid's surface escape into the air, carrying energy away and cooling the liquid left behind.",
        example: "Sweat evaporating helps cool your skin.",
        imageLabel: "Fast water molecules escape from a liquid surface, taking energy away and cooling the remaining liquid."
    }
];

function loadStyles() {
    const href = "./game_js/heat-transfer/heat-transfer.css";
    if (document.querySelector(`link[href="${href}"]`)) return;

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
}

function roundedRect(context, x, y, width, height, radius) {
    context.beginPath();
    context.roundRect(x, y, width, height, radius);
}

function setSceneFont(context) {
    const scale = context.getTransform().a;
    context.font = `700 ${Math.max(15, 12 / scale)}px Arial`;
}

function drawConduction(context, time, intensity) {
    const gradient = context.createLinearGradient(170, 0, 680, 0);
    gradient.addColorStop(0, "#ff7c54");
    gradient.addColorStop(Math.min(0.88, 0.2 + intensity * 0.58), "#ffc66b");
    gradient.addColorStop(1, "#9fc9e7");

    context.fillStyle = "#20364c";
    roundedRect(context, 190, 140, 490, 82, 18);
    context.fill();
    context.fillStyle = gradient;
    roundedRect(context, 198, 148, 474, 66, 14);
    context.fill();

    context.fillStyle = "#fff5db";
    for (let i = 0; i < 9; i += 1) {
        const x = 215 + i * 54;
        const y = 181 + Math.sin(time * 0.006 + i) * (2 + intensity * 5);
        context.beginPath();
        context.arc(x, y, 7, 0, Math.PI * 2);
        context.fill();
    }

    context.fillStyle = "#ffae58";
    roundedRect(context, 78, 166, 100, 52, 14);
    context.fill();
    context.fillStyle = "#fff3d6";
    setSceneFont(context);
    context.textAlign = "center";
    context.fillText("HEAT SOURCE", 128, 250);

    context.strokeStyle = "rgba(255, 180, 88, 0.8)";
    context.lineWidth = 4;
    context.beginPath();
    for (let i = 0; i < 5; i += 1) {
        const x = 205 + ((time * 0.07 * intensity + i * 112) % 450);
        const y = 137 + Math.sin(time * 0.004 + i) * 8;
        context.moveTo(x, y);
        context.lineTo(x + 20, y - 15);
    }
    context.stroke();

    context.fillStyle = "#536b82";
    setSceneFont(context);
    context.fillText("COOL END", 615, 250);
}

function drawConvection(context, time, intensity) {
    const vessel = context.createLinearGradient(0, 100, 0, 285);
    vessel.addColorStop(0, "#9ce7f2");
    vessel.addColorStop(1, "#438ad0");

    context.fillStyle = vessel;
    context.beginPath();
    context.moveTo(270, 78);
    context.lineTo(270, 264);
    context.quadraticCurveTo(270, 292, 300, 292);
    context.lineTo(500, 292);
    context.quadraticCurveTo(530, 292, 530, 264);
    context.lineTo(530, 78);
    context.lineTo(506, 78);
    context.lineTo(506, 258);
    context.quadraticCurveTo(506, 270, 490, 270);
    context.lineTo(310, 270);
    context.quadraticCurveTo(294, 270, 294, 258);
    context.lineTo(294, 78);
    context.closePath();
    context.fill();

    context.strokeStyle = "#90a8bb";
    context.lineWidth = 9;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(270, 79);
    context.lineTo(270, 264);
    context.quadraticCurveTo(270, 292, 300, 292);
    context.lineTo(500, 292);
    context.quadraticCurveTo(530, 292, 530, 264);
    context.lineTo(530, 79);
    context.stroke();
    context.lineCap = "butt";

    const heatGlow = context.createRadialGradient(400, 292, 2, 400, 292, 90);
    heatGlow.addColorStop(0, `rgba(255, 104, 66, ${0.25 + intensity * 0.6})`);
    heatGlow.addColorStop(1, "rgba(255, 104, 66, 0)");
    context.fillStyle = heatGlow;
    context.fillRect(290, 205, 220, 100);

    context.setLineDash([10, 12]);
    context.lineDashOffset = -time * 0.035 * intensity;
    context.strokeStyle = "#fff3a8";
    context.lineWidth = 6;
    context.beginPath();
    context.moveTo(350, 226);
    context.bezierCurveTo(305, 204, 318, 130, 370, 119);
    context.bezierCurveTo(433, 105, 474, 143, 458, 190);
    context.bezierCurveTo(448, 218, 418, 230, 400, 223);
    context.stroke();
    context.setLineDash([]);
    context.lineDashOffset = 0;

    context.fillStyle = "#fff3a8";
    for (let i = 0; i < 8; i += 1) {
        const phase = (time * 0.0004 * intensity + i / 8) % 1;
        const angle = phase * Math.PI * 2;
        context.beginPath();
        context.arc(400 + Math.cos(angle) * 68, 174 + Math.sin(angle) * 54, 4 + intensity * 2, 0, Math.PI * 2);
        context.fill();
    }

    context.fillStyle = "#526b83";
    setSceneFont(context);
    context.textAlign = "center";
    context.fillText("COOL FLUID SINKS", 400, 57);
    context.fillText("HEAT SOURCE", 400, 335);
    context.fillStyle = "#ff7854";
    roundedRect(context, 350, 300, 100, 16, 8);
    context.fill();
}

function drawRadiation(context, time, intensity) {
    context.fillStyle = "#173255";
    roundedRect(context, 60, 50, 680, 260, 24);
    context.fill();

    const sunGlow = context.createRadialGradient(180, 180, 20, 180, 180, 110);
    sunGlow.addColorStop(0, "rgba(255, 187, 94, 0.48)");
    sunGlow.addColorStop(1, "rgba(255, 187, 94, 0)");
    context.fillStyle = sunGlow;
    context.fillRect(65, 65, 245, 230);

    context.strokeStyle = "rgba(255, 205, 115, 0.82)";
    context.lineWidth = 3;
    context.setLineDash([12, 12]);
    context.lineDashOffset = -time * 0.04 * intensity;
    for (let i = -2; i <= 2; i += 1) {
        context.beginPath();
        context.moveTo(246, 180 + i * 17);
        context.lineTo(545, 180 + i * 42);
        context.stroke();
    }
    context.setLineDash([]);
    context.lineDashOffset = 0;

    context.fillStyle = "#ffbe63";
    context.beginPath();
    context.arc(178, 180, 60, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#fff0c4";
    context.beginPath();
    context.arc(178, 180, 38, 0, Math.PI * 2);
    context.fill();

    context.fillStyle = "#e9f1f5";
    roundedRect(context, 570, 123, 94, 112, 12);
    context.fill();
    context.fillStyle = "#ed8864";
    roundedRect(context, 587, 140, 60, 78, 8);
    context.fill();

    context.fillStyle = "#f4d9a4";
    setSceneFont(context);
    context.textAlign = "center";
    context.fillText("WARM SOURCE", 178, 278);
    context.fillStyle = "#dce9fa";
    context.fillText("EMPTY SPACE", 405, 278);
    context.fillText("OBJECT", 617, 278);
}

function drawEvaporation(context, time, intensity) {
    const pool = context.createLinearGradient(0, 220, 0, 315);
    pool.addColorStop(0, "#68d6e3");
    pool.addColorStop(1, "#4792d2");

    context.fillStyle = pool;
    context.beginPath();
    context.moveTo(145, 220);
    context.lineTo(655, 220);
    context.lineTo(630, 302);
    context.quadraticCurveTo(400, 330, 170, 302);
    context.closePath();
    context.fill();
    context.strokeStyle = "#58809a";
    context.lineWidth = 8;
    context.lineCap = "round";
    context.beginPath();
    context.moveTo(138, 216);
    context.lineTo(662, 216);
    context.stroke();
    context.lineCap = "butt";

    context.strokeStyle = "#9cecf1";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(168, 227);
    context.quadraticCurveTo(204, 216, 240, 227);
    context.quadraticCurveTo(276, 238, 312, 227);
    context.stroke();

    context.fillStyle = "#ffd276";
    for (let i = 0; i < 7; i += 1) {
        const x = 205 + i * 62;
        const y = 202 + Math.sin(time * 0.005 + i * 1.7) * 8;
        context.beginPath();
        context.arc(x, y, 4, 0, Math.PI * 2);
        context.fill();
    }

    for (let i = 0; i < 5; i += 1) {
        const phase = (time * (0.0002 + intensity * 0.00055) + i * 0.21) % 1;
        const x = 250 + i * 76 + Math.sin(time * 0.002 + i) * 7;
        const y = 210 - phase * (115 + intensity * 45);
        const radius = 4 + (1 - phase) * 4;
        context.fillStyle = `rgba(255, 255, 255, ${0.85 - phase * 0.35})`;
        context.beginPath();
        context.arc(x, y, radius, 0, Math.PI * 2);
        context.fill();
    }

    context.fillStyle = "#fff0c5";
    context.font = "700 15px Arial";
    context.textAlign = "center";
    context.fillText("FAST MOLECULES ESCAPE", 400, 62);
    context.fillStyle = "#426b91";
    context.fillText("THE LIQUID LEFT BEHIND COOLS", 400, 345);

    const sunGlow = context.createRadialGradient(625, 92, 6, 625, 92, 52);
    sunGlow.addColorStop(0, "#ffe7a3");
    sunGlow.addColorStop(1, "rgba(255, 196, 98, 0)");
    context.fillStyle = sunGlow;
    context.beginPath();
    context.arc(625, 92, 52, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#ffc65f";
    context.beginPath();
    context.arc(625, 92, 24, 0, Math.PI * 2);
    context.fill();
}

const DRAW_SCENES = {
    conduction: drawConduction,
    convection: drawConvection,
    radiation: drawRadiation,
    evaporation: drawEvaporation
};

export function init({ container }) {
    loadStyles();
    container.innerHTML = `
        <div class="heat-transfer-game">
            <header class="heat-intro">
                <div>
                    <span class="heat-eyebrow">INTERACTIVE PHYSICS</span>
                    <h2>How does heat move?</h2>
                    <p>Choose an experiment to explore four ways thermal energy moves.</p>
                </div>
                <span class="heat-live-badge"><span></span> HEAT LAB</span>
            </header>

            <div class="heat-mode-list" role="tablist" aria-label="Heat transfer experiments">
                ${MODES.map((mode, index) => `
                    <button
                        class="heat-mode-button${index === 0 ? " is-active" : ""}"
                        id="heat-tab-${mode.id}"
                        type="button"
                        role="tab"
                        tabindex="${index === 0 ? "0" : "-1"}"
                        aria-selected="${index === 0}"
                        aria-controls="heat-experiment"
                        data-mode="${mode.id}"
                    >
                        <span class="heat-mode-icon" aria-hidden="true">${mode.icon}</span>
                        <span>${mode.name}</span>
                    </button>
                `).join("")}
            </div>

            <section class="heat-experiment-card" id="heat-experiment" role="tabpanel" aria-labelledby="heat-tab-conduction">
                <div class="heat-experiment-heading">
                    <div>
                        <span class="heat-experiment-kicker">WATCH THE ENERGY MOVE</span>
                        <h3 class="heat-mode-title"></h3>
                    </div>
                    <span class="heat-intensity-readout">Heat input <strong>60%</strong></span>
                </div>
                <canvas class="heat-canvas" role="img"></canvas>
                <div class="heat-experiment-caption">
                    <p class="heat-mode-description"></p>
                    <p class="heat-mode-example"></p>
                </div>
            </section>

            <label class="heat-intensity-control" for="heat-intensity">
                <span><strong>Heat input</strong><span>Adjust how much energy enters the experiment</span></span>
                <input id="heat-intensity" type="range" min="10" max="100" value="60">
            </label>
        </div>
    `;

    const canvas = container.querySelector(".heat-canvas");
    const context = canvas.getContext("2d");
    const modeButtons = [...container.querySelectorAll(".heat-mode-button")];
    const tabPanel = container.querySelector("#heat-experiment");
    const modeTitle = container.querySelector(".heat-mode-title");
    const modeDescription = container.querySelector(".heat-mode-description");
    const modeExample = container.querySelector(".heat-mode-example");
    const intensityInput = container.querySelector("#heat-intensity");
    const intensityValue = container.querySelector(".heat-intensity-readout strong");

    let selectedMode = MODES[0];

    const selectMode = (mode) => {
        selectedMode = mode;
        for (const button of modeButtons) {
            const isSelected = button.dataset.mode === mode.id;
            button.classList.toggle("is-active", isSelected);
            button.tabIndex = isSelected ? 0 : -1;
            button.setAttribute("aria-selected", String(isSelected));
        }
        tabPanel.setAttribute("aria-labelledby", `heat-tab-${mode.id}`);
        modeTitle.textContent = mode.title;
        modeDescription.textContent = mode.description;
        modeExample.textContent = `Everyday example: ${mode.example}`;
        canvas.setAttribute("aria-label", mode.imageLabel);
    };

    const drawFrame = (time) => {
        const bounds = canvas.getBoundingClientRect();
        const pixelRatio = window.devicePixelRatio || 1;
        const width = Math.max(1, Math.round(bounds.width * pixelRatio));
        const height = Math.max(1, Math.round(bounds.width * 0.45 * pixelRatio));
        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
        }

        const scale = width / 800;
        context.setTransform(scale, 0, 0, scale, 0, 0);
        context.clearRect(0, 0, 800, 360);
        context.fillStyle = selectedMode.id === "radiation" ? "#102541" : "#eaf3f8";
        context.fillRect(0, 0, 800, 360);
        DRAW_SCENES[selectedMode.id](context, time, Number(intensityInput.value) / 100);
        requestAnimationFrame(drawFrame);
    };

    for (const button of modeButtons) {
        button.addEventListener("click", () => {
            const mode = MODES.find((item) => item.id === button.dataset.mode);
            if (mode) selectMode(mode);
        });
        button.addEventListener("keydown", (event) => {
            const currentIndex = modeButtons.indexOf(button);
            let nextIndex;
            if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % modeButtons.length;
            else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + modeButtons.length) % modeButtons.length;
            else if (event.key === "Home") nextIndex = 0;
            else if (event.key === "End") nextIndex = modeButtons.length - 1;
            else return;

            event.preventDefault();
            modeButtons[nextIndex].focus();
            modeButtons[nextIndex].click();
        });
    }

    intensityInput.addEventListener("input", () => {
        intensityValue.textContent = `${intensityInput.value}%`;
    });

    selectMode(selectedMode);
    requestAnimationFrame(drawFrame);
}
