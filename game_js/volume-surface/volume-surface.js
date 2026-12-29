const SHAPES = [
    { id: "cube", name: "Cube", icon: "▣", description: "Six equal square faces" },
    { id: "prism", name: "Rectangular prism", icon: "▰", description: "Three independent dimensions" },
    { id: "sphere", name: "Sphere", icon: "●", description: "A perfectly round solid" },
    { id: "cylinder", name: "Cylinder", icon: "◉", description: "Two circles and one curved side" }
];

const DIMENSIONS = {
    cube: [{ key: "side", label: "Side length", symbol: "s" }],
    prism: [
        { key: "length", label: "Length", symbol: "l" },
        { key: "width", label: "Width", symbol: "w" },
        { key: "height", label: "Height", symbol: "h" }
    ],
    sphere: [{ key: "radius", label: "Radius", symbol: "r" }],
    cylinder: [
        { key: "radius", label: "Radius", symbol: "r" },
        { key: "height", label: "Height", symbol: "h" }
    ]
};

const INITIAL_VALUES = {
    cube: { side: 4 },
    prism: { length: 5, width: 3, height: 4 },
    sphere: { radius: 4 },
    cylinder: { radius: 3, height: 6 }
};

function calculateMeasures(shape, dimensions) {
    switch (shape) {
        case "cube": {
            const side = dimensions.side;
            return { volume: side ** 3, surfaceArea: 6 * side ** 2 };
        }
        case "prism": {
            const { length, width, height } = dimensions;
            return {
                volume: length * width * height,
                surfaceArea: 2 * (length * width + length * height + width * height)
            };
        }
        case "sphere": {
            const radius = dimensions.radius;
            return {
                volume: (4 / 3) * Math.PI * radius ** 3,
                surfaceArea: 4 * Math.PI * radius ** 2
            };
        }
        case "cylinder": {
            const { radius, height } = dimensions;
            return {
                volume: Math.PI * radius ** 2 * height,
                surfaceArea: 2 * Math.PI * radius * (radius + height)
            };
        }
        default:
            throw new Error(`Unknown volume lab shape: ${shape}`);
    }
}

function formatNumber(value) {
    return new Intl.NumberFormat(undefined, { maximumFractionDigits: 2 }).format(value);
}

function svgPoint(point) {
    return `${point.x.toFixed(1)},${point.y.toFixed(1)}`;
}

function renderCuboid(length, width, height, isCube) {
    const scale = Math.min(
        24,
        260 / (0.72 * (length + width)),
        180 / (height + 0.42 * (length + width))
    );
    const xVector = { x: length * scale * 0.72, y: -length * scale * 0.42 };
    const zVector = { x: -width * scale * 0.72, y: -width * scale * 0.42 };
    const origin = {
        x: 320 - (Math.min(0, zVector.x) + Math.max(0, xVector.x)) / 2,
        y: 270
    };
    const topOffset = height * scale;
    const p0 = origin;
    const p1 = { x: p0.x + xVector.x, y: p0.y + xVector.y };
    const p3 = { x: p0.x + zVector.x, y: p0.y + zVector.y };
    const p2 = { x: p1.x + zVector.x, y: p1.y + zVector.y };
    const t0 = { x: p0.x, y: p0.y - topOffset };
    const t1 = { x: p1.x, y: p1.y - topOffset };
    const t2 = { x: p2.x, y: p2.y - topOffset };
    const t3 = { x: p3.x, y: p3.y - topOffset };
    const sideText = isCube ? `s = ${length} cm` : `l = ${length} cm`;
    const widthText = isCube ? `s = ${width} cm` : `w = ${width} cm`;
    const heightText = isCube ? `s = ${height} cm` : `h = ${height} cm`;
    const dimensionLabels = isCube
        ? `<text class="volume-dimension-label" x="${(p0.x + p1.x) / 2}" y="${(p0.y + p1.y) / 2 + 28}">${sideText}</text>`
        : `
            <text class="volume-dimension-label" x="${(p0.x + p1.x) / 2}" y="${(p0.y + p1.y) / 2 + 28}">${sideText}</text>
            <text class="volume-dimension-label" x="${(p0.x + p3.x) / 2 - 8}" y="${(p0.y + p3.y) / 2 + 24}">${widthText}</text>
            <text class="volume-dimension-label" x="${t0.x - 35}" y="${(t0.y + p0.y) / 2}" text-anchor="end">${heightText}</text>
        `;

    return `
        <defs>
            <linearGradient id="volume-front-gradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#70b7ff" />
                <stop offset="100%" stop-color="#3988ed" />
            </linearGradient>
            <linearGradient id="volume-side-gradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#3279d2" />
                <stop offset="100%" stop-color="#225ba8" />
            </linearGradient>
            <linearGradient id="volume-top-gradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#d5edff" />
                <stop offset="100%" stop-color="#93ccff" />
            </linearGradient>
        </defs>
        <polygon class="volume-face volume-face-front" fill="url(#volume-front-gradient)" points="${svgPoint(p0)} ${svgPoint(p1)} ${svgPoint(t1)} ${svgPoint(t0)}" />
        <polygon class="volume-face volume-face-side" fill="url(#volume-side-gradient)" points="${svgPoint(p0)} ${svgPoint(p3)} ${svgPoint(t3)} ${svgPoint(t0)}" />
        <polygon class="volume-face volume-face-top" fill="url(#volume-top-gradient)" points="${svgPoint(t0)} ${svgPoint(t1)} ${svgPoint(t2)} ${svgPoint(t3)}" />
        <polygon class="volume-edge" points="${svgPoint(p0)} ${svgPoint(p1)} ${svgPoint(p2)} ${svgPoint(p3)} ${svgPoint(p0)}" />
        <polygon class="volume-edge volume-edge-top" points="${svgPoint(t0)} ${svgPoint(t1)} ${svgPoint(t2)} ${svgPoint(t3)} ${svgPoint(t0)}" />
        <line class="volume-edge" x1="${p0.x}" y1="${p0.y}" x2="${t0.x}" y2="${t0.y}" />
        <line class="volume-edge" x1="${p1.x}" y1="${p1.y}" x2="${t1.x}" y2="${t1.y}" />
        <line class="volume-edge" x1="${p3.x}" y1="${p3.y}" x2="${t3.x}" y2="${t3.y}" />
        ${dimensionLabels}
    `;
}

function renderSphere(radius) {
    const visualRadius = radius * 10;
    const centerX = 320;
    const centerY = 180;
    return `
        <defs>
            <radialGradient id="volume-sphere-gradient" cx="32%" cy="28%" r="75%">
                <stop offset="0%" stop-color="#d9f4ff" />
                <stop offset="42%" stop-color="#6fb9f7" />
                <stop offset="100%" stop-color="#315ec0" />
            </radialGradient>
        </defs>
        <circle class="volume-sphere" fill="url(#volume-sphere-gradient)" cx="${centerX}" cy="${centerY}" r="${visualRadius}" />
        <ellipse class="volume-sphere-line" cx="${centerX}" cy="${centerY}" rx="${visualRadius}" ry="${visualRadius * 0.31}" />
        <ellipse class="volume-sphere-line volume-sphere-meridian" cx="${centerX}" cy="${centerY}" rx="${visualRadius * 0.43}" ry="${visualRadius}" />
        <line class="volume-measure-line" x1="${centerX}" y1="${centerY}" x2="${centerX + visualRadius}" y2="${centerY}" />
        <circle class="volume-measure-dot" cx="${centerX}" cy="${centerY}" r="3" />
        <text class="volume-dimension-label" x="${centerX + visualRadius / 2}" y="${centerY - 12}">r = ${radius} cm</text>
    `;
}

function renderCylinder(radius, height) {
    const scale = Math.min(22, 230 / (2 * radius), 180 / height);
    const rx = radius * scale;
    const ry = rx * 0.27;
    const bodyHeight = height * scale;
    const centerX = 320;
    const topY = (360 - bodyHeight) / 2;
    const bottomY = topY + bodyHeight;
    const leftX = centerX - rx;
    const rightX = centerX + rx;

    return `
        <defs>
            <linearGradient id="volume-cylinder-gradient" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stop-color="#235ba7" />
                <stop offset="50%" stop-color="#70b7ff" />
                <stop offset="100%" stop-color="#347bd0" />
            </linearGradient>
            <linearGradient id="volume-cylinder-top-gradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stop-color="#e0f5ff" />
                <stop offset="100%" stop-color="#7ec6ff" />
            </linearGradient>
        </defs>
        <path class="volume-cylinder-body" fill="url(#volume-cylinder-gradient)" d="M ${leftX} ${topY} A ${rx} ${ry} 0 0 0 ${rightX} ${topY} L ${rightX} ${bottomY} A ${rx} ${ry} 0 0 1 ${leftX} ${bottomY} Z" />
        <ellipse class="volume-cylinder-top" fill="url(#volume-cylinder-top-gradient)" cx="${centerX}" cy="${topY}" rx="${rx}" ry="${ry}" />
        <path class="volume-cylinder-bottom" d="M ${leftX} ${bottomY} A ${rx} ${ry} 0 0 0 ${rightX} ${bottomY}" />
        <line class="volume-measure-line" x1="${rightX + 24}" y1="${topY}" x2="${rightX + 24}" y2="${bottomY}" />
        <text class="volume-dimension-label" x="${rightX + 35}" y="${(topY + bottomY) / 2}">h = ${height} cm</text>
        <line class="volume-measure-line" x1="${centerX}" y1="${topY}" x2="${rightX}" y2="${topY}" />
        <circle class="volume-measure-dot" cx="${centerX}" cy="${topY}" r="3" />
        <text class="volume-dimension-label" x="${centerX + rx / 2}" y="${topY - ry - 8}">r = ${radius} cm</text>
    `;
}

function getShapeDrawing(shape, dimensions) {
    switch (shape) {
        case "cube":
            return renderCuboid(dimensions.side, dimensions.side, dimensions.side, true);
        case "prism":
            return renderCuboid(dimensions.length, dimensions.width, dimensions.height, false);
        case "sphere":
            return renderSphere(dimensions.radius);
        case "cylinder":
            return renderCylinder(dimensions.radius, dimensions.height);
        default:
            throw new Error(`Unknown volume lab shape: ${shape}`);
    }
}

function getFormula(shape) {
    switch (shape) {
        case "cube":
            return { volume: "V = s³", surfaceArea: "SA = 6s²" };
        case "prism":
            return { volume: "V = l × w × h", surfaceArea: "SA = 2(lw + lh + wh)" };
        case "sphere":
            return { volume: "V = ⁴⁄₃πr³", surfaceArea: "SA = 4πr²" };
        case "cylinder":
            return { volume: "V = πr²h", surfaceArea: "SA = 2πr(r + h)" };
        default:
            throw new Error(`Unknown volume lab shape: ${shape}`);
    }
}

function loadStyles() {
    const href = "./game_js/volume-surface/volume-surface.css";
    if (document.querySelector(`link[href="${href}"]`)) return;

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
}

export function init({ container }) {
    if (!container) {
        throw new Error("Volume & Surface Lab requires a container.");
    }

    loadStyles();

    const dimensionsByShape = Object.fromEntries(
        Object.entries(INITIAL_VALUES).map(([shape, values]) => [shape, { ...values }])
    );
    let selectedShape = "cube";

    container.innerHTML = `
        <div class="volume-game">
            <header class="volume-header">
                <div>
                    <span class="volume-eyebrow">INTERACTIVE MATH LAB</span>
                    <h1>Volume &amp; Surface Lab</h1>
                    <p>Explore how a solid’s dimensions change the space inside and the area on the outside.</p>
                </div>
                <span class="volume-header-badge">3D GEOMETRY</span>
            </header>

            <section class="volume-shape-picker" aria-label="Choose a 3D shape">
                ${SHAPES.map((shape) => `
                    <button class="volume-shape-button" type="button" data-shape="${shape.id}" aria-pressed="false">
                        <span class="volume-shape-icon" aria-hidden="true">${shape.icon}</span>
                        <span class="volume-shape-copy">
                            <strong>${shape.name}</strong>
                            <small>${shape.description}</small>
                        </span>
                    </button>
                `).join("")}
            </section>

            <div class="volume-workspace">
                <section class="volume-card volume-preview-card" aria-label="Shape preview">
                    <div class="volume-card-heading">
                        <div>
                            <span class="volume-eyebrow">LIVE MODEL</span>
                            <h2 class="volume-current-shape"></h2>
                        </div>
                        <span class="volume-live-indicator"><span></span> UPDATING LIVE</span>
                    </div>
                    <div class="volume-diagram-wrap">
                        <svg class="volume-diagram" viewBox="0 0 640 360" role="img" aria-labelledby="volume-diagram-title volume-diagram-description">
                            <title id="volume-diagram-title"></title>
                            <desc id="volume-diagram-description"></desc>
                        </svg>
                    </div>
                    <div class="volume-preview-legend">
                        <span><i class="volume-legend-solid"></i> Solid shape</span>
                        <span><i class="volume-legend-line"></i> Measured dimension</span>
                    </div>
                </section>

                <section class="volume-card volume-controls-card" aria-label="Dimensions and measurements">
                    <div class="volume-card-heading">
                        <div>
                            <span class="volume-eyebrow">ADJUST THE MODEL</span>
                            <h2>Shape dimensions</h2>
                        </div>
                    </div>
                    <div class="volume-dimension-controls"></div>
                    <div class="volume-results" aria-live="polite" aria-atomic="true">
                        <article class="volume-result volume-result-volume">
                            <div class="volume-result-label"><span>V</span> VOLUME</div>
                            <strong class="volume-volume-value"></strong>
                            <small>space inside · <span class="volume-cubic-unit"></span></small>
                        </article>
                        <article class="volume-result volume-result-area">
                            <div class="volume-result-label"><span>SA</span> SURFACE AREA</div>
                            <strong class="volume-area-value"></strong>
                            <small>area on the outside · <span class="volume-square-unit"></span></small>
                        </article>
                    </div>
                    <div class="volume-formulas">
                        <span class="volume-eyebrow">FORMULAS</span>
                        <div><span>Volume</span><strong class="volume-volume-formula"></strong></div>
                        <div><span>Surface area</span><strong class="volume-area-formula"></strong></div>
                    </div>
                </section>
            </div>

            <aside class="volume-learning-note">
                <span class="volume-note-icon" aria-hidden="true">✦</span>
                <p><strong>Notice the difference:</strong> volume measures the inside, while surface area measures every outside face. If every dimension of a similar shape doubles, its volume becomes 8 times larger and its surface area becomes 4 times larger.</p>
            </aside>
        </div>
    `;

    const shapeButtons = Array.from(container.querySelectorAll(".volume-shape-button"));
    const dimensionControls = container.querySelector(".volume-dimension-controls");
    const currentShapeHeading = container.querySelector(".volume-current-shape");
    const diagram = container.querySelector(".volume-diagram");
    const diagramTitle = container.querySelector("#volume-diagram-title");
    const diagramDescription = container.querySelector("#volume-diagram-description");
    const volumeValue = container.querySelector(".volume-volume-value");
    const areaValue = container.querySelector(".volume-area-value");
    const cubicUnit = container.querySelector(".volume-cubic-unit");
    const squareUnit = container.querySelector(".volume-square-unit");
    const volumeFormula = container.querySelector(".volume-volume-formula");
    const areaFormula = container.querySelector(".volume-area-formula");

    function update() {
        const shape = SHAPES.find((item) => item.id === selectedShape);
        const dimensions = dimensionsByShape[selectedShape];
        const measures = calculateMeasures(selectedShape, dimensions);
        const formula = getFormula(selectedShape);

        shapeButtons.forEach((button) => {
            button.setAttribute("aria-pressed", String(button.dataset.shape === selectedShape));
        });
        currentShapeHeading.textContent = shape.name;
        diagramTitle.textContent = `${shape.name} 3D model`;
        diagramDescription.textContent = DIMENSIONS[selectedShape]
            .map(({ label, key }) => `${label}: ${dimensions[key]} centimeters`)
            .join(". ");
        diagram.innerHTML = getShapeDrawing(selectedShape, dimensions);
        volumeValue.textContent = formatNumber(measures.volume);
        areaValue.textContent = formatNumber(measures.surfaceArea);
        cubicUnit.textContent = "cm³";
        squareUnit.textContent = "cm²";
        volumeFormula.textContent = formula.volume;
        areaFormula.textContent = formula.surfaceArea;
    }

    function renderDimensionControls() {
        const dimensions = dimensionsByShape[selectedShape];
        dimensionControls.innerHTML = DIMENSIONS[selectedShape].map(({ key, label, symbol }) => `
            <label class="volume-dimension-control" for="volume-dimension-${key}">
                <span class="volume-dimension-heading">
                    <span><strong>${label}</strong><small>${symbol}</small></span>
                    <output for="volume-dimension-${key}">${dimensions[key]} cm</output>
                </span>
                <input
                    id="volume-dimension-${key}"
                    type="range"
                    min="1"
                    max="10"
                    step="1"
                    value="${dimensions[key]}"
                    aria-label="${label} in centimeters"
                />
                <span class="volume-range-labels"><span>1 cm</span><span>10 cm</span></span>
            </label>
        `).join("");

        dimensionControls.querySelectorAll("input[type=range]").forEach((input) => {
            input.addEventListener("input", () => {
                const key = input.id.replace("volume-dimension-", "");
                dimensionsByShape[selectedShape][key] = Number(input.value);
                input.parentElement.querySelector("output").textContent = `${input.value} cm`;
                update();
            });
        });
    }

    shapeButtons.forEach((button) => {
        button.addEventListener("click", () => {
            selectedShape = button.dataset.shape;
            renderDimensionControls();
            update();
        });
    });

    renderDimensionControls();
    update();
}
