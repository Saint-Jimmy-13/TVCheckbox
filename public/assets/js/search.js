function openDetailsPage(item) {
    const params = new URLSearchParams({ id: String(item.id), type: item.mediaType || "movie" });
    window.location.href = `/pages/details.php?${params.toString()}`;
}

function renderResults(items) {
    const container = document.getElementById("search-results");
    container.innerHTML = "";

    if (!items || !items.length) {
        const empty = document.createElement("div");
        empty.className = "empty-state";
        empty.innerHTML = '<h4>No results found</h4><p class="mb-3">Try a different search term or browse popular titles.</p><a class="btn btn-warning fw-bold text-dark" href="/index.php">Back to Home</a>';
        container.appendChild(empty);
        return;
    }

    items.forEach((item) => {
        const card = document.createElement("article");
        card.className = "search-list-item";
        card.addEventListener("click", () => openDetailsPage(item));

        const thumb = document.createElement("div");
        thumb.className = "search-item-thumbnail";
        const img = document.createElement("img");
        img.src = item.image;
        img.alt = item.title;
        img.loading = "lazy";
        thumb.appendChild(img);

        const label = document.createElement("div");
        label.className = "search-item-label";
        const p = document.createElement("p");
        p.textContent = item.title;
        label.appendChild(p);

        card.append(thumb, label);
        container.appendChild(card);
    });
}

async function runSearch() {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get("mode");
    const query = (params.get("q") || "").trim();
    const type = params.get("type") || "all";

    const heading = document.getElementById("search-heading");
    let apiUrl = "";

    if (mode === "popular_movies") {
        heading.textContent = "Most Popular Movies";
        apiUrl = "/api/tmdb.php?action=popular_movies";
    } else if (mode === "popular_tv") {
        heading.textContent = "Most Popular TV Series";
        apiUrl = "/api/tmdb.php?action=popular_tv";
    } else if (mode === "coming_soon") {
        heading.textContent = "Coming Soon";
        apiUrl = "/api/tmdb.php?action=coming_soon";
    } else {
        heading.textContent = query ? `Results for: ${query}` : "Browse Catalog";
        apiUrl = `/api/tmdb.php?action=search&q=${encodeURIComponent(query)}&type=${encodeURIComponent(type)}`;
    }

    try {
        const response = await fetch(apiUrl, { credentials: "same-origin" });
        if (response.status === 401) {
            window.location.href = "/home.html";
            return;
        }
        const data = await response.json();
        renderResults(data.items || []);
    } catch (err) {
        document.getElementById("search-results").innerHTML = '<div class="empty-state">Error loading results.</div>';
    }
}

document.addEventListener("DOMContentLoaded", runSearch);
