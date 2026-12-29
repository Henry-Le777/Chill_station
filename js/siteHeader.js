const THEME_STORAGE_KEY = "chill-station-theme";
const STREAK_STORAGE_KEY = "chill-station-streak";
const STREAK_DATE_STORAGE_KEY = "chill-station-streak-date";

function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function setupThemeToggle() {
    const toggle = document.getElementById("dark-mode-toggle");
    let savedTheme = "light";

    try {
        savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || "light";
    } catch (error) {
        console.error("Theme Preference Error:", error);
    }

    const applyTheme = (theme) => {
        const isDark = theme === "dark";
        document.documentElement.dataset.theme = isDark ? "dark" : "light";
        if (toggle) toggle.checked = isDark;
    };

    applyTheme(savedTheme);
    toggle?.addEventListener("change", () => {
        const theme = toggle.checked ? "dark" : "light";
        applyTheme(theme);

        try {
            localStorage.setItem(THEME_STORAGE_KEY, theme);
        } catch (error) {
            console.error("Theme Preference Save Error:", error);
        }
    });
}

function setupDailyStreak() {
    const streakCount = document.getElementById("streak-count");
    if (!streakCount) return;

    const now = new Date();
    const today = getDateKey(now);
    const yesterdayDate = new Date(now);
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterday = getDateKey(yesterdayDate);

    try {
        const lastActiveDate = localStorage.getItem(STREAK_DATE_STORAGE_KEY);
        const savedStreak = Number(localStorage.getItem(STREAK_STORAGE_KEY));
        let streak = Number.isInteger(savedStreak) && savedStreak > 0 ? savedStreak : 0;

        if (lastActiveDate !== today) {
            streak = lastActiveDate === yesterday ? streak + 1 : 1;
            localStorage.setItem(STREAK_STORAGE_KEY, String(streak));
            localStorage.setItem(STREAK_DATE_STORAGE_KEY, today);
        }

        streakCount.textContent = String(streak);
        streakCount.closest(".streak-indicator")
            ?.setAttribute("aria-label", `Daily activity streak: ${streak} ${streak === 1 ? "day" : "days"}`);
    } catch (error) {
        console.error("Daily Streak Error:", error);
        streakCount.textContent = "—";
    }
}

export function setupSiteHeader() {
    setupThemeToggle();
    setupDailyStreak();
}
