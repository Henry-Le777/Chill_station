const MODES = [
    {
        id: "thales",
        name: "Thales",
        title: "Thales's Theorem",
        description: "If A and C are the endpoints of a circle's diameter and B is any other point on the circle, angle ABC is always a right angle.",
        example: "Drag point B around the semicircle. The angle stays at 90 degrees.",
        formula: "Angle ABC = 90 degrees",
        tabLabel: "Thales's Theorem"
    },
    {
        id: "trigonometry",
        name: "Sine / Cosine / Tangent",
        title: "Trigonometric Ratios",
        description: "For angle theta, sine compares the opposite side to the hypotenuse, cosine compares the adjacent side to the hypotenuse, and tangent compares opposite to adjacent.",
        example: "Drag A or B to change the triangle and its angle.",
        formula: "",
        tabLabel: "Sine, Cosine & Tangent"
    },
    {
        id: "pythagorean",
        name: "Pythagorean",
        title: "Pythagorean Theorem",
        description: "In a right triangle, the squares of the two shorter sides add up to the square of the hypotenuse.",
        example: "Drag A or B to change the side lengths. The relationship remains true.",
        formula: "",
        tabLabel: "Pythagorean Theorem"
    },
    {
        id: "shape-builder",
        name: "Shape Builder",
        title: "Build a Shape",
        description: "Place points on the board and connect them with straight lines to create a polygon. Drag any point to reshape it.",
        example: "Add at least three points, then choose Close shape to connect the last point to the first.",
        formula: "",
        tabLabel: "Shape Builder"
    }
];

const TRIANGLE_SCALE = 28;

function loadStyles() {
    const href = "./game_js/geometry-lab/geometry-lab.css";
    if (document.querySelector(`link[href="${href}"]`)) return;

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
}

function formatLength(value) {
    return value.toFixed(1);
}

function triangleMath(points) {
    const adjacent = (points.C.x - points.A.x) / TRIANGLE_SCALE;
    const opposite = (points.C.y - points.B.y) / TRIANGLE_SCALE;
    const hypotenuse = Math.hypot(adjacent, opposite);
    const angle = Math.atan2(opposite, adjacent);

    return {
        adjacent,
        opposite,
        hypotenuse,
        angle,
        degrees: angle * 180 / Math.PI
    };
}

function baseSvg() {
    return `
        <defs>
            <pattern id="geometry-grid" width="32" height="32" patternUnits="userSpaceOnUse">
                <path d="M 32 0 L 0 0 0 32" fill="none" stroke="#dce7f0" stroke-width="1"/>
            </pattern>
            <linearGradient id="geometry-triangle-fill" x1="0" y1="0" x2="1" y2="1">
                <stop stop-color="#36c9c0" stop-opacity=".27"/>
                <stop offset="1" stop-color="#7778ef" stop-opacity=".2"/>
            </linearGradient>
            <filter id="geometry-point-glow" x="-100%" y="-100%" width="300%" height="300%">
                <feGaussianBlur stdDeviation="5" result="blur"/>
                <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
        </defs>
        <rect width="800" height="460" rx="18" fill="#f8fbff"/>
        <rect width="800" height="460" rx="18" fill="url(#geometry-grid)"/>
    `;
}

function svgPoint(point, letter, draggable = false) {
    return `
        <g class="${draggable ? "geometry-drag-point" : "geometry-point"}" ${draggable ? `data-point-handle="${letter}"` : ""}>
            <circle cx="${point.x}" cy="${point.y}" r="${draggable ? 17 : 8}" fill="${draggable ? "#fff" : "#6b64e8"}" opacity="${draggable ? ".001" : "1"}"/>
            <circle cx="${point.x}" cy="${point.y}" r="${draggable ? 9 : 6}" class="${draggable ? "geometry-handle-core" : "geometry-point-core"}"/>
            <text x="${point.x + 14}" y="${point.y - 13}" class="geometry-point-label">${letter}</text>
        </g>
    `;
}

function renderThales(points) {
    const centerX = 400;
    const centerY = 335;
    const radius = 195;
    const pointB = points.B;
    const pointA = { x: centerX - radius, y: centerY };
    const pointC = { x: centerX + radius, y: centerY };
    const sideAB = Math.hypot(pointB.x - pointA.x, pointB.y - pointA.y) / 30;
    const sideBC = Math.hypot(pointC.x - pointB.x, pointC.y - pointB.y) / 30;
    const diameter = radius * 2 / 30;
    const midAB = { x: (pointA.x + pointB.x) / 2, y: (pointA.y + pointB.y) / 2 };
    const midBC = { x: (pointC.x + pointB.x) / 2, y: (pointC.y + pointB.y) / 2 };

    return `
        ${baseSvg()}
        <circle cx="${centerX}" cy="${centerY}" r="${radius}" fill="#f1f0ff" fill-opacity=".38" stroke="#9992ed" stroke-width="3" stroke-dasharray="8 8"/>
        <line x1="${pointA.x}" y1="${pointA.y}" x2="${pointC.x}" y2="${pointC.y}" class="geometry-side geometry-diameter"/>
        <polygon points="${pointA.x},${pointA.y} ${pointB.x},${pointB.y} ${pointC.x},${pointC.y}" class="geometry-triangle-fill"/>
        <path d="M ${pointA.x} ${pointA.y} L ${pointB.x} ${pointB.y} L ${pointC.x} ${pointC.y}" class="geometry-triangle-lines"/>
        <path d="M ${centerX - 19} ${centerY} v -19 h 19" class="geometry-right-angle"/>
        <text x="400" y="420" text-anchor="middle" class="geometry-side-label">diameter AC = ${formatLength(diameter)} units</text>
        <text x="${midAB.x}" y="${midAB.y}" text-anchor="middle" class="geometry-side-label">AB ${formatLength(sideAB)}</text>
        <text x="${midBC.x}" y="${midBC.y}" text-anchor="middle" class="geometry-side-label">BC ${formatLength(sideBC)}</text>
        ${svgPoint(pointA, "A")}
        ${svgPoint(pointC, "C")}
        ${svgPoint(pointB, "B", true)}
        <text x="400" y="45" text-anchor="middle" class="geometry-diagram-title">A triangle inscribed in a semicircle</text>
    `;
}

function renderRightTriangle(points) {
    const math = triangleMath(points);
    const angleLabelX = points.A.x + 64;
    const angleLabelY = points.A.y - 17;
    const midAB = { x: (points.A.x + points.B.x) / 2, y: (points.A.y + points.B.y) / 2 };
    const midAC = { x: (points.A.x + points.C.x) / 2, y: points.A.y + 25 };
    const midBC = { x: points.C.x + 35, y: (points.B.y + points.C.y) / 2 };

    return {
        math,
        markup: `
            ${baseSvg()}
            <polygon points="${points.A.x},${points.A.y} ${points.B.x},${points.B.y} ${points.C.x},${points.C.y}" class="geometry-triangle-fill"/>
            <path d="M ${points.A.x} ${points.A.y} L ${points.B.x} ${points.B.y} L ${points.C.x} ${points.C.y} L ${points.A.x} ${points.A.y}" class="geometry-triangle-lines"/>
            <path d="M ${points.C.x - 22} ${points.C.y} v -22 h 22" class="geometry-right-angle"/>
            <path d="M ${points.A.x + 45} ${points.A.y} A 45 45 0 0 0 ${points.A.x + 42 * Math.cos(math.angle)} ${points.A.y - 42 * Math.sin(math.angle)}" class="geometry-angle-arc"/>
            <text x="${angleLabelX}" y="${angleLabelY}" class="geometry-angle-label">theta ${math.degrees.toFixed(1)} deg</text>
            <text x="${midAB.x - 8}" y="${midAB.y - 12}" class="geometry-side-label">c = ${formatLength(math.hypotenuse)}</text>
            <text x="${midAC.x - 18}" y="${midAC.y}" class="geometry-side-label">adj = ${formatLength(math.adjacent)}</text>
            <text x="${midBC.x}" y="${midBC.y}" class="geometry-side-label">opp = ${formatLength(math.opposite)}</text>
            ${svgPoint(points.A, "A", true)}
            ${svgPoint(points.B, "B", true)}
            ${svgPoint(points.C, "C")}
            <text x="400" y="52" text-anchor="middle" class="geometry-diagram-title">Drag A or B to explore the right triangle</text>
        `
    };
}

function renderShape(points, isClosed) {
    const pointList = points.map(({ x, y }) => `${x},${y}`).join(" ");
    const lines = points.length > 1
        ? isClosed
            ? `<polygon points="${pointList}" class="geometry-shape-closed"/>`
            : `<polyline points="${pointList}" class="geometry-shape-lines"/>`
        : "";
    const fill = isClosed && points.length >= 3
        ? `<polygon points="${pointList}" class="geometry-shape-fill"/>`
        : "";

    return `
        ${baseSvg()}
        ${fill}
        ${lines}
        <text x="400" y="45" text-anchor="middle" class="geometry-diagram-title">Click to place points and draw line segments</text>
        ${points.map((point, index) => `
            <g class="geometry-drag-point" data-point-handle="shape-${index}">
                <circle cx="${point.x}" cy="${point.y}" r="19" fill="#fff" opacity=".001"/>
                <circle cx="${point.x}" cy="${point.y}" r="8" class="geometry-handle-core"/>
                <text x="${point.x + 13}" y="${point.y - 13}" class="geometry-point-label">${index + 1}</text>
            </g>
        `).join("")}
        ${points.length === 0 ? `<text x="400" y="240" text-anchor="middle" class="geometry-empty-hint">Click anywhere here to add your first point</text>` : ""}
    `;
}

function formatTrig(math) {
    const sine = Math.sin(math.angle).toFixed(2);
    const cosine = Math.cos(math.angle).toFixed(2);
    const tangent = Math.tan(math.angle).toFixed(2);
    return `sin(theta) = opp / hyp = ${sine}\ncos(theta) = adj / hyp = ${cosine}\ntan(theta) = opp / adj = ${tangent}`;
}

export function init({ container }) {
    loadStyles();
    container.innerHTML = `
        <div class="geometry-game">
            <header class="geometry-intro">
                <div>
                    <span class="geometry-eyebrow">INTERACTIVE MATH</span>
                    <h2>Explore geometry</h2>
                    <p>Discover triangle theorems, then make a shape of your own.</p>
                </div>
                <span class="geometry-live-badge"><span></span> MATH LAB</span>
            </header>

            <div class="geometry-tabs" role="tablist" aria-label="Geometry topics">
                ${MODES.map((mode, index) => `
                    <button
                        id="geometry-tab-${mode.id}"
                        class="geometry-tab${index === 0 ? " is-active" : ""}"
                        type="button"
                        role="tab"
                        tabindex="${index === 0 ? "0" : "-1"}"
                        aria-selected="${index === 0}"
                        aria-controls="geometry-panel"
                        data-mode="${mode.id}"
                    >${mode.name}</button>
                `).join("")}
            </div>

            <div class="geometry-workspace">
                <section class="geometry-stage" id="geometry-panel" role="tabpanel" aria-labelledby="geometry-tab-thales">
                    <div class="geometry-stage-header">
                        <div>
                            <span class="geometry-stage-kicker">INTERACTIVE DIAGRAM</span>
                            <h3 class="geometry-stage-title"></h3>
                        </div>
                        <span class="geometry-drag-hint">DRAG POINTS</span>
                    </div>
                    <svg class="geometry-diagram" viewBox="0 0 800 460" role="img"></svg>
                    <p class="geometry-status" aria-live="polite"></p>
                </section>

                <aside class="geometry-info">
                    <span class="geometry-info-kicker">THE IDEA</span>
                    <h3 class="geometry-info-title"></h3>
                    <p class="geometry-description"></p>
                    <div class="geometry-formula"></div>
                    <p class="geometry-example"></p>
                    <div class="shape-tools" hidden>
                        <p>Click the board to add points. Drag points to move them.</p>
                        <div class="shape-tool-buttons">
                            <button class="shape-undo" type="button">Undo point</button>
                            <button class="shape-close" type="button">Close shape</button>
                            <button class="shape-clear" type="button">Clear</button>
                        </div>
                    </div>
                </aside>
            </div>
        </div>
    `;

    const svg = container.querySelector(".geometry-diagram");
    const tabPanel = container.querySelector("#geometry-panel");
    const tabButtons = [...container.querySelectorAll(".geometry-tab")];
    const stageTitle = container.querySelector(".geometry-stage-title");
    const infoTitle = container.querySelector(".geometry-info-title");
    const description = container.querySelector(".geometry-description");
    const formula = container.querySelector(".geometry-formula");
    const example = container.querySelector(".geometry-example");
    const status = container.querySelector(".geometry-status");
    const shapeTools = container.querySelector(".shape-tools");
    const undoButton = container.querySelector(".shape-undo");
    const closeButton = container.querySelector(".shape-close");
    const clearButton = container.querySelector(".shape-clear");

    const trianglePoints = {
        A: { x: 220, y: 350 },
        B: { x: 580, y: 210 },
        C: { x: 580, y: 350 }
    };
    const thalesPoints = {
        B: { x: 400, y: 140 }
    };
    let shapePoints = [];
    let shapeClosed = false;
    let activeMode = MODES[0];
    let draggedPoint = null;

    const renderDiagram = () => {
        if (activeMode.id === "thales") {
            const centerX = 400;
            const centerY = 335;
            const radius = 195;
            thalesPoints.B.y = centerY - Math.sqrt(Math.max(0, radius ** 2 - (thalesPoints.B.x - centerX) ** 2));
            svg.innerHTML = renderThales(thalesPoints);
            svg.setAttribute("aria-label", "Thales's theorem: triangle ABC is drawn inside a semicircle with AC as the diameter and a right angle at B.");
        } else if (activeMode.id === "trigonometry" || activeMode.id === "pythagorean") {
            const result = renderRightTriangle(trianglePoints);
            svg.innerHTML = result.markup;
            svg.setAttribute(
                "aria-label",
                `Right triangle with angle ${result.math.degrees.toFixed(1)} degrees, adjacent side ${formatLength(result.math.adjacent)}, opposite side ${formatLength(result.math.opposite)}, and hypotenuse ${formatLength(result.math.hypotenuse)}.`
            );
            if (activeMode.id === "trigonometry") {
                formula.textContent = formatTrig(result.math);
            } else {
                const adjacentSquared = (result.math.adjacent ** 2).toFixed(1);
                const oppositeSquared = (result.math.opposite ** 2).toFixed(1);
                const hypotenuseSquared = (result.math.hypotenuse ** 2).toFixed(1);
                formula.textContent = `AC^2 + BC^2 = AB^2\n${adjacentSquared} + ${oppositeSquared} = ${hypotenuseSquared}`;
            }
        } else {
            svg.innerHTML = renderShape(shapePoints, shapeClosed);
            svg.setAttribute("aria-label", `Shape builder with ${shapePoints.length} points${shapeClosed ? ", shape closed" : ""}.`);
        }
    };

    const updateShapeControls = () => {
        undoButton.disabled = shapePoints.length === 0;
        closeButton.disabled = shapePoints.length < 3 || shapeClosed;
        clearButton.disabled = shapePoints.length === 0;
    };

    const selectMode = (mode) => {
        activeMode = mode;
        draggedPoint = null;
        for (const button of tabButtons) {
            const isSelected = button.dataset.mode === mode.id;
            button.classList.toggle("is-active", isSelected);
            button.tabIndex = isSelected ? 0 : -1;
            button.setAttribute("aria-selected", String(isSelected));
        }

        tabPanel.setAttribute("aria-labelledby", `geometry-tab-${mode.id}`);
        stageTitle.textContent = mode.title;
        infoTitle.textContent = mode.title;
        description.textContent = mode.description;
        example.textContent = mode.example;
        shapeTools.hidden = mode.id !== "shape-builder";
        formula.hidden = mode.id === "shape-builder";

        if (mode.id === "thales") {
            formula.textContent = "Angle ABC = 90 degrees";
            status.textContent = "Drag point B along the circle. The angle at B stays a right angle.";
        } else if (mode.id === "trigonometry") {
            status.textContent = "Drag A or B. Watch the angle and trigonometric ratios update.";
        } else if (mode.id === "pythagorean") {
            status.textContent = "Drag A or B. The two shorter sides always satisfy the theorem.";
        } else {
            status.textContent = "Add at least three points to make a polygon.";
        }

        renderDiagram();
        updateShapeControls();
    };

    const getSvgPosition = (event) => {
        const point = svg.createSVGPoint();
        point.x = event.clientX;
        point.y = event.clientY;
        const matrix = svg.getScreenCTM();
        if (!matrix) return null;
        const position = point.matrixTransform(matrix.inverse());
        return {
            x: Math.max(24, Math.min(776, position.x)),
            y: Math.max(65, Math.min(436, position.y))
        };
    };

    for (const button of tabButtons) {
        button.addEventListener("click", () => {
            const mode = MODES.find((item) => item.id === button.dataset.mode);
            if (mode) selectMode(mode);
        });
        button.addEventListener("keydown", (event) => {
            const currentIndex = tabButtons.indexOf(button);
            let nextIndex;
            if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabButtons.length;
            else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabButtons.length) % tabButtons.length;
            else if (event.key === "Home") nextIndex = 0;
            else if (event.key === "End") nextIndex = tabButtons.length - 1;
            else return;

            event.preventDefault();
            tabButtons[nextIndex].focus();
            tabButtons[nextIndex].click();
        });
    }

    svg.addEventListener("pointerdown", (event) => {
        const handle = event.target.closest("[data-point-handle]");
        if (handle) {
            event.preventDefault();
            draggedPoint = handle.dataset.pointHandle;
            svg.setPointerCapture(event.pointerId);
            return;
        }

        if (activeMode.id !== "shape-builder") return;

        const point = getSvgPosition(event);
        if (!point) return;
        if (shapeClosed) {
            shapePoints = [];
            shapeClosed = false;
        }
        shapePoints.push(point);
        status.textContent = `${shapePoints.length} point${shapePoints.length === 1 ? "" : "s"} placed. Add more or close the shape.`;
        renderDiagram();
        updateShapeControls();
    });

    svg.addEventListener("pointermove", (event) => {
        if (!draggedPoint) return;
        const point = getSvgPosition(event);
        if (!point) return;

        if (activeMode.id === "thales") {
            thalesPoints.B.x = Math.max(213, Math.min(587, point.x));
        } else if (activeMode.id === "trigonometry" || activeMode.id === "pythagorean") {
            if (draggedPoint === "A") {
                trianglePoints.A.x = Math.max(190, Math.min(trianglePoints.C.x - 100, point.x));
            } else if (draggedPoint === "B") {
                trianglePoints.B.y = Math.max(100, Math.min(trianglePoints.C.y - 55, point.y));
            }
        } else if (activeMode.id === "shape-builder" && draggedPoint.startsWith("shape-")) {
            const index = Number(draggedPoint.slice("shape-".length));
            if (shapePoints[index]) shapePoints[index] = point;
        }

        renderDiagram();
    });

    const stopDragging = () => {
        draggedPoint = null;
    };
    svg.addEventListener("pointerup", stopDragging);
    svg.addEventListener("pointercancel", stopDragging);

    undoButton.addEventListener("click", () => {
        shapePoints.pop();
        shapeClosed = false;
        status.textContent = `${shapePoints.length} point${shapePoints.length === 1 ? "" : "s"} remaining.`;
        renderDiagram();
        updateShapeControls();
    });

    closeButton.addEventListener("click", () => {
        if (shapePoints.length < 3) {
            status.textContent = "Add at least three points before closing a shape.";
            return;
        }
        shapeClosed = true;
        status.textContent = "Shape closed. Click the board to start another shape.";
        renderDiagram();
        updateShapeControls();
    });

    clearButton.addEventListener("click", () => {
        shapePoints = [];
        shapeClosed = false;
        status.textContent = "Board cleared. Click to place your first point.";
        renderDiagram();
        updateShapeControls();
    });

    selectMode(activeMode);
}
