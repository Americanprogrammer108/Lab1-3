console.log("high_scores.js loaded");

document.addEventListener("DOMContentLoaded", () => {
    const tbody = document.getElementById("scores-body");
    if (!tbody) return;

    const STORAGE_KEY = "memory_match_high_scores";

    function loadScores() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            const arr = raw ? JSON.parse(raw) : [];
            return Array.isArray(arr) ? arr : [];
        } catch {
            return [];
        }
    }

    function formatTime(ms) {
        const totalSeconds = Math.floor((ms || 0) / 1000);
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
    }

    function formatDate(iso) {
        const d = new Date(iso);
        if (Number.isNaN(d.getTime())) return "";
        return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
    }

    const scores = loadScores();

    // Always sort (moves first, then time)
    scores.sort((a, b) =>
        ((a.moves ?? 9999) - (b.moves ?? 9999)) ||
        ((a.timeMs ?? Number.MAX_SAFE_INTEGER) - (b.timeMs ?? Number.MAX_SAFE_INTEGER))
    );

    tbody.innerHTML = "";

    if (scores.length === 0) {
        const tr = document.createElement("tr");
        const td = document.createElement("td");
        td.colSpan = 5;
        td.textContent = "No high scores yet — go play a game!";
        tr.appendChild(td);
        tbody.appendChild(tr);
        return;
    }

    scores.forEach((s, idx) => {
        const tr = document.createElement("tr");

        const rankTd = document.createElement("td");
        rankTd.textContent = String(idx + 1);

        const playerTd = document.createElement("td");
        playerTd.textContent = (s.player || "Anonymous");

        const movesTd = document.createElement("td");
        movesTd.textContent = String(s.moves ?? "");

        const timeTd = document.createElement("td");
        timeTd.textContent = formatTime(s.timeMs ?? s.time);

        const dateTd = document.createElement("td");
        dateTd.textContent = formatDate(s.dateISO ?? s.date);

        tr.append(rankTd, playerTd, movesTd, timeTd, dateTd);
        tbody.appendChild(tr);
    });
});
