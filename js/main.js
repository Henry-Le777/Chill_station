import { setupAuthButton } from "./auth.js";
const gameGrid = document.getElementById("game-grid");
const learnContent = document.getElementById("learn-content");
const reviseContent = document.getElementById("revise-content");
const gameModeButton = document.getElementById("game-mode-btn");
const learnModeButton = document.getElementById("learn-mode-btn");
const reviseModeButton = document.getElementById("revise-mode-btn");
const learningGroups = document.getElementById("learning-groups");
setupAuthButton();

function setMode(mode) {
    const gameModeSelected = mode === "game";
    const learnModeSelected = mode === "learn";
    gameModeButton.setAttribute("aria-pressed", String(gameModeSelected));
    learnModeButton.setAttribute("aria-pressed", String(learnModeSelected));
    reviseModeButton.setAttribute("aria-pressed", String(mode === "revise"));
    gameGrid.hidden = !gameModeSelected;
    learnContent.hidden = !learnModeSelected;
    reviseContent.hidden = mode !== "revise";
}

gameModeButton.addEventListener("click", () => setMode("game"));
learnModeButton.addEventListener("click", () => setMode("learn"));
reviseModeButton.addEventListener("click", () => setMode("revise"));


async function loadGameData() {
    try {
        const response = await fetch("./assets/game.json");

        if (!response.ok) {
            throw new Error("Failed to load game.json");
        }

        const data = await response.json();

        return data.games;

    } catch (error) {
        console.error("Game Data Error:", error);
        return [];
    }
}

function renderGames(games) {

    gameGrid.innerHTML = "";

    const availableGames = games.filter(game => game.enabled);

    availableGames.forEach(game => {

        const card = document.createElement("a");
        card.classList.add("game-card");
        card.dataset.gameId = game.id;
        card.href = `gameplay.html?game=${encodeURIComponent(game.id)}&mode=game`;
        card.innerHTML = `
            <img src="${game.image}" alt="">
            <h3>${game.name}</h3>
        `;
        gameGrid.appendChild(card);
    });
}

async function loadSubjectData() {
    const response = await fetch("./assets/subjects.json");

    if (!response.ok) {
        throw new Error(`Failed to load subjects.json (${response.status})`);
    }

    const data = await response.json();

    if (!Array.isArray(data.groups)) {
        throw new Error("Invalid subjects.json: expected a groups array");
    }

    return data.groups;
}

function renderLearningGroups(groups) {
    learningGroups.innerHTML = "";

    groups.forEach(group => {
        const section = document.createElement("section");
        section.classList.add("learning-group");

        const title = document.createElement("h2");
        title.textContent = group.name;
        section.appendChild(title);

        const folderGrid = document.createElement("div");
        folderGrid.classList.add("folder-grid");

        group.subjects.forEach(subject => {
            const folder = document.createElement("a");
            folder.classList.add("learning-folder");
            folder.href = `./subject.html?subject=${encodeURIComponent(subject.id)}`;

            const icon = document.createElement("span");
            icon.classList.add("folder-icon");
            icon.setAttribute("aria-hidden", "true");
            icon.textContent = "📁";

            const name = document.createElement("h3");
            name.textContent = subject.name;

            folder.append(icon, name);
            folderGrid.appendChild(folder);
        });

        section.appendChild(folderGrid);
        learningGroups.appendChild(section);
    });
}

async function initHomePage() {
    const games = await loadGameData();
    renderGames(games);

    try {
        const groups = await loadSubjectData();
        renderLearningGroups(groups);
    } catch (error) {
        console.error("Subject Data Error:", error);
        learningGroups.textContent = "Unable to load subjects. Please try again later.";
    }
}

initHomePage();
