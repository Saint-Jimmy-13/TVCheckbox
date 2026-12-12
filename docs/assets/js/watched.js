let watched = [];

function openDetailsPage(item) {
    const params = new URLSearchParams({ id: String(item.id), type: item.mediaType || "movie" });
    window.location.href = `./details.html?${params.toString()}`;
}

function renderWatched() {
    const container = document.getElementById("watched");
    container.innerHTML = "";

    if (!watched.length) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.innerHTML = '<h4>No watched titles yet</h4><p class="mb-3">Mark movies or TV series as watched to build your watch history.</p><a class="btn btn-warning fw-bold text-dark" href="../app.html">Explore Titles</a>';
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
        removeBtn.addEventListener("click", () => {
            watched.splice(index, 1);
            watched = window.TVCheckboxDemo.saveLists({ watched }).watched;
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

document.addEventListener("DOMContentLoaded", () => {
    if (!window.TVCheckboxDemo.requireAuth("../index.html")) return;
    watched = window.TVCheckboxDemo.getLists().watched;
    renderWatched();
});
