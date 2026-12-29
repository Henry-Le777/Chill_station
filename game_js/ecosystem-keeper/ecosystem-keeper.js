const BEST_SCORE_KEY = "ecosystem-keeper-best-score";
const MISSION_LENGTH = 5;
const MAX_VALUE = 10;

const HABITATS = [
    {
        id: "wetland",
        name: "Wetland",
        description: "Protect a marsh food web through a changing season.",
        icon: "🪷",
        waterLabel: "Water quality",
        targets: { plants: 7, herbivores: 5, predators: 3, water: 7 },
        starting: { plants: 7, herbivores: 5, predators: 3, water: 7 },
        events: [
            {
                name: "Dry spell",
                description: "A week without rain lowers the marsh water level.",
                changes: { water: -2 },
                lesson: "Water availability affects the plants at the base of the food web."
            },
            {
                name: "Insect bloom",
                description: "Warm weather brings a sudden increase in plant-eating insects.",
                changes: { herbivores: 2 },
                lesson: "A rise in primary consumers can put extra pressure on producers."
            },
            {
                name: "Nesting season",
                description: "More predator chicks hatch near the marsh.",
                changes: { predators: 1 },
                lesson: "Predators depend on prey for energy and can help keep prey populations in balance."
            },
            {
                name: "Spring growth",
                description: "Longer days help native marsh plants grow.",
                changes: { plants: 2 },
                lesson: "Plants are producers: they capture energy and support the rest of the food web."
            },
            {
                name: "Polluted runoff",
                description: "Runoff from nearby land lowers water quality.",
                changes: { water: -2, plants: -1 },
                lesson: "Pollution can affect several connected populations, not just one species."
            },
            {
                name: "Community cleanup",
                description: "Local volunteers remove litter from the water.",
                changes: { water: 2 },
                lesson: "Cleaner water improves habitat conditions for plants and animals."
            }
        ]
    },
    {
        id: "forest",
        name: "Forest",
        description: "Keep a woodland food web resilient through seasonal changes.",
        icon: "🌲",
        waterLabel: "Soil moisture",
        targets: { plants: 8, herbivores: 4, predators: 2, water: 6 },
        starting: { plants: 8, herbivores: 4, predators: 2, water: 6 },
        events: [
            {
                name: "Dry spell",
                description: "A stretch of hot weather dries the forest soil.",
                changes: { water: -2, plants: -1 },
                lesson: "Low soil moisture can limit plant growth and reduce food for herbivores."
            },
            {
                name: "Seed-rich autumn",
                description: "Trees produce an unusually large crop of seeds.",
                changes: { plants: 2 },
                lesson: "More producers can provide extra food and shelter for other organisms."
            },
            {
                name: "Herbivore boom",
                description: "A mild winter helps plant-eating animals survive.",
                changes: { herbivores: 2 },
                lesson: "When herbivore numbers rise, plants may be eaten faster than they can recover."
            },
            {
                name: "Predator denning",
                description: "A successful breeding season adds predators to the forest.",
                changes: { predators: 1 },
                lesson: "Predators rely on prey, and their presence can help regulate prey populations."
            },
            {
                name: "Tree clearing",
                description: "A patch of woodland is cleared for a new road.",
                changes: { plants: -2, water: -1 },
                lesson: "Habitat loss removes food and shelter, affecting connected populations."
            },
            {
                name: "Steady rain",
                description: "Gentle rain replenishes the forest soil.",
                changes: { water: 2, plants: 1 },
                lesson: "Water supports plant growth, which forms the energy base of this ecosystem."
            }
        ]
    }
];

const ACTIONS = [
    {
        id: "restore-plants",
        title: "Replant native species",
        effect: "Native plants +2",
        icon: "🌱",
        apply: state => changePopulation(state, "plants", 2),
        lesson: "Native plants are producers. They capture energy from sunlight and provide food and shelter."
    },
    {
        id: "clean-water",
        title: "Restore water quality",
        effect: "Water / moisture +2",
        icon: "💧",
        apply: state => changePopulation(state, "water", 2),
        lesson: "Clean water and healthy soil support producers and the animals that depend on them."
    },
    {
        id: "protect-predators",
        title: "Protect predator habitat",
        effect: "Predators +1",
        icon: "🦉",
        apply: state => changePopulation(state, "predators", 1),
        lesson: "Predators help regulate herbivore populations, which can reduce overgrazing."
    }
];

const STAT_INFO = {
    plants: { label: "Native plants", role: "Producers", icon: "🌿" },
    herbivores: { label: "Herbivores", role: "Primary consumers", icon: "🐛" },
    predators: { label: "Predators", role: "Secondary consumers", icon: "🐸" },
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

function changePopulation(state, population, amount) {
    state.populations[population] = Math.max(
        0,
        Math.min(MAX_VALUE, state.populations[population] + amount)
    );
}

function getBestScore() {
    try {
        return Number(localStorage.getItem(BEST_SCORE_KEY)) || 0;
    } catch (error) {
        console.error("Ecosystem Keeper Score Error:", error);
        return 0;
    }
}

function saveBestScore(score) {
    try {
        const bestScore = getBestScore();
        if (score > bestScore) {
            localStorage.setItem(BEST_SCORE_KEY, String(score));
            return score;
        }
        return bestScore;
    } catch (error) {
        console.error("Ecosystem Keeper Score Save Error:", error);
        return score;
    }
}

function shuffled(items) {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index -= 1) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
    }
    return result;
}

function calculateStability(state) {
    const stats = Object.keys(state.habitat.targets);
    const totalFitness = stats.reduce((total, stat) => {
        const difference = Math.abs(state.populations[stat] - state.habitat.targets[stat]);
        return total + Math.max(0, 100 - difference * 20);
    }, 0);

    return Math.round(totalFitness / stats.length);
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
            ${content}
        </div>
    `;
}

function renderIntro(container, startMission) {
    renderShell(container, `
        <section class="ecosystem-card ecosystem-intro">
            <span class="ecosystem-hero-icon" aria-hidden="true">🌎</span>
            <h3>Keep the food web in balance</h3>
            <p>Choose one action each season, respond to changing conditions, and see how producers, consumers, and habitat health affect one another.</p>
            <p class="ecosystem-food-chain">Energy flows from sunlight → plants → herbivores → predators.</p>
            <p class="ecosystem-best">Personal best: <strong>${getBestScore()}%</strong></p>
            <h4>Choose a habitat</h4>
            <div class="ecosystem-habitat-options"></div>
        </section>
    `);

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
        button.addEventListener("click", () => startMission(habitat));
        habitatOptions.appendChild(button);
    });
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
                        <span class="ecosystem-stat-role">${key === "water" ? state.habitat.waterLabel : info.role}</span>
                    </article>
                `;
            }).join("")}
        </div>
    `;
}

function renderTurn(container, state) {
    const event = state.events[state.turn - 1];
    const progress = Math.round(((state.turn - 1) / MISSION_LENGTH) * 100);
    const stability = calculateStability(state);

    renderShell(container, `
        <div class="ecosystem-turn-info">
            <span>${state.habitat.icon} ${state.habitat.name}</span>
            <span>Season ${state.turn} of ${MISSION_LENGTH}</span>
        </div>
        <div class="ecosystem-progress" role="progressbar" aria-label="Mission progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progress}">
            <span style="width: ${progress}%"></span>
        </div>
        ${renderStats(state)}
        <section class="ecosystem-event">
            <span class="ecosystem-event-label">THIS SEASON'S CHALLENGE</span>
            <h3>${event.name}</h3>
            <p>${event.description}</p>
        </section>
        <section class="ecosystem-action-section" aria-labelledby="ecosystem-action-title">
            <div>
                <h3 id="ecosystem-action-title">Choose one habitat action</h3>
                <p>Think about which part of the food web needs support.</p>
            </div>
            <div class="ecosystem-action-options"></div>
        </section>
    `);

    container.querySelector("[data-stability]").textContent = `${stability}%`;

    const actionOptions = container.querySelector(".ecosystem-action-options");
    ACTIONS.forEach(action => {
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
}

function simulateFoodWeb(state) {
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
        state.turn % 2 === 0 &&
        populations.herbivores >= populations.predators + 2 &&
        populations.predators < MAX_VALUE
    ) {
        changePopulation(state, "predators", 1);
        notes.push("Abundant prey supported predator numbers.");
    }

    if (populations.predators >= 4 && populations.herbivores > 3) {
        changePopulation(state, "herbivores", -1);
        notes.push("Predators reduced herbivore numbers, easing pressure on plants.");
    }

    if (populations.herbivores >= 8 && populations.plants > 0) {
        changePopulation(state, "plants", -1);
        notes.push("Many herbivores increased grazing pressure on plants.");
    }

    return notes;
}

function resolveTurn(container, state, action, event) {
    action.apply(state);
    Object.entries(event.changes).forEach(([population, amount]) => {
        changePopulation(state, population, amount);
    });
    const ecologyNotes = simulateFoodWeb(state);
    state.lastTurn = { action, event, ecologyNotes };
    renderTurnResult(container, state);
}

function renderTurnResult(container, state) {
    const { action, event, ecologyNotes } = state.lastTurn;
    const stability = calculateStability(state);
    const notes = ecologyNotes.length
        ? ecologyNotes.map(note => `<li>${note}</li>`).join("")
        : "<li>Populations stayed steady this season.</li>";

    renderShell(container, `
        <div class="ecosystem-turn-info">
            <span>${state.habitat.icon} ${state.habitat.name}</span>
            <span>Season ${state.turn} of ${MISSION_LENGTH}</span>
        </div>
        <div class="ecosystem-progress" role="progressbar" aria-label="Mission progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round((state.turn / MISSION_LENGTH) * 100)}">
            <span style="width: ${Math.round((state.turn / MISSION_LENGTH) * 100)}%"></span>
        </div>
        ${renderStats(state)}
        <section class="ecosystem-feedback" role="status">
            <p class="ecosystem-event-label">SEASON COMPLETE</p>
            <h3>${event.name}</h3>
            <p>You chose: <strong>${action.title}</strong></p>
            <p>${action.lesson}</p>
            <p>${event.lesson}</p>
            <ul>${notes}</ul>
        </section>
        <button class="ecosystem-primary ecosystem-next" type="button">
            ${state.turn === MISSION_LENGTH ? "See habitat results" : "Next season"}
        </button>
    `);

    container.querySelector("[data-stability]").textContent = `${stability}%`;
    container.querySelector(".ecosystem-next").addEventListener("click", () => {
        if (state.turn === MISSION_LENGTH) {
            renderResults(container, state);
            return;
        }

        state.turn += 1;
        renderTurn(container, state);
    });
}

function renderResults(container, state) {
    const stability = calculateStability(state);
    const bestScore = saveBestScore(stability);
    const result = stability >= 70
        ? "The habitat is thriving!"
        : stability >= 45
            ? "The habitat is recovering."
            : "The habitat needs more support.";

    renderShell(container, `
        <section class="ecosystem-card ecosystem-results">
            <span class="ecosystem-hero-icon" aria-hidden="true">${stability >= 70 ? "🏆" : "🌱"}</span>
            <p class="ecosystem-kicker">${state.habitat.name.toUpperCase()} REPORT</p>
            <h3>${result}</h3>
            <p>You kept this food web going for ${MISSION_LENGTH} seasons. Compare the producers, consumers, and habitat conditions to see what needs attention next time.</p>
            <div class="ecosystem-final-score">
                <span>Habitat balance</span>
                <strong>${stability}%</strong>
            </div>
            <p class="ecosystem-best">Personal best: <strong>${bestScore}%</strong></p>
            ${renderStats(state)}
            <button class="ecosystem-primary ecosystem-restart" type="button">Choose another habitat</button>
        </section>
    `);

    container.querySelector("[data-stability]").textContent = `${stability}%`;
    container.querySelector(".ecosystem-restart")
        .addEventListener("click", () => renderIntro(container, habitat => startMission(container, habitat)));
}

function startMission(container, habitat) {
    const state = {
        habitat,
        populations: { ...habitat.starting },
        events: shuffled(habitat.events).slice(0, MISSION_LENGTH),
        turn: 1,
        lastTurn: null
    };

    renderTurn(container, state);
}

export function init({ container }) {
    loadStyles();
    renderIntro(container, habitat => startMission(container, habitat));
}
