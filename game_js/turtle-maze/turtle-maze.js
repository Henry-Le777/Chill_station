const DIRECTIONS = [
    { dx: 0, dy: -1, wall: "top", opposite: "bottom" },
    { dx: 1, dy: 0, wall: "right", opposite: "left" },
    { dx: 0, dy: 1, wall: "bottom", opposite: "top" },
    { dx: -1, dy: 0, wall: "left", opposite: "right" }
];

const COMMANDS = {
    forward: { label: "Move forward", className: "block-forward" },
    left: { label: "Turn left", className: "block-left" },
    right: { label: "Turn right", className: "block-right" },
    repeat: { label: "Repeat", className: "block-repeat" },
    "end-repeat": { label: "End repeat", className: "block-loop-end" },
    while: { label: "While", className: "block-while" },
    "end-while": { label: "End while", className: "block-while-end" },
    if: { label: "If … then", className: "block-if" },
    else: { label: "Else", className: "block-else" },
    "end-if": { label: "End if", className: "block-if-end" },
    "set-distance": { label: "Set distance", className: "block-variable" },
    "detect-wall": { label: "Detect wall", className: "block-sensor" },
    "detect-visited": { label: "Detect visited path", className: "block-sensor" }
};

const MAX_BLOCKS = 40;
const MAX_INSTRUCTIONS = 120;
const PROGRAM_STORAGE_KEY = "science-ssp:turtle-maze:program:v1";

function loadStyles() {
    const href = "./game_js/turtle-maze/turtle-maze.css";
    if (document.querySelector(`link[href="${href}"]`)) return;

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
}

function shuffled(items) {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index -= 1) {
        const other = Math.floor(Math.random() * (index + 1));
        [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
}

function generateMaze(size) {
    const cells = Array.from({ length: size }, () =>
        Array.from({ length: size }, () => ({
            visited: false,
            walls: { top: true, right: true, bottom: true, left: true }
        }))
    );

    const carve = (x, y) => {
        const cell = cells[y][x];
        cell.visited = true;

        const options = shuffled(DIRECTIONS);
        for (const direction of options) {
            const nextX = x + direction.dx;
            const nextY = y + direction.dy;
            if (
                nextX < 0 ||
                nextX >= size ||
                nextY < 0 ||
                nextY >= size ||
                cells[nextY][nextX].visited
            ) {
                continue;
            }

            cell.walls[direction.wall] = false;
            cells[nextY][nextX].walls[direction.opposite] = false;
            carve(nextX, nextY);
        }
    };

    carve(0, 0);
    return cells;
}

function createBlock(type, id) {
    return {
        id,
        type,
        steps: 1,
        times: 3,
        value: 2,
        turn: "left",
        senseDirection: "ahead",
        condition: "wall-ahead"
    };
}

const CONDITION_TEXT = {
    "wall-ahead": "wall ahead",
    "path-ahead": "path ahead",
    "wall-left": "wall to the left",
    "path-left": "path to the left",
    "wall-right": "wall to the right",
    "path-right": "path to the right",
    "visited-ahead": "path ahead was visited",
    "new-ahead": "path ahead is new",
    "visited-left": "path to the left was visited",
    "new-left": "path to the left is new",
    "visited-right": "path to the right was visited",
    "new-right": "path to the right is new",
    "at-exit": "at the exit",
    "not-at-exit": "not at the exit"
};

function formatProgramAsText(blocks) {
    const lines = ["# Turtle Maze program"];
    let depth = 0;

    for (const block of blocks) {
        const isEnd = ["end-repeat", "end-while", "end-if"].includes(block.type);
        const lineDepth = block.type === "else" || isEnd ? Math.max(0, depth - 1) : depth;
        const indent = "  ".repeat(lineDepth);
        let line;

        if (block.type === "forward") {
            const steps = block.steps === "distance"
                ? "distance"
                : `${block.steps} ${Number(block.steps) === 1 ? "step" : "steps"}`;
            line = `move forward ${steps}`;
        } else if (block.type === "left" || block.type === "right") {
            line = `turn ${block.type}`;
        } else if (block.type === "repeat") {
            line = `repeat ${block.times} times`;
        } else if (block.type === "while" || block.type === "if") {
            const condition = CONDITION_TEXT[block.condition];
            if (!condition) throw new Error("Cannot export an unsupported condition.");
            line = block.type === "while" ? `while ${condition}` : `if ${condition} then`;
        } else if (block.type === "else") {
            line = "else";
        } else if (block.type === "end-repeat") {
            line = "end repeat";
        } else if (block.type === "end-while") {
            line = "end while";
        } else if (block.type === "end-if") {
            line = "end if";
        } else if (block.type === "set-distance") {
            line = `set distance to ${block.value}`;
        } else if (block.type === "detect-wall") {
            line = `if wall ${block.senseDirection} then turn ${block.turn}`;
        } else if (block.type === "detect-visited") {
            line = `if path ${block.senseDirection} was visited then turn ${block.turn}`;
        } else {
            throw new Error("Cannot export an unsupported block.");
        }

        lines.push(`${indent}${line}`);
        if (["repeat", "while", "if"].includes(block.type)) depth += 1;
        else if (isEnd) depth = Math.max(0, depth - 1);
    }

    return `${lines.join("\r\n")}\r\n`;
}

function init({ container }) {
    loadStyles();
    container.innerHTML = `
        <div class="turtle-game">
            <header class="turtle-intro">
                <div>
                    <span class="turtle-eyebrow">BLOCK CODING ADVENTURE</span>
                    <h2>Guide the turtle home</h2>
                    <p>Build programs with movement, variables, loops, and if/else decisions.</p>
                </div>
                <span class="turtle-game-badge"><span></span> TURTLE MAZE</span>
            </header>

            <div class="turtle-game-toolbar">
                <label class="maze-size-control" for="maze-size">
                    Maze size
                    <select id="maze-size">
                        <option value="7">Small · 7 × 7</option>
                        <option value="9">Large · 9 × 9</option>
                    </select>
                </label>
                <button class="new-maze-button" type="button">Generate new maze</button>
            </div>

            <div class="turtle-layout">
                <section class="maze-card" aria-label="Turtle maze">
                    <div class="maze-card-header">
                        <div>
                            <span class="maze-level-label">RANDOM MAZE <span id="maze-number">1</span></span>
                            <h3>Find a path to the exit</h3>
                        </div>
                        <span class="maze-size-badge" id="maze-size-badge">7 × 7</span>
                    </div>
                    <div class="maze-sensor" id="maze-sensor" data-state="clear" aria-live="polite">Ahead: clear</div>
                    <svg class="maze-board" viewBox="0 0 640 560" role="img"></svg>
                    <div class="maze-legend">
                        <span><i class="legend-turtle"></i> Turtle start</span>
                        <span><i class="legend-exit"></i> Exit</span>
                    </div>
                    <p class="maze-status" aria-live="polite">Add movement blocks, then run your code.</p>
                </section>

                <section class="code-card" aria-label="Block coding workspace">
                    <div class="code-card-header">
                        <div>
                            <span class="code-kicker">YOUR PROGRAM</span>
                            <h3>Build your code</h3>
                        </div>
                        <div class="code-readouts">
                            <span class="variable-readout" id="distance-value">distance = 1</span>
                            <span class="block-count"><span id="block-count">0</span> blocks</span>
                            <label class="loop-limit-control" title="Turn off to allow longer or infinite loops. Use Stop code to stop a running program.">
                                <input id="loop-limit-toggle" type="checkbox" checked aria-label="Limit programs to 120 instructions">
                                Loop limit
                            </label>
                        </div>
                    </div>

                    <div class="block-palette" aria-label="Available code blocks">
                        <p>DRAG A BLOCK OR CLICK TO ADD</p>
                        <div class="palette-blocks">
                            <button class="palette-block block-forward" type="button" draggable="true" data-command="forward">
                                <span class="block-symbol" aria-hidden="true">↑</span> Move forward
                            </button>
                            <button class="palette-block block-left" type="button" draggable="true" data-command="left">
                                <span class="block-symbol" aria-hidden="true">↶</span> Turn left
                            </button>
                            <button class="palette-block block-right" type="button" draggable="true" data-command="right">
                                <span class="block-symbol" aria-hidden="true">↷</span> Turn right
                            </button>
                            <button class="palette-block block-repeat" type="button" draggable="true" data-command="repeat">
                                <span class="block-symbol" aria-hidden="true">↻</span> Repeat loop
                            </button>
                            <button class="palette-block block-loop-end" type="button" draggable="true" data-command="end-repeat">
                                <span class="block-symbol" aria-hidden="true">↴</span> End repeat
                            </button>
                            <button class="palette-block block-while" type="button" draggable="true" data-command="while">
                                <span class="block-symbol" aria-hidden="true">↻</span> While
                            </button>
                            <button class="palette-block block-while-end" type="button" draggable="true" data-command="end-while">
                                <span class="block-symbol" aria-hidden="true">↴</span> End while
                            </button>
                            <button class="palette-block block-if" type="button" draggable="true" data-command="if">
                                <span class="block-symbol" aria-hidden="true">?</span> If … then
                            </button>
                            <button class="palette-block block-else" type="button" draggable="true" data-command="else">
                                <span class="block-symbol" aria-hidden="true">↪</span> Else
                            </button>
                            <button class="palette-block block-if-end" type="button" draggable="true" data-command="end-if">
                                <span class="block-symbol" aria-hidden="true">✓</span> End if
                            </button>
                            <button class="palette-block block-variable" type="button" draggable="true" data-command="set-distance">
                                <span class="block-symbol" aria-hidden="true">x</span> Set distance
                            </button>
                            <button class="palette-block block-sensor" type="button" draggable="true" data-command="detect-wall">
                                <span class="block-symbol" aria-hidden="true">◉</span> Detect wall
                            </button>
                            <button class="palette-block block-sensor" type="button" draggable="true" data-command="detect-visited">
                                <span class="block-symbol" aria-hidden="true">✓</span> Detect visited path
                            </button>
                        </div>
                    </div>

                    <ol class="program-list" aria-label="Your program">
                        <li class="program-empty">Drag blocks here or click a block above.</li>
                    </ol>

                    <div class="code-actions">
                        <button class="run-code-button" type="button">▶ Run code</button>
                        <button class="load-algorithm-button" type="button">Load algorithm</button>
                        <button class="save-code-button" type="button">Save program</button>
                        <button class="download-code-button" type="button">Download .txt</button>
                        <button class="reset-turtle-button" type="button">Reset turtle</button>
                        <button class="clear-code-button" type="button">Clear code</button>
                    </div>
                    <p class="code-hint">Load algorithm adds a right-hand wall-following example that solves the generated mazes. Use Detect visited path or If/While visited/new-path conditions to avoid revisiting cells. Save program stores your blocks in this browser.</p>
                </section>
            </div>
        </div>
    `;

    const board = container.querySelector(".maze-board");
    const programList = container.querySelector(".program-list");
    const status = container.querySelector(".maze-status");
    const sensorReadout = container.querySelector("#maze-sensor");
    const sizeSelect = container.querySelector("#maze-size");
    const sizeBadge = container.querySelector("#maze-size-badge");
    const mazeNumber = container.querySelector("#maze-number");
    const blockCount = container.querySelector("#block-count");
    const distanceReadout = container.querySelector("#distance-value");
    const loopLimitToggle = container.querySelector("#loop-limit-toggle");
    const runButton = container.querySelector(".run-code-button");
    const loadAlgorithmButton = container.querySelector(".load-algorithm-button");
    const saveButton = container.querySelector(".save-code-button");
    const downloadButton = container.querySelector(".download-code-button");
    const resetButton = container.querySelector(".reset-turtle-button");
    const clearButton = container.querySelector(".clear-code-button");
    const newMazeButton = container.querySelector(".new-maze-button");

    const state = {
        size: Number(sizeSelect.value),
        maze: null,
        position: { x: 0, y: 0 },
        direction: 1,
        visitedCells: new Set(),
        blocks: [],
        nextBlockId: 0,
        mazeIndex: 1,
        isRunning: false,
        stopRequested: false,
        variables: { distance: 1 },
        dragData: null
    };

    const updateControls = () => {
        blockCount.textContent = String(state.blocks.length);
        distanceReadout.textContent = `distance = ${state.variables.distance}`;
        runButton.disabled = state.isRunning ? state.stopRequested : state.blocks.length === 0;
        runButton.textContent = state.isRunning
            ? state.stopRequested ? "Stopping..." : "■ Stop code"
            : "▶ Run code";
        runButton.dataset.running = String(state.isRunning);
        loopLimitToggle.disabled = state.isRunning;
        loadAlgorithmButton.disabled = state.isRunning;
        saveButton.disabled = state.isRunning || state.blocks.length === 0;
        downloadButton.disabled = state.isRunning || state.blocks.length === 0;
        resetButton.disabled = state.isRunning;
        clearButton.disabled = state.isRunning || state.blocks.length === 0;
        newMazeButton.disabled = state.isRunning;
        sizeSelect.disabled = state.isRunning;
        container.querySelectorAll(".palette-block").forEach((button) => {
            button.disabled = state.isRunning || state.blocks.length >= MAX_BLOCKS;
        });
        programList.querySelectorAll(".program-block").forEach((row) => {
            row.draggable = !state.isRunning;
            row.querySelectorAll("button, select").forEach((control) => {
                control.disabled = state.isRunning || control.dataset.atLimit === "true";
            });
        });
    };

    const renderMaze = () => {
        const size = state.size;
        const originX = 80;
        const originY = 40;
        const cellSize = 480 / size;
        const wallSegments = [];
        const cellRects = [];

        for (let y = 0; y < size; y += 1) {
            for (let x = 0; x < size; x += 1) {
                const cell = state.maze[y][x];
                const left = originX + x * cellSize;
                const top = originY + y * cellSize;
                const fill = x === 0 && y === 0
                    ? "#e4f8ec"
                    : x === size - 1 && y === size - 1
                        ? "#fff1d5"
                        : (x + y) % 2 === 0 ? "#f4f8fc" : "#edf3f8";
                cellRects.push(`<rect x="${left}" y="${top}" width="${cellSize}" height="${cellSize}" fill="${fill}"/>`);

                if (cell.walls.top) wallSegments.push(`M${left} ${top}h${cellSize}`);
                if (cell.walls.left) wallSegments.push(`M${left} ${top}v${cellSize}`);
                if (x === size - 1 && cell.walls.right) wallSegments.push(`M${left + cellSize} ${top}v${cellSize}`);
                if (y === size - 1 && cell.walls.bottom) wallSegments.push(`M${left} ${top + cellSize}h${cellSize}`);
            }
        }

        const exitX = originX + (size - 0.5) * cellSize;
        const exitY = originY + (size - 0.5) * cellSize;
        board.innerHTML = `
            <rect x="0" y="0" width="640" height="560" rx="16" fill="#e9f1f8"/>
            ${cellRects.join("")}
            <circle cx="${exitX}" cy="${exitY}" r="${cellSize * 0.24}" class="maze-exit-marker"/>
            <text x="${exitX}" y="${exitY + cellSize * 0.09}" text-anchor="middle" class="maze-exit-star">★</text>
            <path d="${wallSegments.join("")}" class="maze-walls"/>
            <g id="turtle-marker" class="turtle-marker">
                <ellipse cy="3" rx="17" ry="20" class="turtle-shell"/>
                <ellipse cy="3" rx="11" ry="14" class="turtle-shell-inner"/>
                <circle cy="-19" r="8" class="turtle-head"/>
                <circle cx="-13" cy="-9" r="5" class="turtle-foot"/>
                <circle cx="13" cy="-9" r="5" class="turtle-foot"/>
                <circle cx="-12" cy="16" r="5" class="turtle-foot"/>
                <circle cx="12" cy="16" r="5" class="turtle-foot"/>
                <path d="M0-31 7-19H-7z" class="turtle-nose"/>
                <circle cx="-3" cy="-21" r="1.2" fill="#173b32"/>
                <circle cx="3" cy="-21" r="1.2" fill="#173b32"/>
            </g>
            <rect x="${originX}" y="${originY}" width="480" height="480" rx="5" class="maze-border"/>
        `;
        board.setAttribute(
            "aria-label",
            `${size} by ${size} randomly generated maze. Guide the turtle from the upper-left start to the lower-right exit.`
        );
        sizeBadge.textContent = `${size} × ${size}`;
        updateTurtle();
    };

    const updateTurtle = () => {
        const marker = board.querySelector("#turtle-marker");
        if (marker) {
            const cellSize = 480 / state.size;
            const centerX = 80 + (state.position.x + 0.5) * cellSize;
            const centerY = 40 + (state.position.y + 0.5) * cellSize;
            marker.setAttribute(
                "transform",
                `translate(${centerX} ${centerY}) rotate(${state.direction * 90}) scale(${cellSize / 60})`
            );
        }
        updateSensor();
    };

    const wallAtRelativeDirection = (relativeDirection) => {
        const offsets = { ahead: 0, right: 1, left: 3 };
        const direction = DIRECTIONS[(state.direction + offsets[relativeDirection]) % DIRECTIONS.length];
        return state.maze[state.position.y][state.position.x].walls[direction.wall];
    };

    const pathHasBeenVisited = (relativeDirection) => {
        if (wallAtRelativeDirection(relativeDirection)) return false;
        const offsets = { ahead: 0, right: 1, left: 3 };
        const direction = DIRECTIONS[(state.direction + offsets[relativeDirection]) % DIRECTIONS.length];
        const x = state.position.x + direction.dx;
        const y = state.position.y + direction.dy;
        return state.visitedCells.has(`${x},${y}`);
    };

    const pathIsNew = (relativeDirection) =>
        !wallAtRelativeDirection(relativeDirection) && !pathHasBeenVisited(relativeDirection);

    const updateSensor = () => {
        const wallAhead = wallAtRelativeDirection("ahead");
        sensorReadout.dataset.state = wallAhead ? "wall" : "clear";
        const sense = (relativeDirection) => wallAtRelativeDirection(relativeDirection) ? "wall" : "path";
        sensorReadout.textContent = `Ahead: ${sense("ahead")} · Left: ${sense("left")} · Right: ${sense("right")}`;
    };

    const renderProgram = () => {
        blockCount.textContent = String(state.blocks.length);
        if (state.blocks.length === 0) {
            programList.innerHTML = '<li class="program-empty">Drag blocks here or click a block above.</li>';
            updateControls();
            return;
        }

        let loopDepth = 0;
        programList.innerHTML = state.blocks.map((block, index) => {
            const command = COMMANDS[block.type];
            const isFlowEnd = ["end-repeat", "end-while", "end-if"].includes(block.type);
            const depth = block.type === "else" || isFlowEnd ? Math.max(0, loopDepth - 1) : loopDepth;
            if (["repeat", "while", "if"].includes(block.type)) loopDepth += 1;
            else if (isFlowEnd) loopDepth = Math.max(0, loopDepth - 1);
            const forwardSteps = (field, value) => `
                <select data-index="${index}" data-field="${field}" aria-label="${field === "steps" ? "Steps" : "Repeated steps"} for block ${index + 1}">
                    ${[1, 2, 3].map((step) => `<option value="${step}"${String(step) === String(value) ? " selected" : ""}>${step}</option>`).join("")}
                    <option value="distance"${value === "distance" ? " selected" : ""}>distance</option>
                </select>
            `;
            let settings = "";
            if (block.type === "forward") {
                settings = `<label class="block-setting">Steps ${forwardSteps("steps", block.steps)}</label>`;
            } else if (block.type === "repeat") {
                settings = `
                    <label class="block-setting">Repeat
                        <select data-index="${index}" data-field="times" aria-label="Repeat count for block ${index + 1}">
                            ${[2, 3, 4, 5].map((count) => `<option value="${count}"${count === block.times ? " selected" : ""}>${count}</option>`).join("")}
                        </select> times
                    </label>
                `;
            } else if (block.type === "while" || block.type === "if") {
                settings = `
                    <label class="block-setting">${block.type === "while" ? "While" : "If"}
                        <select data-index="${index}" data-field="condition" aria-label="Condition for block ${index + 1}">
                            <option value="wall-ahead"${block.condition === "wall-ahead" ? " selected" : ""}>wall ahead</option>
                            <option value="path-ahead"${block.condition === "path-ahead" ? " selected" : ""}>path ahead</option>
                            <option value="wall-left"${block.condition === "wall-left" ? " selected" : ""}>wall to the left</option>
                            <option value="path-left"${block.condition === "path-left" ? " selected" : ""}>path to the left</option>
                            <option value="wall-right"${block.condition === "wall-right" ? " selected" : ""}>wall to the right</option>
                            <option value="path-right"${block.condition === "path-right" ? " selected" : ""}>path to the right</option>
                            <option value="visited-ahead"${block.condition === "visited-ahead" ? " selected" : ""}>path ahead was visited</option>
                            <option value="new-ahead"${block.condition === "new-ahead" ? " selected" : ""}>path ahead is new</option>
                            <option value="visited-left"${block.condition === "visited-left" ? " selected" : ""}>path to the left was visited</option>
                            <option value="new-left"${block.condition === "new-left" ? " selected" : ""}>path to the left is new</option>
                            <option value="visited-right"${block.condition === "visited-right" ? " selected" : ""}>path to the right was visited</option>
                            <option value="new-right"${block.condition === "new-right" ? " selected" : ""}>path to the right is new</option>
                            <option value="at-exit"${block.condition === "at-exit" ? " selected" : ""}>at the exit</option>
                            <option value="not-at-exit"${block.condition === "not-at-exit" ? " selected" : ""}>not at the exit</option>
                        </select>${block.type === "if" ? " then" : ""}
                    </label>
                `;
            } else if (block.type === "set-distance") {
                settings = `
                    <label class="block-setting">Set distance to
                        <select data-index="${index}" data-field="value" aria-label="Set distance variable for block ${index + 1}">
                            ${Array.from({ length: 9 }, (_, value) => value + 1).map((value) => `<option value="${value}"${value === block.value ? " selected" : ""}>${value}</option>`).join("")}
                        </select>
                    </label>
                `;
            } else if (block.type === "detect-wall") {
                settings = `
                    <label class="block-setting">If wall
                        <select data-index="${index}" data-field="senseDirection" aria-label="Wall detection direction for block ${index + 1}">
                            <option value="ahead"${block.senseDirection === "ahead" ? " selected" : ""}>ahead (facing)</option>
                            <option value="left"${block.senseDirection === "left" ? " selected" : ""}>to the left</option>
                            <option value="right"${block.senseDirection === "right" ? " selected" : ""}>to the right</option>
                        </select>, turn
                        <select data-index="${index}" data-field="turn" aria-label="Wall response for block ${index + 1}">
                            <option value="left"${block.turn === "left" ? " selected" : ""}>left</option>
                            <option value="right"${block.turn === "right" ? " selected" : ""}>right</option>
                            <option value="around"${block.turn === "around" ? " selected" : ""}>around</option>
                        </select>
                    </label>
                `;
            } else if (block.type === "detect-visited") {
                settings = `
                    <label class="block-setting">If path
                        <select data-index="${index}" data-field="senseDirection" aria-label="Visited path detection direction for block ${index + 1}">
                            <option value="ahead"${block.senseDirection === "ahead" ? " selected" : ""}>ahead</option>
                            <option value="left"${block.senseDirection === "left" ? " selected" : ""}>to the left</option>
                            <option value="right"${block.senseDirection === "right" ? " selected" : ""}>to the right</option>
                        </select> was visited, turn
                        <select data-index="${index}" data-field="turn" aria-label="Visited path response for block ${index + 1}">
                            <option value="left"${block.turn === "left" ? " selected" : ""}>left</option>
                            <option value="right"${block.turn === "right" ? " selected" : ""}>right</option>
                            <option value="around"${block.turn === "around" ? " selected" : ""}>around</option>
                        </select>
                    </label>
                `;
            }
            const symbols = {
                forward: "↑",
                left: "↶",
                right: "↷",
                repeat: "↻",
                "end-repeat": "↴",
                while: "↻",
                "end-while": "↴",
                if: "?",
                else: "↪",
                "end-if": "✓",
                "set-distance": "x",
                "detect-wall": "◉",
                "detect-visited": "✓"
            };
            return `
                <li class="program-block ${command.className}" draggable="true" data-index="${index}" style="--block-indent:${depth * 14}px">
                    <span class="program-block-symbol" aria-hidden="true">${symbols[block.type]}</span>
                    <span class="program-block-title">${command.label}</span>
                    ${settings}
                    <span class="program-block-actions">
                        <button type="button" data-action="up" data-index="${index}" data-at-limit="${index === 0}" aria-label="Move block ${index + 1} up">↑</button>
                        <button type="button" data-action="down" data-index="${index}" data-at-limit="${index === state.blocks.length - 1}" aria-label="Move block ${index + 1} down">↓</button>
                        <button type="button" data-action="remove" data-index="${index}" aria-label="Remove block ${index + 1}">×</button>
                    </span>
                </li>
            `;
        }).join("");
        updateControls();
    };

    const addBlock = (type, index = state.blocks.length) => {
        if (state.isRunning || state.blocks.length >= MAX_BLOCKS) return;
        state.blocks.splice(index, 0, createBlock(type, state.nextBlockId));
        state.nextBlockId += 1;
        renderProgram();
    };

    const createRightHandAlgorithm = () => {
        const blocks = [
            createBlock("while", state.nextBlockId++),
            createBlock("if", state.nextBlockId++),
            createBlock("right", state.nextBlockId++),
            createBlock("forward", state.nextBlockId++),
            createBlock("else", state.nextBlockId++),
            createBlock("if", state.nextBlockId++),
            createBlock("forward", state.nextBlockId++),
            createBlock("else", state.nextBlockId++),
            createBlock("left", state.nextBlockId++),
            createBlock("end-if", state.nextBlockId++),
            createBlock("end-if", state.nextBlockId++),
            createBlock("end-while", state.nextBlockId++)
        ];
        blocks[0].condition = "not-at-exit";
        blocks[1].condition = "path-right";
        blocks[3].steps = 1;
        blocks[5].condition = "path-ahead";
        blocks[6].steps = 1;
        return blocks;
    };

    const resetTurtle = () => {
        state.position = { x: 0, y: 0 };
        state.direction = 1;
        state.visitedCells = new Set(["0,0"]);
        updateTurtle();
    };

    const setStatus = (message, result = "") => {
        status.textContent = message;
        status.dataset.result = result;
    };

    const restoreSavedProgram = () => {
        const serialized = window.localStorage.getItem(PROGRAM_STORAGE_KEY);
        if (serialized === null) return false;

        const savedProgram = JSON.parse(serialized);
        if (
            !savedProgram ||
            savedProgram.version !== 1 ||
            !Array.isArray(savedProgram.blocks) ||
            savedProgram.blocks.length > MAX_BLOCKS
        ) {
            throw new Error("Saved program has an unsupported format.");
        }

        const validConditions = [
            "wall-ahead", "path-ahead", "wall-left", "path-left",
            "wall-right", "path-right", "visited-ahead", "new-ahead",
            "visited-left", "new-left", "visited-right", "new-right",
            "at-exit", "not-at-exit"
        ];
        const restoredBlocks = savedProgram.blocks.map((savedBlock, index) => {
            if (
                !savedBlock ||
                typeof savedBlock !== "object" ||
                !Object.prototype.hasOwnProperty.call(COMMANDS, savedBlock.type)
            ) {
                throw new Error(`Saved block ${index + 1} is invalid.`);
            }

            const block = createBlock(savedBlock.type, index);
            if (block.type === "forward") {
                if (![1, 2, 3, "distance"].includes(savedBlock.steps)) {
                    throw new Error(`Saved block ${index + 1} has invalid movement steps.`);
                }
                block.steps = savedBlock.steps;
            } else if (block.type === "repeat") {
                if (![2, 3, 4, 5].includes(savedBlock.times)) {
                    throw new Error(`Saved block ${index + 1} has an invalid repeat count.`);
                }
                block.times = savedBlock.times;
            } else if (block.type === "if" || block.type === "while") {
                if (!validConditions.includes(savedBlock.condition)) {
                    throw new Error(`Saved block ${index + 1} has an invalid condition.`);
                }
                block.condition = savedBlock.condition;
            } else if (block.type === "set-distance") {
                if (!Number.isInteger(savedBlock.value) || savedBlock.value < 1 || savedBlock.value > 9) {
                    throw new Error(`Saved block ${index + 1} has an invalid distance value.`);
                }
                block.value = savedBlock.value;
            } else if (block.type === "detect-wall" || block.type === "detect-visited") {
                if (!["ahead", "left", "right"].includes(savedBlock.senseDirection)) {
                    throw new Error(`Saved block ${index + 1} has an invalid sensor direction.`);
                }
                if (!["left", "right", "around"].includes(savedBlock.turn)) {
                    throw new Error(`Saved block ${index + 1} has an invalid sensor response.`);
                }
                block.senseDirection = savedBlock.senseDirection;
                block.turn = savedBlock.turn;
            }
            return block;
        });

        state.blocks = restoredBlocks;
        state.nextBlockId = restoredBlocks.length;
        return true;
    };

    const getFlowPairs = () => {
        const startTypes = ["repeat", "while", "if"];
        const endTypes = {
            "end-repeat": "repeat",
            "end-while": "while",
            "end-if": "if"
        };
        const endBlockByStart = {
            repeat: "end-repeat",
            while: "end-while",
            if: "end-if"
        };
        const stack = [];
        const pairs = new Map();
        const elseBranches = new Map();
        for (let index = 0; index < state.blocks.length; index += 1) {
            const type = state.blocks[index].type;
            if (startTypes.includes(type)) {
                if (stack.length >= 4) {
                    return { pairs, elseBranches, error: "Control blocks can be nested up to four levels." };
                }
                stack.push({ index, type, elseIndex: null });
            } else if (type === "else") {
                const current = stack[stack.length - 1];
                if (!current || current.type !== "if") {
                    return { pairs, elseBranches, error: "Else must be inside a matching If block." };
                }
                if (current.elseIndex !== null) {
                    return { pairs, elseBranches, error: "An If block can only have one Else block." };
                }
                current.elseIndex = index;
                elseBranches.set(current.index, index);
            } else if (endTypes[type]) {
                if (stack.length === 0) {
                    return { pairs, elseBranches, error: `${COMMANDS[type].label} needs a matching block above it.` };
                }
                const current = stack[stack.length - 1];
                if (current.type !== endTypes[type]) {
                    return { pairs, elseBranches, error: `Close the ${COMMANDS[current.type].label} block before ${COMMANDS[type].label}.` };
                }
                stack.pop();
                pairs.set(current.index, index);
            }
        }

        if (stack.length > 0) {
            const current = stack[stack.length - 1];
            return { pairs, elseBranches, error: `Add ${COMMANDS[endBlockByStart[current.type]].label} to close the ${COMMANDS[current.type].label} block.` };
        }
        return { pairs, elseBranches, error: "" };
    };

    const runProgram = async () => {
        if (state.isRunning) {
            state.stopRequested = true;
            updateControls();
            setStatus("Stopping your program…");
            return;
        }
        if (state.blocks.length === 0) return;
        const { pairs, elseBranches, error } = getFlowPairs();
        if (error) {
            setStatus(error, "error");
            return;
        }

        const blocks = [...state.blocks];
        const instructionLimitEnabled = loopLimitToggle.checked;
        resetTurtle();
        state.variables.distance = 1;
        state.stopRequested = false;
        state.isRunning = true;
        updateControls();
        setStatus("Running your code…");
        let hitWall = false;
        let limitReached = false;
        let instructions = 0;
        const delay = () => new Promise((resolve) => window.setTimeout(resolve, 220));
        const exceedsInstructionLimit = () => instructionLimitEnabled && instructions > MAX_INSTRUCTIONS;
        const atExit = () => state.position.x === state.size - 1 && state.position.y === state.size - 1;
        const conditionIsTrue = (condition) => {
            if (condition === "at-exit") return atExit();
            if (condition === "not-at-exit") return !atExit();
            const [test, relativeDirection] = condition.split("-");
            if (test === "visited") return pathHasBeenVisited(relativeDirection);
            if (test === "new") return pathIsNew(relativeDirection);
            const wallDetected = wallAtRelativeDirection(relativeDirection);
            return test === "wall" ? wallDetected : !wallDetected;
        };

        const runAction = async (action, steps = 1) => {
            for (let step = 0; step < steps && !state.stopRequested; step += 1) {
                instructions += 1;
                if (exceedsInstructionLimit()) {
                    limitReached = true;
                    return;
                }

                if (action === "left") {
                    state.direction = (state.direction + 3) % 4;
                } else if (action === "right") {
                    state.direction = (state.direction + 1) % 4;
                } else {
                    const direction = DIRECTIONS[state.direction];
                    const cell = state.maze[state.position.y][state.position.x];
                    if (cell.walls[direction.wall]) {
                        hitWall = true;
                        updateSensor();
                        return;
                    }
                    state.position.x += direction.dx;
                    state.position.y += direction.dy;
                    state.visitedCells.add(`${state.position.x},${state.position.y}`);
                }

                updateTurtle();
                if (atExit()) return;
                await delay();
            }
        };

        const runBlock = async (block) => {
            if (block.type === "forward") {
                const steps = block.steps === "distance" ? state.variables.distance : Number(block.steps);
                await runAction("forward", steps);
            } else if (block.type === "left" || block.type === "right") {
                await runAction(block.type);
            } else if (block.type === "set-distance") {
                instructions += 1;
                if (exceedsInstructionLimit()) {
                    limitReached = true;
                    return;
                }
                state.variables.distance = block.value;
                updateControls();
                await delay();
            } else if (block.type === "detect-wall" || block.type === "detect-visited") {
                instructions += 1;
                if (exceedsInstructionLimit()) {
                    limitReached = true;
                    return;
                }
                const detectionMatched = block.type === "detect-wall"
                    ? wallAtRelativeDirection(block.senseDirection)
                    : pathHasBeenVisited(block.senseDirection);
                if (detectionMatched) {
                    state.direction = block.turn === "around"
                        ? (state.direction + 2) % 4
                        : block.turn === "left"
                            ? (state.direction + 3) % 4
                            : (state.direction + 1) % 4;
                    updateTurtle();
                    await delay();
                }
            }
        };

        const runRange = async (start, end) => {
            for (let index = start; index < end && !state.stopRequested; index += 1) {
                const block = blocks[index];
                if (block.type === "repeat") {
                    const loopEnd = pairs.get(index);
                    for (let repetition = 0; repetition < block.times && !state.stopRequested; repetition += 1) {
                        await runRange(index + 1, loopEnd);
                        if (hitWall || limitReached || atExit()) break;
                    }
                    index = loopEnd;
                } else if (block.type === "while") {
                    const loopEnd = pairs.get(index);
                    while (!state.stopRequested && conditionIsTrue(block.condition)) {
                        instructions += 1;
                        if (exceedsInstructionLimit()) {
                            limitReached = true;
                            break;
                        }
                        const bodyInstructionsBefore = instructions;
                        await runRange(index + 1, loopEnd);
                        if (hitWall || limitReached || atExit() || state.stopRequested) break;
                        if (instructions === bodyInstructionsBefore) {
                            await new Promise((resolve) => window.setTimeout(resolve, 0));
                        }
                    }
                    index = loopEnd;
                } else if (block.type === "if") {
                    const conditionalEnd = pairs.get(index);
                    const elseIndex = elseBranches.get(index);
                    if (conditionIsTrue(block.condition)) {
                        await runRange(index + 1, elseIndex === undefined ? conditionalEnd : elseIndex);
                    } else if (elseIndex !== undefined) {
                        await runRange(elseIndex + 1, conditionalEnd);
                    }
                    index = conditionalEnd;
                } else if (block.type !== "end-repeat") {
                    if (block.type !== "else" && block.type !== "end-while" && block.type !== "end-if") {
                        await runBlock(block);
                    }
                }

                if (hitWall || limitReached || atExit() || state.stopRequested) break;
            }
        };

        await runRange(0, blocks.length);

        state.isRunning = false;
        updateControls();
        if (hitWall) {
            setStatus("The turtle bumped into a wall. Adjust your blocks and try again.", "error");
        } else if (limitReached) {
            setStatus(`Program stopped after ${MAX_INSTRUCTIONS} instructions to keep the maze responsive.`, "error");
        } else if (state.stopRequested) {
            setStatus("Program stopped.");
        } else if (atExit()) {
            setStatus("You made it! The turtle escaped the maze. Generate a new maze to play again.", "success");
        } else {
            setStatus("Program finished. The turtle is still in the maze—edit your blocks and try again.", "info");
        }
    };

    container.querySelectorAll(".palette-block").forEach((button) => {
        button.addEventListener("click", () => addBlock(button.dataset.command));
    });

    programList.addEventListener("click", (event) => {
        const actionButton = event.target.closest("[data-action]");
        if (!actionButton || state.isRunning) return;

        const index = Number(actionButton.dataset.index);
        const action = actionButton.dataset.action;
        if (action === "remove") {
            state.blocks.splice(index, 1);
        } else if (action === "up" && index > 0) {
            [state.blocks[index - 1], state.blocks[index]] = [state.blocks[index], state.blocks[index - 1]];
        } else if (action === "down" && index < state.blocks.length - 1) {
            [state.blocks[index + 1], state.blocks[index]] = [state.blocks[index], state.blocks[index + 1]];
        }
        renderProgram();
    });

    programList.addEventListener("change", (event) => {
        if (state.isRunning) return;
        const setting = event.target.closest("[data-field]");
        if (!setting) return;
        const block = state.blocks[Number(setting.dataset.index)];
        if (!block) return;

        const field = setting.dataset.field;
        block[field] = field === "steps" || field === "turn" || field === "condition" || field === "senseDirection"
            ? setting.value
            : Number(setting.value);
        updateControls();
    });

    container.addEventListener("dragstart", (event) => {
        const paletteBlock = event.target.closest(".palette-block");
        if (paletteBlock && !state.isRunning) {
            state.dragData = { source: "palette", type: paletteBlock.dataset.command };
        } else {
            const programBlock = event.target.closest(".program-block");
            if (programBlock && !state.isRunning) {
                state.dragData = { source: "program", index: Number(programBlock.dataset.index) };
            }
        }
        if (!state.dragData) return;
        event.dataTransfer.effectAllowed = state.dragData.source === "palette" ? "copy" : "move";
        event.dataTransfer.setData("text/plain", "turtle-code-block");
    });

    container.addEventListener("dragend", () => {
        state.dragData = null;
        programList.classList.remove("is-drop-target");
    });

    programList.addEventListener("dragover", (event) => {
        if (!state.dragData || state.isRunning) return;
        event.preventDefault();
        event.dataTransfer.dropEffect = state.dragData.source === "palette" ? "copy" : "move";
        programList.classList.add("is-drop-target");
    });

    programList.addEventListener("dragleave", (event) => {
        if (!programList.contains(event.relatedTarget)) programList.classList.remove("is-drop-target");
    });

    programList.addEventListener("drop", (event) => {
        event.preventDefault();
        programList.classList.remove("is-drop-target");
        if (!state.dragData || state.isRunning) return;

        const targetBlock = event.target.closest(".program-block");
        let targetIndex = targetBlock ? Number(targetBlock.dataset.index) : state.blocks.length;
        if (targetBlock) {
            const bounds = targetBlock.getBoundingClientRect();
            if (event.clientY > bounds.top + bounds.height / 2) targetIndex += 1;
        }

        if (state.dragData.source === "palette") {
            addBlock(state.dragData.type, targetIndex);
        } else {
            const sourceIndex = state.dragData.index;
            const [block] = state.blocks.splice(sourceIndex, 1);
            if (sourceIndex < targetIndex) targetIndex -= 1;
            state.blocks.splice(Math.max(0, Math.min(targetIndex, state.blocks.length)), 0, block);
            renderProgram();
        }
        state.dragData = null;
    });

    runButton.addEventListener("click", runProgram);
    loadAlgorithmButton.addEventListener("click", () => {
        if (state.isRunning) return;
        if (
            state.blocks.length > 0 &&
            !window.confirm("Replace your current blocks with the right-hand maze-solving algorithm?")
        ) {
            return;
        }

        state.blocks = createRightHandAlgorithm();
        loopLimitToggle.checked = false;
        resetTurtle();
        state.variables.distance = 1;
        renderProgram();
        setStatus("Right-hand wall-following algorithm loaded. Run it to solve the maze; the instruction limit is off.");
    });
    saveButton.addEventListener("click", () => {
        if (state.isRunning || state.blocks.length === 0) return;
        try {
            window.localStorage.setItem(
                PROGRAM_STORAGE_KEY,
                JSON.stringify({ version: 1, blocks: state.blocks })
            );
            setStatus("Program saved in this browser and ready to restore next time.", "success");
        } catch (error) {
            console.error("Could not save the Turtle Maze program.", error);
            setStatus("Could not save the program. Browser storage may be unavailable.", "error");
        }
    });
    downloadButton.addEventListener("click", () => {
        if (state.isRunning || state.blocks.length === 0) return;
        let downloadUrl = "";
        try {
            const file = new Blob([formatProgramAsText(state.blocks)], { type: "text/plain;charset=utf-8" });
            downloadUrl = URL.createObjectURL(file);
            const link = document.createElement("a");
            link.href = downloadUrl;
            link.download = "turtle-maze-program.txt";
            link.click();
            window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 0);
            setStatus("Program downloaded as turtle-maze-program.txt.", "success");
        } catch (error) {
            if (downloadUrl) URL.revokeObjectURL(downloadUrl);
            console.error("Could not download the Turtle Maze program.", error);
            setStatus("Could not download the program as a text file.", "error");
        }
    });
    resetButton.addEventListener("click", () => {
        if (state.isRunning) return;
        resetTurtle();
        state.variables.distance = 1;
        updateControls();
        setStatus("Turtle reset to the start. Your code is ready to run.");
    });
    clearButton.addEventListener("click", () => {
        if (state.isRunning) return;
        state.blocks = [];
        resetTurtle();
        state.variables.distance = 1;
        renderProgram();
        setStatus("Code cleared. Add blocks to build a new program.");
    });
    newMazeButton.addEventListener("click", () => {
        if (state.isRunning) return;
        state.size = Number(sizeSelect.value);
        state.maze = generateMaze(state.size);
        state.position = { x: 0, y: 0 };
        state.direction = 1;
        state.visitedCells = new Set(["0,0"]);
        state.variables.distance = 1;
        state.mazeIndex += 1;
        mazeNumber.textContent = String(state.mazeIndex);
        renderMaze();
        renderProgram();
        setStatus("New maze generated. Your program has been kept and is ready to run.");
    });

    state.maze = generateMaze(state.size);
    state.visitedCells.add("0,0");
    renderMaze();
    let savedProgramRestored = false;
    let restoreError = null;
    try {
        savedProgramRestored = restoreSavedProgram();
    } catch (error) {
        restoreError = error;
        console.error("Could not restore the saved Turtle Maze program.", error);
    }
    renderProgram();
    if (restoreError) {
        setStatus("Could not restore the saved program. Its data may be damaged or browser storage unavailable.", "error");
    } else if (savedProgramRestored) {
        setStatus("Saved program restored from this browser.");
    }
}

export { init };
