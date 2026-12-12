let watched = [];

function openDetailsPage(item) {
    const params = new URLSearchParams({ id: String(item.id), type: item.mediaType || "movie" });
    window.location.href = `/pages/details.php?${params.toString()}`;
}

async function saveWatched() {
    const response = await fetch("/api/lists.php", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ watched }),
    });
    if (response.status === 401) {
        window.location.href = "/home.html";
        return;
    }
    if (response.ok) {
        const data = await response.json();
        watched = Array.isArray(data.watched) ? data.watched : [];
    }
}

function renderWatched() {
    const container = document.getElementById("watched");
    container.innerHTML = "";

    if (!watched.length) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.innerHTML = '<h4>No watched titles yet</h4><p class="mb-3">Mark movies or TV series as watched to build your watch history.</p><a class="btn btn-warning fw-bold text-dark" href="/index.php">Explore Titles</a>';
        container.appendChild(empty);
        return;
    }

    watched.forEach((item, index) => {
        const card = document.createElement("article");
        card.className = "watched-list-item";

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "btn-item";
        removeBtn.textContent = "REMOVE";
        removeBtn.addEventListener("click", async () => {
            watched.splice(index, 1);
            await saveWatched();
            renderWatched();
        });

        const thumb = document.createElement("div");
        thumb.className = "watched-item-thumbnail";
        thumb.addEventListener("click", () => openDetailsPage(item));

        const img = document.createElement("img");
        img.src = item.image;
        img.alt = item.title;
        thumb.appendChild(img);

        const label = document.createElement("div");
        label.className = "watched-item-label";
        const p = document.createElement("p");
        p.textContent = item.title;
        label.appendChild(p);

        card.append(removeBtn, thumb, label);
        container.appendChild(card);
    });
}

async function loadWatched() {
    try {
        const response = await fetch("/api/lists.php", { credentials: "same-origin" });
        if (response.status === 401) {
            window.location.href = "/home.html";
            return;
        }
        const data = await response.json();
        watched = Array.isArray(data.watched) ? data.watched : [];
        renderWatched();
    } catch (err) {
        document.getElementById("watched").innerHTML = '<div class="empty-state">Could not load watched list.</div>';
    }
}

document.addEventListener("DOMContentLoaded", loadWatched);
