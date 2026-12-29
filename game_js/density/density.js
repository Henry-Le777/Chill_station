
/* =====================================
   DENSITY SIMULATOR
=================================== */

const BARREL_MASSES = [120, 180, 240, 320, 400];

let state = null;

function loadStyles() {
    const href = "./game_js/density/density.css";
    if (document.querySelector(`link[href="${href}"]`)) return;

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
}

function createBarrel(index, useInventory = true) {
    const barrel = document.createElement("div");
    barrel.className = "cargo-barrel";
    barrel.tabIndex = 0;
    barrel.setAttribute("role", "button");
    barrel.dataset.barrelId = String(index);
    barrel.dataset.mass = String(BARREL_MASSES[index % BARREL_MASSES.length]);
    barrel.dataset.volume = "1";

    const density = Number(barrel.dataset.mass) / Number(barrel.dataset.volume);
    barrel.innerHTML = `
        <span class="barrel-icon" aria-hidden="true">◆</span>
        <span class="barrel-weight">${Number(barrel.dataset.mass)} kg</span>
    `;
    barrel.setAttribute(
        "aria-label",
        `Barrel: ${barrel.dataset.mass} kilograms, density ${density.toFixed(0)} kilograms per cubic meter`
    );
    return barrel;
}

function getBarrelsOnShip(container) {
    return [...container.querySelectorAll(".ship-cargo-area .cargo-barrel")];
}

function updateStats(container) {
    const barrels = getBarrelsOnShip(container);
    const totalMass = barrels.reduce((sum, barrel) => sum + Number(barrel.dataset.mass), 0);
    const totalVolume = barrels.reduce((sum, barrel) => sum + Number(barrel.dataset.volume), 0);
    const averageDensity = totalVolume ? totalMass / totalVolume : 0;

    container.querySelector("#density-cargo-count").textContent = String(barrels.length);
    container.querySelector("#density-total-mass").textContent = `${totalMass} kg`;
    container.querySelector("#density-average").textContent =
        barrels.length ? `${averageDensity.toFixed(0)} kg/m3` : "--";

    let status = "Ready";
    let sinkAmount = 0;
    if (barrels.length === 0) {
        status = "No cargo";
        sinkAmount = 0;
    } else if (totalMass <= 700) {
        status = "Floating safely";
        sinkAmount = Math.min(34, 8 + barrels.length * 3);
    } else if (totalMass <= 1100) {
        status = "Heavy - near limit";
        sinkAmount = Math.min(58, 28 + barrels.length * 4);
    } else {
        status = "Overloaded";
        sinkAmount = 72;
    }

    container.querySelector("#density-status").textContent = status;
    container.querySelector("#density-status").dataset.status = status;

    const ship = container.querySelector(".density-ship");
    const wasOverloaded = ship.classList.contains("is-sinking");
    const previousSinkAmount = Number(ship.dataset.sinkAmount || 0);
    ship.style.setProperty("--sink-start", `${previousSinkAmount}px`);
    ship.dataset.sinkAmount = String(sinkAmount);
    ship.style.transform = `translateX(-50%) translateY(${sinkAmount}px)`;

    if (status === "Overloaded") {
        ship.style.setProperty("--sink-end", `${sinkAmount}px`);
        ship.classList.add("is-sinking");
        container.querySelector(".density-world").classList.add("is-overloaded");
    } else {
        ship.classList.remove("is-sinking");
        container.querySelector(".density-world").classList.remove("is-overloaded");
    }
}

function placeBarrelOnShip(container, barrel, clientX, clientY) {
    const cargoArea = container.querySelector(".ship-cargo-area");
    const rect = cargoArea.getBoundingClientRect();
    const x = Math.max(4, Math.min(rect.width - 42, clientX - rect.left - 19));
    const y = Math.max(4, Math.min(rect.height - 50, clientY - rect.top - 23));

    barrel.style.left = `${x}px`;
    barrel.style.top = `${y}px`;
    cargoArea.appendChild(barrel);
}

function placeBarrelInSpawn(container, barrel) {
    barrel.removeAttribute("style");
    container.querySelector(".barrel-spawn-area").appendChild(barrel);
}

function enableDragging(container) {
    container.addEventListener("pointerdown", (event) => {
        const barrel = event.target.closest(".cargo-barrel");
        if (!barrel) return;

        event.preventDefault();
        const rect = barrel.getBoundingClientRect();
        const ghost = barrel.cloneNode(true);
        ghost.className = "cargo-barrel dragging-ghost";
        ghost.removeAttribute("data-barrel-id");
        ghost.style.width = `${rect.width}px`;
        ghost.style.height = `${rect.height}px`;
        ghost.style.left = `${rect.left}px`;
        ghost.style.top = `${rect.top}px`;
        document.body.appendChild(ghost);

        barrel.classList.add("barrel-dragging");

        const moveGhost = (moveEvent) => {
            ghost.style.left = `${moveEvent.clientX - rect.width / 2}px`;
            ghost.style.top = `${moveEvent.clientY - rect.height / 2}px`;
        };

        const finishDrag = (upEvent) => {
            document.removeEventListener("pointermove", moveGhost);
            document.removeEventListener("pointerup", finishDrag);
            document.removeEventListener("pointercancel", cancelDrag);
            ghost.remove();
            barrel.classList.remove("barrel-dragging");

            const cargoArea = container.querySelector(".ship-cargo-area");
            const cargoRect = cargoArea.getBoundingClientRect();
            const onCargo =
                upEvent.clientX >= cargoRect.left &&
                upEvent.clientX <= cargoRect.right &&
                upEvent.clientY >= cargoRect.top &&
                upEvent.clientY <= cargoRect.bottom;

            if (onCargo) {
                placeBarrelOnShip(container, barrel, upEvent.clientX, upEvent.clientY);
            } else {
                const spawn = container.querySelector(".barrel-spawn-area");
                const spawnRect = spawn.getBoundingClientRect();
                const onSpawn =
                    upEvent.clientX >= spawnRect.left &&
                    upEvent.clientX <= spawnRect.right &&
                    upEvent.clientY >= spawnRect.top &&
                    upEvent.clientY <= spawnRect.bottom;
                if (onSpawn || barrel.parentElement === cargoArea) {
                    placeBarrelInSpawn(container, barrel);
                }
            }

            updateStats(container);
        };

        const cancelDrag = () => finishDrag({ clientX: -1, clientY: -1 });

        document.addEventListener("pointermove", moveGhost);
        document.addEventListener("pointerup", finishDrag);
        document.addEventListener("pointercancel", cancelDrag);
    });

    container.addEventListener("keydown", (event) => {
        const barrel = event.target.closest(".cargo-barrel");
        if (!barrel || (event.key !== "Enter" && event.key !== " ")) return;

        event.preventDefault();
        const onShip = barrel.closest(".ship-cargo-area");
        if (onShip) {
            placeBarrelInSpawn(container, barrel);
        } else {
            const cargoArea = container.querySelector(".ship-cargo-area");
            const index = getBarrelsOnShip(container).length;
            const rect = cargoArea.getBoundingClientRect();
            placeBarrelOnShip(
                container,
                barrel,
                rect.left + 30 + (index % 5) * 44,
                rect.top + 25 + Math.floor(index / 5) * 48
            );
        }
        updateStats(container);
    });
}

export function init({ container }) {
    loadStyles();
    container.innerHTML = `
        <div class="density-game">
            <section class="density-dashboard" aria-label="Density statistics">
                <div class="density-header">
                    <h2>Ship Cargo Monitor</h2>
                    <div id="density-status" class="density-status">No cargo</div>
                </div>
                <div class="density-stats">
                    <div class="density-stat">
                        <span>Cargo count</span>
                        <strong id="density-cargo-count">0</strong>
                    </div>
                    <div class="density-stat">
                        <span>Total mass</span>
                        <strong id="density-total-mass">0 kg</strong>
                    </div>
                    <div class="density-stat">
                        <span>Average density</span>
                        <strong id="density-average">--</strong>
                    </div>
                    <div class="density-stat">
                        <span>Safe limit</span>
                        <strong>700 kg</strong>
                    </div>
                </div>
            </section>

            <section class="density-world" aria-label="Ship loading area">
                <div class="density-sky"></div>
                <div class="density-instruction">Drag barrels onto the ship hull</div>
                <div class="density-water"></div>

                <div class="density-ship" aria-label="Cargo ship">
                    <div class="ship-deck">SCIENCE CARGO</div>
                    <div class="ship-hull"></div>
                    <div class="ship-cargo-area" aria-label="Ship cargo drop zone"></div>
                </div>

                <div class="barrel-spawn-area" aria-label="Available barrels">
                    <div class="spawn-label">AVAILABLE BARRELS</div>
                </div>
            </section>

            <div class="density-controls">
                <button id="add-barrel-btn" type="button">+ Add barrel</button>
                <button class="reset-game-btn" type="button">Reset game</button>
            </div>
        </div>
    `;

    const spawn = container.querySelector(".barrel-spawn-area");
    state = { barrelCount: 0 };

    const addBarrel = () => {
        const barrel = createBarrel(state.barrelCount);
        state.barrelCount += 1;
        spawn.appendChild(barrel);

    };

    for (let i = 0; i < 4; i += 1) addBarrel();

    container.querySelector("#add-barrel-btn").addEventListener("click", addBarrel);
    container.querySelector(".reset-game-btn").addEventListener("click", () => {
        container.querySelectorAll(".cargo-barrel").forEach((barrel) => barrel.remove());
        state.barrelCount = 0;
        for (let i = 0; i < 4; i += 1) addBarrel();
        updateStats(container);
    });

    enableDragging(container);
    updateStats(container);
}
