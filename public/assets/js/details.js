let currentItem = null;
let userLists = { watched: [], favorites: [] };

function isSameItem(a, b) {
    return String(a.id) === String(b.id) && (a.mediaType || "movie") === (b.mediaType || "movie");
}

function setFieldRow(cellId, parts) {
    const cell = document.getElementById(cellId);
    if (!cell) return;
    cell.innerHTML = "";

    parts.forEach(([label, value], idx) => {
        const bold = document.createElement("b");
        bold.textContent = label;
        cell.appendChild(bold);
        cell.appendChild(document.createTextNode(`: ${value || "N/A"}`));
        if (idx < parts.length - 1) {
            cell.appendChild(document.createElement("br"));
        }
    });
}

function updateActionButtons() {
    if (!currentItem) return;

    const favBtn = document.getElementById("preferiti");
    const watchedBtn = document.getElementById("guardati");
    const wikiBtn = document.getElementById("wiki");

    const inFavorites = userLists.favorites.some((item) => isSameItem(item, currentItem));
    const inWatched = userLists.watched.some((item) => isSameItem(item, currentItem));

    favBtn.disabled = false;
    favBtn.classList.toggle("is-active", inFavorites);
    favBtn.textContent = inFavorites ? "Remove from Favorites" : "Add to Favorites";

    watchedBtn.disabled = false;
    watchedBtn.classList.toggle("is-active", inWatched);
    watchedBtn.textContent = inWatched ? "Remove from Watched" : "Add to Watched";

    wikiBtn.disabled = !currentItem.wikiUrl;
}

function showFeedback(message) {
    const el = document.getElementById("status-feedback");
    if (el) {
        el.textContent = message;
    }
}

async function persistLists() {
    const response = await fetch("/api/lists.php", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userLists),
    });
    if (response.status === 401) {
        window.location.href = "/home.html";
        return false;
    }
    if (!response.ok) {
        throw new Error("Failed to save list");
    }
    const data = await response.json();
    userLists = {
        watched: Array.isArray(data.watched) ? data.watched : [],
        favorites: Array.isArray(data.favorites) ? data.favorites : [],
    };
    return true;
}

function toCompactEntry(item) {
    return {
        id: String(item.id),
        mediaType: item.mediaType || "movie",
        title: item.title,
        image: item.image,
        releaseDate: item.releaseDate || "",
        rating: item.rating || "N/A",
    };
}

async function toggleList(listName) {
    if (!currentItem) return;

    const list = userLists[listName];
    const index = list.findIndex((item) => isSameItem(item, currentItem));
    let message = "";

    if (index >= 0) {
        list.splice(index, 1);
        message = listName === "favorites" ? "Removed from Favorites." : "Removed from Watched.";
    } else {
        list.push(toCompactEntry(currentItem));
        message = listName === "favorites" ? "Added to Favorites!" : "Added to Watched!";
    }

    try {
        await persistLists();
        updateActionButtons();
        showFeedback(message);
    } catch (err) {
        showFeedback("Could not update your list. Please try again.");
    }
}

async function loadDetails() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get("id");
    const type = params.get("type") || "movie";

    if (!id) {
        document.getElementById("title").textContent = "No title selected.";
        return;
    }

    try {
        const [detailsRes, listsRes] = await Promise.all([
            fetch(`/api/tmdb.php?action=details&id=${encodeURIComponent(id)}&media_type=${encodeURIComponent(type)}`, {
                credentials: "same-origin",
            }),
            fetch("/api/lists.php", { credentials: "same-origin" }),
        ]);

        if (detailsRes.status === 401 || listsRes.status === 401) {
            window.location.href = "/home.html";
            return;
        }
        if (!detailsRes.ok) {
            document.getElementById("title").textContent = "Title details could not be found.";
            return;
        }

        const detailsData = await detailsRes.json();
        const listsData = listsRes.ok ? await listsRes.json() : { watched: [], favorites: [] };

        currentItem = detailsData.item;
        userLists = {
            watched: Array.isArray(listsData.watched) ? listsData.watched : [],
            favorites: Array.isArray(listsData.favorites) ? listsData.favorites : [],
        };

        const titleEl = document.getElementById("title");
        titleEl.innerHTML = "";
        const h1 = document.createElement("h1");
        h1.textContent = currentItem.title;
        titleEl.appendChild(h1);

        const imageEl = document.getElementById("image");
        imageEl.innerHTML = "";
        const img = document.createElement("img");
        img.src = currentItem.image;
        img.alt = currentItem.title;
        imageEl.appendChild(img);

        setFieldRow("runtimeStr-contentRating-releaseDate", [
            ["CONTENT RATING", currentItem.contentRating],
            ["RELEASE DATE", currentItem.releaseDate],
            ["RUNTIME", currentItem.runtimeStr],
        ]);
        setFieldRow("genres", [["GENRES", currentItem.genres]]);
        setFieldRow("companies", [["PRODUCTION", currentItem.companies]]);
        setFieldRow("stars", [["CAST", currentItem.stars]]);
        setFieldRow("rating", [["RATING", currentItem.rating]]);
        setFieldRow("plot", [["PLOT", currentItem.plot]]);

        updateActionButtons();
    } catch (err) {
        document.getElementById("title").textContent = "Error loading title details.";
    }
}

document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("preferiti").addEventListener("click", () => toggleList("favorites"));
    document.getElementById("guardati").addEventListener("click", () => toggleList("watched"));
    document.getElementById("wiki").addEventListener("click", () => {
        if (currentItem && currentItem.wikiUrl) {
            window.open(currentItem.wikiUrl, "_blank", "noopener,noreferrer");
        }
    });

    loadDetails();
});
