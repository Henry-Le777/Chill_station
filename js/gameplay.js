
/* =====================================
   1. IMPORTS & DOM ELEMENTS
===================================== */

import { setupAuthButton } from "./auth.js";

const homeBtn = document.getElementById("home-btn");
const gameContainer = document.getElementById("game-container");
const gameTitle = document.getElementById("game-title");

setupAuthButton();


/* =====================================
   2. HOME BUTTON
===================================== */

homeBtn.addEventListener("click", () => {
    window.location.href = "main.html";
});


/* =====================================
   3. GAME REGISTRY
===================================== */

const gameRegistry = {
    density: {
        title: "Density Simulator",
        load: () => import("../game_js/density/density.js")
    },
    "sound-wave": {
        title: "Sound Wave Lab",
        load: () => import("../game_js/sound-wave/sound-wave.js")
    },
    "heat-transfer": {
        title: "Heat Transfer Lab",
        load: () => import("../game_js/heat-transfer/heat-transfer.js")
    },
        "geometry-lab": {
        title: "Geometry Explorer",
        load: () => import("../game_js/geometry-lab/geometry-lab.js")
    },
    "volume-surface": {
        title: "Volume & Surface Lab",
        load: () => import("../game_js/volume-surface/volume-surface.js")
    },
    "turtle-maze": {
        title: "Turtle Maze Code",
        load: () => import("../game_js/turtle-maze/turtle-maze.js")
    },
    "ecosystem-keeper": {
        title: "Ecosystem Keeper",
        load: () => import("../game_js/ecosystem-keeper/ecosystem-keeper.js")
    }
};


/* =====================================
   4. LOAD GAME
===================================== */

async function loadGame() {

    const params = new URLSearchParams(window.location.search);
    const gameId = params.get("game");

    const game = gameId ? gameRegistry[gameId] : null;
    if (!game) {
        gameTitle.textContent = "Game Not Found";
        gameContainer.innerHTML = "<p>Sorry, this game is unavailable.</p>";
        return;
    }

    try {

        gameContainer.innerHTML = "<p>Loading game...</p>";

        const gameModule = await game.load();

        gameTitle.textContent = game.title;

        if (typeof gameModule.init === "function") {
            gameModule.init({
                container: gameContainer,
                gameId
            });
        }

    } catch (error) {

        console.error("Game Loading Error:", error);

        gameTitle.textContent = "Loading Error";
        gameContainer.innerHTML = "<p>Unable to load this game.</p>";

    }
}


/* =====================================
   5. INITIALIZATION
===================================== */

loadGame();
