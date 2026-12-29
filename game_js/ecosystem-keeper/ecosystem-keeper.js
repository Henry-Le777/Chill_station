import { auth, db } from "../../js/firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.15.0/firebase-auth.js";
import {
    doc,
    getDoc,
    setDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.15.0/firebase-firestore.js";

const SAVE_KEY = "ecosystem-keeper-save";
const BEST_SCORE_KEY = "ecosystem-keeper-best-score";
const MAX_VALUE = 10;
const DISASTER_IDS = new Set([
    "dry-spell",
    "insect-bloom",
    "polluted-runoff",
    "flash-flood",
    "algal-bloom",
    "disease-outbreak",
    "invasive-fish",
    "cold-snap",
    "herbivore-boom",
    "tree-clearing",
    "wildfire",
    "pest-outbreak",
    "late-frost",
    "invasive-vines",
    "storm-damage"
]);

const HABITATS = [
    {
        id: "wetland",
        name: "Wetland",
        description: "Protect a marsh food web as conditions change.",
        icon: "🪷",
        waterLabel: "Water quality",
        targets: { plants: 7, herbivores: 5, predators: 3, water: 7 },
        starting: { plants: 7, herbivores: 5, predators: 3, water: 7 },
        scenery: {
            herbivores: ["🐟", "🐌", "🦆"],
            predators: ["🐸", "🦆", "🦅"],
            ground: "Marsh banks"
        },
        events: [
            ["dry-spell", "Dry spell", "A week without rain lowers the marsh water level.", { water: -2 }, "Water availability affects the plants at the base of the food web."],
            ["insect-bloom", "Insect bloom", "Warm weather brings a sudden increase in plant-eating insects.", { herbivores: 2 }, "More primary consumers can put extra pressure on producers."],
            ["nesting-season", "Nesting season", "More predator chicks hatch near the marsh.", { predators: 1 }, "Predators depend on prey for energy and can help keep prey populations in balance."],
            ["spring-growth", "Spring growth", "Longer days help native marsh plants grow.", { plants: 2 }, "Plants are producers: they capture energy and support the food web."],
            ["polluted-runoff", "Polluted runoff", "Runoff from nearby land lowers water quality.", { water: -2, plants: -1 }, "Pollution can affect several connected populations, not just one species."],
            ["community-cleanup", "Community cleanup", "Local volunteers remove litter from the water.", { water: 2 }, "Cleaner water improves habitat conditions for plants and animals."],
            ["flash-flood", "Flash flood", "Heavy rain floods nests and washes away some plants.", { water: 2, plants: -2, herbivores: -1 }, "Floods can bring water but also disturb organisms and their habitat."],
            ["algal-bloom", "Algal bloom", "Excess nutrients cause algae to spread and reduce oxygen.", { water: -2, herbivores: -1 }, "Nutrient pollution can reduce oxygen and stress aquatic life."],
            ["disease-outbreak", "Disease outbreak", "A contagious illness spreads through the frog population.", { predators: -2 }, "Disease can reduce one population and affect the predators or prey connected to it."],
            ["invasive-fish", "Invasive fish", "A non-native fish competes with local animals for food.", { herbivores: -2 }, "Invasive species can compete with native organisms and disrupt a food web."],
            ["cold-snap", "Cold snap", "A sudden freeze damages young plants and small animals.", { plants: -1, herbivores: -1 }, "Rapid environmental change can affect organisms with limited shelter."],
            ["marsh-restoration", "Marsh restoration", "A conservation crew restores a patch of native wetland.", { plants: 1, water: 1 }, "Restoring native habitat supports many species at once."]
        ].map(([id, name, description, changes, lesson]) => ({ id, name, description, changes, lesson }))
    },
    {
        id: "forest",
        name: "Forest",
        description: "Keep a woodland food web resilient through changing seasons.",
        icon: "🌲",
        waterLabel: "Soil moisture",
        targets: { plants: 8, herbivores: 4, predators: 2, water: 6 },
        starting: { plants: 8, herbivores: 4, predators: 2, water: 6 },
        scenery: {
            herbivores: ["🐇", "🦌", "🐿️"],
            predators: ["🦊", "🐺", "🦉"],
            ground: "Forest floor"
        },
        events: [
            ["dry-spell", "Dry spell", "A stretch of hot weather dries the forest soil.", { water: -2, plants: -1 }, "Low soil moisture can limit plant growth and reduce food for herbivores."],
            ["seed-rich-autumn", "Seed-rich autumn", "Trees produce an unusually large crop of seeds.", { plants: 2 }, "More producers can provide extra food and shelter for other organisms."],
            ["herbivore-boom", "Herbivore boom", "A mild winter helps plant-eating animals survive.", { herbivores: 2 }, "When herbivore numbers rise, plants may be eaten faster than they recover."],
            ["predator-denning", "Predator denning", "A successful breeding season adds predators to the forest.", { predators: 1 }, "Predators rely on prey, and their presence can help regulate prey populations."],
            ["tree-clearing", "Tree clearing", "A patch of woodland is cleared for a new road.", { plants: -2, water: -1 }, "Habitat loss removes food and shelter, affecting connected populations."],
            ["steady-rain", "Steady rain", "Gentle rain replenishes the forest soil.", { water: 2, plants: 1 }, "Water supports plant growth, the energy base of this ecosystem."],
            ["wildfire", "Wildfire", "A fast-moving fire burns through part of the forest.", { plants: -3, herbivores: -1, water: -1 }, "Wildfires can destroy habitat, although healthy ecosystems may recover over time."],
            ["pest-outbreak", "Pest outbreak", "A beetle outbreak damages many trees.", { plants: -2 }, "A rapid change to producers can affect every consumer in the food web."],
            ["late-frost", "Late frost", "An unexpected frost damages new growth and young animals.", { plants: -2, herbivores: -1 }, "Seasonal timing matters: frost can harm organisms that have already begun growing."],
            ["disease-outbreak", "Disease outbreak", "A disease spreads among the forest herbivores.", { herbivores: -2 }, "Disease changes prey availability and can later affect predator populations."],
            ["invasive-vines", "Invasive vines", "An introduced vine crowds out native plants.", { plants: -2, water: -1 }, "Invasive species can outcompete native producers and change habitat structure."],
            ["storm-damage", "Windstorm", "Strong winds break branches and expose animal nests.", { plants: -1, herbivores: -1 }, "Storms can change shelter and food availability across a habitat."],
            ["reforestation", "Reforestation", "A community plants native trees in a cleared area.", { plants: 2, water: 1 }, "Native plant restoration rebuilds habitat and food sources."]
        ].map(([id, name, description, changes, lesson]) => ({ id, name, description, changes, lesson }))
    }
];

const ACTIONS = [
    {
        id: "restore-plants",
        title: "Replant native species",
        effect: "Native plants +2",
        icon: "🌱",
        changes: { plants: 2 },
        lesson: "Native plants are producers. They capture energy from sunlight and provide food and shelter."
    },
    {
        id: "clean-water",
        title: "Restore water and soil",
        effect: "Habitat health +2",
        icon: "💧",
        changes: { water: 2 },
        lesson: "Clean water and healthy soil support producers and the animals that depend on them."
    },
    {
        id: "protect-predators",
        title: "Protect predator habitat",
        effect: "Predators +1",
        icon: "🦉",
        changes: { predators: 1 },
        lesson: "Predators help regulate herbivore populations, which can reduce overgrazing."
    },
    {
        id: "wildlife-corridor",
        title: "Build a wildlife corridor",
        effect: "Herbivores +1, predators +1",
        icon: "🌉",
        changes: { herbivores: 1, predators: 1 },
        lesson: "Connected habitats let animals move to find food, water, mates, and shelter."
    },
    {
        id: "remove-invasive",
        title: "Remove invasive species",
        effect: "Native plants +1, herbivores −1",
        icon: "🧤",
        changes: { plants: 1, herbivores: -1 },
        lesson: "Removing invasive organisms can give native species more resources, but food-web changes can affect consumers."
    },
    {
        id: "pollution-controls",
        title: "Add pollution controls",
        effect: "Habitat health +1, native plants +1",
        icon: "♻️",
        changes: { water: 1, plants: 1 },
        lesson: "Reducing pollution helps protect abiotic conditions and the organisms that rely on them."
    },
    {
        id: "prey-refuge",
        title: "Create a prey refuge",
        effect: "Herbivores +2",
        icon: "🪺",
        changes: { herbivores: 2 },
        lesson: "Safe nesting and feeding areas can help prey populations recover and maintain food for predators."
    },
    {
        id: "sustainable-harvest",
        title: "Set sustainable harvest limits",
        effect: "Herbivores −1, habitat health +1",
        icon: "📋",
        changes: { herbivores: -1, water: 1 },
        lesson: "Managing human use can reduce pressure on wildlife and give habitats time to recover."
    },
    {
        id: "wildlife-rescue",
        title: "Rescue displaced animals",
        effect: "Herbivores +1, predators +1",
        icon: "🩺",
        changes: { herbivores: 1, predators: 1 },
        lesson: "Rescue can help animals after habitat disturbance, while long-term recovery depends on a healthy habitat."
    },
    {
        id: "habitat-monitoring",
        title: "Monitor the food web",
        effect: "Habitat health +1",
        icon: "🔎",
        changes: { water: 1 },
        lesson: "Monitoring helps conservationists notice population changes early and choose evidence-based actions."
    }
];

const STAT_INFO = {
    plants: { label: "Native plants", role: "Producers", icon: "🌿" },
    herbivores: { label: "Herbivores", role: "Primary consumers", icon: "🐇" },
    predators: { label: "Predators", role: "Secondary consumers", icon: "🦊" },
    water: { label: "Habitat health", role: "Abiotic factor", icon: "💧" }
};

function loadStyles() {
    const href = "./game_js/ecosystem-keeper/ecosystem-keeper.css";
    if (document.querySelector(`link[href="${href}"]`)) return;

    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
}

function getHabitat(id) {
    return HABITATS.find(habitat => habitat.id === id) || null;
}

function getEvent(habitat, id) {
    return habitat.events.find(event => event.id === id) || null;
}

function getAction(id) {
    return ACTIONS.find(action => action.id === id) || null;
}

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);
}

function changePopulation(state, population, amount) {
    state.populations[population] = Math.max(
        0,
        Math.min(MAX_VALUE, state.populations[population] + amount)
    );
}

function calculateStability(state) {
    const habitat = getHabitat(state.habitatId);
    const stats = Object.keys(habitat.targets);
    const totalFitness = stats.reduce((total, stat) => {
        const difference = Math.abs(state.populations[stat] - habitat.targets[stat]);
        return total + Math.max(0, 100 - difference * 20);
    }, 0);

    return Math.round(totalFitness / stats.length);
}

function hashSeed(value) {
    let hash = 2166136261;
    for (let index = 0; index < value.length; index += 1) {
        hash ^= value.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
}

function createSeededRandom(seed) {
    let value = hashSeed(String(seed));
    return () => {
        value = (value + 0x6D2B79F5) | 0;
        let result = value;
        result = Math.imul(result ^ (result >>> 15), result | 1);
        result ^= result + Math.imul(result ^ (result >>> 7), result | 61);
        return ((result ^ (result >>> 14)) >>> 0) / 4294967296;
    };
}

function createScenePositions(count, seed, { minX, maxX, minY, maxY }) {
    if (count === 0) return [];

    const random = createSeededRandom(seed);
    const columns = 5;
    const rows = 2;
    const xSpacing = (maxX - minX) / columns;
    const positions = Array.from({ length: columns * rows }, (_, index) => {
        const row = Math.floor(index / columns);
        const column = index % columns;
        return {
            x: minX + (column + 0.5) * xSpacing + (random() - 0.5) * 0.6,
            y: (row === 0 ? minY : maxY) + (random() - 0.5) * 0.4
        };
    });

    for (let index = positions.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(random() * (index + 1));
        [positions[index], positions[swapIndex]] = [positions[swapIndex], positions[index]];
    }

    return positions.slice(0, count);
}

function validState(value) {
    if (!value || typeof value !== "object" || !getHabitat(value.habitatId)) return false;
    if (!value.populations || !["plants", "herbivores", "predators", "water"].every(key =>
        Number.isInteger(value.populations[key]) &&
        value.populations[key] >= 0 &&
        value.populations[key] <= MAX_VALUE
    )) return false;
    if (!Number.isSafeInteger(value.turnsPlayed) || value.turnsPlayed < 0) return false;
    if (!Number.isFinite(value.bestBalance) || value.bestBalance < 0 || value.bestBalance > 100) return false;
    if (value.sceneSeed !== undefined &&
        (!Number.isSafeInteger(value.sceneSeed) || value.sceneSeed < 0 || value.sceneSeed > 0xFFFFFFFF)) return false;
    if (value.phase !== "decision" && value.phase !== "report") return false;

    const habitat = getHabitat(value.habitatId);
    if (value.phase === "decision" && !getEvent(habitat, value.currentEventId)) return false;
    if (value.phase === "decision" &&
        value.currentDecisionIds !== undefined &&
        (!Array.isArray(value.currentDecisionIds) ||
        value.currentDecisionIds.length !== 3 ||
        new Set(value.currentDecisionIds).size !== 3 ||
        !value.currentDecisionIds.every(id => getAction(id)))) return false;
    if (value.phase === "report" &&
        (!getEvent(habitat, value.lastEventId) ||
        !getAction(value.lastActionId) ||
        !Array.isArray(value.movementNotes) ||
        value.movementNotes.length > 10 ||
        !value.movementNotes.every(note => typeof note === "string") ||
        (value.lastTimeOfDay !== undefined && !["day", "night"].includes(value.lastTimeOfDay)))) return false;

    return true;
}

function createState(habitat) {
    let bestBalance = 0;
    try {
        bestBalance = Number(localStorage.getItem(BEST_SCORE_KEY)) || 0;
    } catch (error) {
        console.error("Ecosystem Keeper score read failed:", error);
    }

    return {
        habitatId: habitat.id,
        sceneSeed: Math.floor(Math.random() * 0x100000000),
        populations: { ...habitat.starting },
        turnsPlayed: 0,
        phase: "decision",
        currentEventId: randomDisaster(habitat).id,
        currentDecisionIds: randomDecisionIds(),
        lastEventId: null,
        lastActionId: null,
        movementNotes: [],
        lastTimeOfDay: null,
        bestBalance
    };
}

function cloneState(state) {
    return {
        ...state,
        populations: { ...state.populations },
        currentDecisionIds: [...(state.currentDecisionIds || [])],
        movementNotes: [...state.movementNotes]
    };
}

function normalizeState(state) {
    const normalized = cloneState(state);
    if (normalized.sceneSeed === undefined) {
        normalized.sceneSeed = hashSeed([
            normalized.habitatId,
            normalized.turnsPlayed,
            normalized.currentEventId,
            normalized.lastEventId,
            normalized.lastActionId
        ].join("|"));
    }
    if (normalized.phase === "decision") {
        const habitat = getHabitat(normalized.habitatId);
        if (!DISASTER_IDS.has(normalized.currentEventId)) {
            normalized.currentEventId = randomDisaster(habitat).id;
        }
        if (!Array.isArray(normalized.currentDecisionIds) ||
            normalized.currentDecisionIds.length !== 3 ||
            new Set(normalized.currentDecisionIds).size !== 3 ||
            !normalized.currentDecisionIds.every(id => getAction(id))) {
            normalized.currentDecisionIds = randomDecisionIds();
        }
    } else if (!normalized.lastTimeOfDay) {
        normalized.lastTimeOfDay = Math.max(0, normalized.turnsPlayed - 1) % 2 === 0 ? "day" : "night";
    }
    return normalized;
}

function localSaveKey(userId = null) {
    return userId ? `${SAVE_KEY}:${userId}` : SAVE_KEY;
}

function readLocalSave(userId = null) {
    try {
        const raw = localStorage.getItem(localSaveKey(userId));
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return validState(parsed) ? normalizeState(parsed) : null;
    } catch (error) {
        console.error("Ecosystem Keeper local save read failed:", error);
        return null;
    }
}

function setSaveStatus(container, message, status = "info") {
    const element = container.querySelector(".ecosystem-save-status");
    if (!element) return;
    element.textContent = message;
    element.dataset.status = status;
}

async function loadCloudSave(user) {
    const userRef = doc(db, "users", user.uid);
    const snapshot = await getDoc(userRef);
    if (!snapshot.exists()) return null;

    const saved = snapshot.data().ecosystemKeeper;
    if (!saved) return null;
    if (!validState(saved)) {
        throw new Error("The saved Ecosystem Keeper data is invalid.");
    }
    return normalizeState(saved);
}

async function saveState(container, state) {
    const copy = cloneState(state);
    let localSaved = false;
    try {
        localStorage.setItem(localSaveKey(currentUser?.uid), JSON.stringify(copy));
        localStorage.setItem(`${BEST_SCORE_KEY}:${currentUser?.uid || "guest"}`, String(copy.bestBalance));
        localSaved = true;
    } catch (error) {
        console.error("Ecosystem Keeper local save failed:", error);
    }

    if (!currentUser) {
        setSaveStatus(
            container,
            localSaved
                ? "Saved on this device. Sign in to sync your habitat to your account."
                : "Could not save to this device. Check browser storage settings.",
            localSaved ? "local" : "error"
        );
        return;
    }

    setSaveStatus(container, "Saving to your account…", "saving");
    try {
        await setDoc(doc(db, "users", currentUser.uid), {
            ecosystemKeeper: copy,
            ecosystemKeeperUpdatedAt: serverTimestamp()
        }, { merge: true });
        setSaveStatus(container, "Habitat saved to your account.", "saved");
    } catch (error) {
        console.error("Ecosystem Keeper cloud save failed:", error);
        setSaveStatus(
            container,
            localSaved
                ? "Cloud save failed. Your latest habitat is saved on this device; check your connection and Firestore rules."
                : "Cloud and device saves failed. Check your connection, browser storage, and Firestore rules.",
            "error"
        );
    }
}

function randomDisaster(habitat) {
    const disasters = habitat.events.filter(event => DISASTER_IDS.has(event.id));
    return disasters[Math.floor(Math.random() * disasters.length)];
}

function shuffled(items) {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
}

function randomDecisionIds() {
    return shuffled(ACTIONS).slice(0, 3).map(action => action.id);
}

function getTurnTime(state) {
    if (state.phase === "report" && state.lastTimeOfDay) return state.lastTimeOfDay;
    return state.turnsPlayed % 2 === 0 ? "day" : "night";
}

function renderShell(container, content) {
    container.innerHTML = `
        <div class="ecosystem-game">
            <header class="ecosystem-heading">
                <div>
                    <p class="ecosystem-kicker">GRADE 8–9 SCIENCE · ECOSYSTEMS</p>
                    <h2>Ecosystem Keeper</h2>
                </div>
                <div class="ecosystem-score">🌿 Habitat balance <strong data-stability>—</strong></div>
            </header>
            <p class="ecosystem-save-status" role="status" aria-live="polite"></p>
            ${content}
        </div>
    `;
}

function renderIntro(container, onStartHabitat, state) {
    const savedHabitat = state && getHabitat(state.habitatId);
    renderShell(container, `
        <section class="ecosystem-card ecosystem-intro">
            <span class="ecosystem-hero-icon" aria-hidden="true">🌎</span>
            <h3>Keep the food web in balance</h3>
            <p>Choose a habitat, respond to new conditions every turn, and watch the ecosystem change as you act. There is no final round: keep playing and learning.</p>
            <p class="ecosystem-food-chain">Energy flows from sunlight → plants → herbivores → predators.</p>
            ${savedHabitat ? `
                <div class="ecosystem-resume">
                    <span>Saved habitat: <strong>${escapeHTML(savedHabitat.name)}</strong>, season ${state.turnsPlayed + 1}</span>
                    <button class="ecosystem-primary ecosystem-resume-button" type="button">Continue habitat</button>
                </div>
            ` : ""}
            <p class="ecosystem-best">Personal best: <strong>${state ? state.bestBalance : 0}%</strong></p>
            <h4>${savedHabitat ? "Start a different habitat" : "Choose a habitat"}</h4>
            <div class="ecosystem-habitat-options"></div>
        </section>
    `);

    setSaveStatus(
        container,
        currentUser
            ? "Your habitat syncs to your signed-in account."
            : "Playing as a guest? Progress is saved on this device. Sign in to sync it to your account.",
        currentUser ? "saved" : "local"
    );

    if (state) {
        container.querySelector(".ecosystem-resume-button")
            ?.addEventListener("click", () => renderSavedState(container, state));
    }

    const habitatOptions = container.querySelector(".ecosystem-habitat-options");
    HABITATS.forEach(habitat => {
        const button = document.createElement("button");
        button.className = "ecosystem-habitat-button";
        button.type = "button";
        button.innerHTML = `
            <span class="ecosystem-habitat-icon" aria-hidden="true">${habitat.icon}</span>
            <span><strong>${habitat.name}</strong><small>${habitat.description}</small></span>
            <span class="ecosystem-arrow" aria-hidden="true">→</span>
        `;
        button.addEventListener("click", () => onStartHabitat(habitat));
        habitatOptions.appendChild(button);
    });
}

function renderSavedState(container, state) {
    if (state.phase === "report") {
        renderTurnReport(container, state);
    } else {
        renderTurn(container, state);
    }
}

function renderStats(state) {
    const statEntries = Object.entries(STAT_INFO);

    return `
        <div class="ecosystem-stats" aria-label="Habitat populations and conditions">
            ${statEntries.map(([key, info]) => {
                const value = state.populations[key];
                return `
                    <article class="ecosystem-stat">
                        <div class="ecosystem-stat-heading">
                            <span aria-hidden="true">${info.icon}</span>
                            <span>${info.label}</span>
                        </div>
                        <strong>${value}<small> / ${MAX_VALUE}</small></strong>
                        <div class="ecosystem-stat-meter" role="meter" aria-label="${info.label}" aria-valuemin="0" aria-valuemax="${MAX_VALUE}" aria-valuenow="${value}">
                            <span style="width: ${value * 10}%"></span>
                        </div>
                        <span class="ecosystem-stat-role">${key === "water" ? escapeHTML(getHabitat(state.habitatId).waterLabel) : info.role}</span>
                    </article>
                `;
            }).join("")}
        </div>
    `;
}

function renderHabitatScene(state, event = null) {
    const habitat = getHabitat(state.habitatId);
    const timeOfDay = getTurnTime(state);
    const isNight = timeOfDay === "night";
    const herbivoreCount = Math.min(3, Math.ceil(state.populations.herbivores / 4));
    const predatorCount = Math.min(3, Math.ceil(state.populations.predators / 4));
    const outsidePredatorCount = isNight ? predatorCount : 0;
    const waterLevel = Math.max(0, Math.min(50, (state.populations.water - 1) * 5.5));
    const sceneSeed = [
        state.sceneSeed,
        state.turnsPlayed,
        state.phase,
        state.currentEventId || state.lastEventId,
        state.lastActionId
    ].join(":");
    const herbivorePositions = createScenePositions(herbivoreCount, `${sceneSeed}:herbivores`, {
        minX: 7,
        maxX: 68,
        minY: 64,
        maxY: 75
    });
    const predatorPositions = createScenePositions(outsidePredatorCount, `${sceneSeed}:predators`, {
        minX: 8,
        maxX: 68,
        minY: 39,
        maxY: 50
    });
    const renderAnimalButtons = (population, count, className, label, positions, insideDen = false) => Array.from({ length: count }, (_, index) => `
        <button
            class="ecosystem-scene-organism ecosystem-animal ${className}"
            type="button"
            data-organism="${population}"
            style="${insideDen ? "" : `left: ${positions[index].x}%; top: ${positions[index].y}%;` } animation-delay: ${index * -0.7}s"
            aria-label="${label}. Click to learn more"
        >${habitat.scenery[population][index % habitat.scenery[population].length]}</button>
    `).join("");
    const habitatBackground = habitat.id === "forest"
        ? `<span class="ecosystem-background-tree tree-1">🌲</span><span class="ecosystem-background-tree tree-2">🌲</span><span class="ecosystem-background-tree tree-3">🌳</span><span class="ecosystem-background-tree tree-4">🌲</span><span class="ecosystem-background-tree tree-5">🌳</span>`
        : `<span class="ecosystem-background-reed reed-1">🌾</span><span class="ecosystem-background-reed reed-2">🌾</span><span class="ecosystem-background-reed reed-3">🌾</span><span class="ecosystem-background-lily lily-1">🪷</span><span class="ecosystem-background-lily lily-2">🪷</span>`;

    return `
        <section class="ecosystem-habitat" data-habitat="${habitat.id}" data-time="${timeOfDay}" data-event="${event?.id || ""}" data-action="${state.lastActionId || ""}" aria-label="${habitat.name} live habitat at ${timeOfDay}">
            <div class="ecosystem-scene-sky">
                <span class="ecosystem-scene-sun" aria-hidden="true"></span>
                <span class="ecosystem-scene-moon" aria-hidden="true">☾</span>
                <span class="ecosystem-scene-stars" aria-hidden="true"></span>
            </div>
            <div class="ecosystem-scene-hills" aria-hidden="true"></div>
            <div class="ecosystem-scene-ground">
                <span class="ecosystem-ground-label">${habitat.scenery.ground}</span>
            </div>
            <div class="ecosystem-scene-water" style="height: ${habitat.id === "wetland" ? waterLevel : Math.min(12, waterLevel * 0.3)}%"></div>
            <div class="ecosystem-scene-background ecosystem-scene-background-${habitat.id}" aria-hidden="true">${habitatBackground}</div>
            <div class="ecosystem-scene-animals" aria-label="Showing ${herbivoreCount} of ${state.populations.herbivores} herbivores and ${predatorCount} of ${state.populations.predators} predators">
                ${renderAnimalButtons("herbivores", herbivoreCount, "ecosystem-herbivore", "Herbivore, primary consumer", herbivorePositions)}
                ${isNight ? renderAnimalButtons("predators", outsidePredatorCount, "ecosystem-predator", "Carnivore outside at night", predatorPositions) : ""}
            </div>
            ${!isNight && predatorCount > 0 ? `
                <div class="ecosystem-carnivore-den" aria-label="Showing ${predatorCount} of ${state.populations.predators} carnivores resting in shelter during the day">
                    <span class="ecosystem-den-label" aria-hidden="true">🪵 ${predatorCount} resting</span>
                    <div class="ecosystem-den-animals">
                        ${renderAnimalButtons("predators", predatorCount, "ecosystem-predator ecosystem-resting-carnivore", "Carnivore resting in its daytime shelter", [], true)}
                    </div>
                </div>
            ` : ""}
            <div class="ecosystem-scene-overlay">
                <strong>${habitat.icon} ${habitat.name}</strong>
                <span class="ecosystem-time-label">${isNight
                    ? (predatorCount > 0 ? "🌙 Night · carnivores are outside" : "🌙 Night · no carnivores present")
                    : (predatorCount > 0 ? "☀️ Day · carnivores shelter" : "☀️ Day · no carnivores present")}</span>
                <span>${event ? escapeHTML(event.name) : `${state.populations.herbivores} herbivores · ${state.populations.predators} predators`}</span>
            </div>
        </section>
        <p class="ecosystem-scene-inspector" role="status" aria-live="polite">Click an animal to inspect its role in the food web.</p>
    `;
}

function setupSceneInteraction(container, state) {
    const inspector = container.querySelector(".ecosystem-scene-inspector");
    const descriptions = {
        herbivores: "Herbivores are primary consumers: they eat plants and provide food for predators.",
        predators: "Carnivores are predators. They rest in shelter during the day and may hunt outside at night."
    };

    container.querySelectorAll(".ecosystem-scene-organism").forEach(organism => {
        organism.addEventListener("click", () => {
            const population = organism.dataset.organism;
            const count = state.populations[population];
            const label = STAT_INFO[population].label;
            inspector.textContent = `${label}: ${count} / ${MAX_VALUE}. ${descriptions[population]}`;
        });
    });
}

function renderTurn(container, state) {
    const habitat = getHabitat(state.habitatId);
    const event = getEvent(habitat, state.currentEventId);
    const turnTime = getTurnTime(state);
    const stability = calculateStability(state);

    renderShell(container, `
        <div class="ecosystem-turn-info">
            <span>${habitat.icon} ${habitat.name}</span>
            <span>Season ${state.turnsPlayed + 1} · ${turnTime === "night" ? "Night" : "Day"}</span>
        </div>
        ${renderHabitatScene(state, event)}
        ${renderStats(state)}
        <section class="ecosystem-event">
            <span class="ecosystem-event-label">${turnTime === "night" ? "TONIGHT'S DISASTER" : "TODAY'S DISASTER"}</span>
            <h3>${escapeHTML(event.name)}</h3>
            <p>${escapeHTML(event.description)}</p>
        </section>
        <section class="ecosystem-action-section" aria-labelledby="ecosystem-action-title">
            <div>
                <h3 id="ecosystem-action-title">Choose 1 of 3 conservation decisions</h3>
                <p>Each disaster gives you three choices. Your decision changes the habitat.</p>
            </div>
            <div class="ecosystem-action-options"></div>
        </section>
        <button class="ecosystem-secondary ecosystem-home-button" type="button">Save and change habitat</button>
    `);

    container.querySelector("[data-stability]").textContent = `${stability}%`;
    setupSceneInteraction(container, state);

    const actionOptions = container.querySelector(".ecosystem-action-options");
    state.currentDecisionIds.map(getAction).forEach(action => {
        const button = document.createElement("button");
        button.className = "ecosystem-action-button";
        button.type = "button";
        button.innerHTML = `
            <span class="ecosystem-action-icon" aria-hidden="true">${action.icon}</span>
            <span><strong>${action.title}</strong><small>${action.effect}</small></span>
        `;
        button.addEventListener("click", () => resolveTurn(container, state, action, event));
        actionOptions.appendChild(button);
    });

    container.querySelector(".ecosystem-home-button")?.addEventListener("click", () => {
        renderIntro(container, habitat => startHabitat(container, habitat), state);
    });
}

function simulateFoodWeb(state, before, timeOfDay) {
    const notes = [];
    const populations = state.populations;

    if (populations.water <= 3) {
        changePopulation(state, "plants", -1);
        notes.push("Low water or soil moisture slowed producer growth.");
    } else if (populations.water >= 7 && populations.plants < MAX_VALUE) {
        changePopulation(state, "plants", 1);
        notes.push("Healthy habitat conditions helped producers regrow.");
    }

    if (populations.plants >= 7 && populations.herbivores < MAX_VALUE) {
        changePopulation(state, "herbivores", 1);
        notes.push("More plant food supported primary consumers.");
    } else if (populations.plants <= 3 && populations.herbivores > 0) {
        changePopulation(state, "herbivores", -1);
        notes.push("A shortage of producers left less food for herbivores.");
    }

    if (
        timeOfDay === "day" &&
        populations.herbivores >= populations.predators + 2 &&
        populations.predators < MAX_VALUE
    ) {
        changePopulation(state, "predators", 1);
        notes.push("Abundant prey supported predator numbers.");
    }

    if (timeOfDay === "night" && populations.predators > 0 && populations.herbivores > 0) {
        changePopulation(state, "herbivores", -1);
        notes.push("Carnivores left shelter to hunt at night, reducing herbivore numbers.");
    } else if (timeOfDay === "day" && populations.predators > 0) {
        notes.push("Carnivores rested in shelter during daylight.");
    }

    if (populations.herbivores >= 8 && populations.plants > 0) {
        changePopulation(state, "plants", -1);
        notes.push("Many herbivores increased grazing pressure on plants.");
    }

    if (state.populations.herbivores < before.herbivores) {
        notes.push("Some herbivores moved to find more food or shelter.");
    } else if (state.populations.herbivores > before.herbivores) {
        notes.push("Herbivores moved into areas with more food and shelter.");
    }

    if (state.populations.predators < before.predators) {
        notes.push("Predators moved on as prey became harder to find.");
    } else if (state.populations.predators > before.predators) {
        notes.push("Predators followed prey into the recovering habitat.");
    }

    if (state.populations.plants < before.plants) {
        notes.push("The green cover thinned where plants were lost.");
    } else if (state.populations.plants > before.plants) {
        notes.push("New growth spread across the habitat.");
    }

    return notes;
}

async function resolveTurn(container, state, action, event) {
    const before = { ...state.populations };
    const timeOfDay = getTurnTime(state);
    container.querySelectorAll(".ecosystem-action-button").forEach(button => {
        button.disabled = true;
    });

    Object.entries(action.changes).forEach(([population, amount]) => {
        changePopulation(state, population, amount);
    });
    Object.entries(event.changes).forEach(([population, amount]) => {
        changePopulation(state, population, amount);
    });

    state.turnsPlayed += 1;
    state.bestBalance = Math.max(state.bestBalance, calculateStability(state));
    state.phase = "report";
    state.lastEventId = event.id;
    state.lastActionId = action.id;
    state.currentEventId = null;
    state.currentDecisionIds = [];
    state.lastTimeOfDay = timeOfDay;
    state.movementNotes = simulateFoodWeb(state, before, timeOfDay);

    renderTurnReport(container, state);
    await saveState(container, state);
}

function renderTurnReport(container, state) {
    const habitat = getHabitat(state.habitatId);
    const event = getEvent(habitat, state.lastEventId);
    const action = getAction(state.lastActionId);
    const timeOfDay = getTurnTime(state);
    const stability = calculateStability(state);

    renderShell(container, `
        <div class="ecosystem-turn-info">
            <span>${habitat.icon} ${habitat.name}</span>
            <span>Season ${state.turnsPlayed} complete · ${timeOfDay === "night" ? "Night" : "Day"} · next season is ready</span>
        </div>
        ${renderHabitatScene(state, event)}
        <section class="ecosystem-event">
            <span class="ecosystem-event-label">${timeOfDay === "night" ? "TONIGHT'S DISASTER" : "TODAY'S DISASTER"}</span>
            <h3>${escapeHTML(event.name)}</h3>
            <p>${escapeHTML(event.description)}</p>
        </section>
        ${renderStats(state)}
        <section class="ecosystem-feedback" role="status">
            <p class="ecosystem-event-label">HOW THE HABITAT RESPONDED</p>
            <h3>${escapeHTML(event.name)}</h3>
            <p>You chose: <strong>${escapeHTML(action.title)}</strong></p>
            <p>${escapeHTML(action.lesson)}</p>
            <p>${escapeHTML(event.lesson)}</p>
            <ul>${state.movementNotes.map(note => `<li>${escapeHTML(note)}</li>`).join("") || "<li>Populations stayed steady this season.</li>"}</ul>
        </section>
        <div class="ecosystem-loop-actions">
            <button class="ecosystem-primary ecosystem-next" type="button">Continue to next season →</button>
            <button class="ecosystem-secondary ecosystem-home-button" type="button">Save and change habitat</button>
        </div>
    `);

    container.querySelector("[data-stability]").textContent = `${stability}%`;
    setupSceneInteraction(container, state);
    container.querySelector(".ecosystem-next").addEventListener("click", async () => {
        state.phase = "decision";
        state.currentEventId = randomDisaster(habitat).id;
        state.currentDecisionIds = randomDecisionIds();
        state.lastEventId = null;
        state.lastActionId = null;
        state.lastTimeOfDay = null;
        state.movementNotes = [];
        renderTurn(container, state);
        await saveState(container, state);
    });
    container.querySelector(".ecosystem-home-button").addEventListener("click", () => {
        renderIntro(container, habitat => startHabitat(container, habitat), state);
    });
}

function renderAccountChoice(container, localState, cloudState) {
    const habitat = cloudState ? getHabitat(cloudState.habitatId) : null;
    const localHabitat = localState ? getHabitat(localState.habitatId) : null;
    renderShell(container, `
        <section class="ecosystem-card ecosystem-account-choice">
            <span class="ecosystem-hero-icon" aria-hidden="true">☁️</span>
            <h3>${cloudState ? "A saved habitat is already in this account" : "Choose where to continue"}</h3>
            <p>${cloudState
                ? "Choose which habitat to continue. Keeping this device's habitat will replace the saved account habitat."
                : "This device has a habitat from another sign-in. Choose whether to add it to this account or start a separate habitat."
            }</p>
            ${cloudState ? `
                <div class="ecosystem-resume">
                    <span>Account: <strong>${escapeHTML(habitat.name)}</strong>, season ${cloudState.turnsPlayed + 1}</span>
                    <button class="ecosystem-primary ecosystem-cloud-choice" type="button">Load account habitat</button>
                </div>
            ` : ""}
            ${localState ? `
                <div class="ecosystem-resume">
                    <span>This device: <strong>${escapeHTML(localHabitat.name)}</strong>, season ${localState.turnsPlayed + 1}</span>
                    <button class="ecosystem-secondary ecosystem-local-choice" type="button">${cloudState ? "Keep this habitat" : "Save this habitat to my account"}</button>
                </div>
            ` : ""}
            ${!cloudState ? `<button class="ecosystem-secondary ecosystem-fresh-choice" type="button">Start a new habitat</button>` : ""}
        </section>
    `);
    container.querySelector(".ecosystem-cloud-choice")?.addEventListener("click", () => {
        activeState = cloudState;
        activeOwnerUid = currentUser?.uid || null;
        renderSavedState(container, activeState);
        setSaveStatus(container, "Your habitat was loaded from your account.", "saved");
    });
    container.querySelector(".ecosystem-local-choice")?.addEventListener("click", async () => {
        activeState = localState;
        activeOwnerUid = currentUser?.uid || null;
        renderSavedState(container, activeState);
        setSaveStatus(container, "Syncing this habitat to your account.", "saving");
        await saveState(container, activeState);
    });
    container.querySelector(".ecosystem-fresh-choice")?.addEventListener("click", () => {
        activeState = null;
        activeOwnerUid = currentUser?.uid || null;
        renderIntro(container, habitat => startHabitat(container, habitat), null);
        setSaveStatus(container, "Choose a habitat to start a separate account save.", "saved");
    });
}

let activeState = null;
let currentUser = null;
let activeOwnerUid = null;
let activeContainer = null;
let authResolved = false;

async function startHabitat(container, habitat) {
    activeState = createState(habitat);
    activeOwnerUid = currentUser?.uid || null;
    renderTurn(container, activeState);
    await saveState(container, activeState);
}

async function initializeUser(container, user) {
    currentUser = user;
    let cloudState = null;
    let cloudError = null;

    if (user) {
        try {
            cloudState = await loadCloudSave(user);
        } catch (error) {
            cloudError = error;
            console.error("Ecosystem Keeper cloud load failed:", error);
        }
    }

    const localState = readLocalSave(user?.uid || null);
    activeState = cloudState || localState;
    activeOwnerUid = activeState && user ? user.uid : null;
    authResolved = true;

    if (activeState && user && !cloudState && !cloudError) {
        await saveState(container, activeState);
    }

    if (activeState) {
        renderSavedState(container, activeState);
        if (cloudError) {
            setSaveStatus(container, "Could not load your cloud save. Your device save is shown; check Firestore permissions or connection.", "error");
        } else if (!user) {
            setSaveStatus(container, "Saved on this device. Sign in to sync your habitat to your account.", "local");
        } else if (cloudState) {
            setSaveStatus(container, "Your habitat was loaded from your account.", "saved");
        }
    } else {
        renderIntro(container, habitat => startHabitat(container, habitat), null);
        if (cloudError) {
            setSaveStatus(container, "Could not check your cloud save. You can still play; progress will save on this device.", "error");
        }
    }
}

async function handleUserChange(container, user) {
    const previousUser = currentUser;
    currentUser = user;

    if (!user) {
        activeState = readLocalSave();
        activeOwnerUid = null;
        if (activeState) renderSavedState(container, activeState);
        else renderIntro(container, habitat => startHabitat(container, habitat), null);
        setSaveStatus(container, "Signed out. Guest progress is kept separately on this device.", "local");
        return;
    }

    try {
        const cloudState = await loadCloudSave(user);
        const userLocalState = readLocalSave(user.uid);

        if (previousUser?.uid !== user.uid && activeState && activeOwnerUid !== user.uid) {
            renderAccountChoice(container, activeState, cloudState);
            return;
        }
        if (cloudState) {
            activeState = cloudState;
            activeOwnerUid = user.uid;
            renderSavedState(container, activeState);
            setSaveStatus(container, "Your habitat was loaded from your account.", "saved");
        } else if (userLocalState) {
            activeState = userLocalState;
            activeOwnerUid = user.uid;
            renderSavedState(container, activeState);
            await saveState(container, activeState);
        } else if (activeState) {
            activeOwnerUid = user.uid;
            await saveState(container, activeState);
        } else {
            renderIntro(container, habitat => startHabitat(container, habitat), null);
            setSaveStatus(container, "Signed in. Your habitat will save to your account.", "saved");
        }
    } catch (error) {
        console.error("Ecosystem Keeper account sync failed:", error);
        if (activeState) {
            setSaveStatus(container, "Could not load account data. Your current device habitat is unchanged.", "error");
        } else {
            renderIntro(container, habitat => startHabitat(container, habitat), null);
            setSaveStatus(container, "Could not reach your account. You can still play and save on this device.", "error");
        }
    }
}

export function init({ container }) {
    loadStyles();
    activeContainer = container;
    renderShell(container, "<section class=\"ecosystem-card\"><p>Loading saved habitat…</p></section>");

    onAuthStateChanged(auth, user => {
        if (!authResolved) {
            void initializeUser(activeContainer, user);
            return;
        }
        if (user?.uid !== currentUser?.uid) {
            void handleUserChange(activeContainer, user);
        }
    }, error => {
        console.error("Ecosystem Keeper authentication state failed:", error);
        authResolved = true;
        activeState = readLocalSave(currentUser?.uid || null);
        activeOwnerUid = activeState && currentUser ? currentUser.uid : null;
        if (activeState) renderSavedState(activeContainer, activeState);
        else renderIntro(activeContainer, habitat => startHabitat(activeContainer, habitat), null);
        setSaveStatus(activeContainer, "Could not check sign-in status. Progress will save on this device.", "error");
    });
}
