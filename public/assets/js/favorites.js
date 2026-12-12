let favorites = [];

function openDetailsPage(item) {
    const params = new URLSearchParams({ id: String(item.id), type: item.mediaType || "movie" });
    window.location.href = `/pages/details.php?${params.toString()}`;
}

async function saveFavorites() {
    const response = await fetch("/api/lists.php", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ favorites }),
    });
    if (response.status === 401) {
        window.location.href = "/home.html";
        return;
    }
    if (response.ok) {
        const data = await response.json();
        favorites = Array.isArray(data.favorites) ? data.favorites : [];
    }
}

function renderFavorites() {
    const container = document.getElementById("favorites");
    container.innerHTML = "";

    if (!favorites.length) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.innerHTML = '<h4>No favorites yet</h4><p class="mb-3">Browse movies or TV series and add them to your favorites list.</p><a class="btn btn-warning fw-bold text-dark" href="/index.php">Explore Titles</a>';
        container.appendChild(empty);
        return;
    }

    favorites.forEach((item, index) => {
        const card = document.createElement("article");
        card.className = "favorite-list-item";

        const removeBtn = document.createElement("button");
        removeBtn.type = "button";
        removeBtn.className = "btn-item";
        removeBtn.textContent = "REMOVE";
        removeBtn.addEventListener("click", async () => {
            favorites.splice(index, 1);
            await saveFavorites();
            renderFavorites();
        });

        const thumb = document.createElement("div");
        thumb.className = "favorite-item-thumbnail";
        thumb.addEventListener("click", () => openDetailsPage(item));

        const img = document.createElement("img");
        img.src = item.image;
        img.alt = item.title;
        thumb.appendChild(img);

        const label = document.createElement("div");
        label.className = "favorite-item-label";
        const p = document.createElement("p");
        p.textContent = item.title;
        label.appendChild(p);

        card.append(removeBtn, thumb, label);
        container.appendChild(card);
    });
}

async function loadFavorites() {
    try {
        const response = await fetch("/api/lists.php", { credentials: "same-origin" });
        if (response.status === 401) {
            window.location.href = "/home.html";
            return;
        }
        const data = await response.json();
        favorites = Array.isArray(data.favorites) ? data.favorites : [];
        renderFavorites();
    } catch (err) {
        document.getElementById("favorites").innerHTML = '<div class="empty-state">Could not load favorites.</div>';
    }
}

document.addEventListener("DOMContentLoaded", loadFavorites);
