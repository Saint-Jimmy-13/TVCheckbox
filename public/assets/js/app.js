async function fetchJson(url) {
    const response = await fetch(url, { credentials: "same-origin" });
    if (response.status === 401) {
        window.location.href = "/home.html";
        return null;
    }
    if (!response.ok) {
        throw new Error(`Request failed (${response.status})`);
    }
    return response.json();
}

function goToDetails(id, mediaType) {
    const params = new URLSearchParams({ id: String(id), type: mediaType || "movie" });
    window.location.href = `/pages/details.php?${params.toString()}`;
}

function renderCarousel(items) {
    const indicatorsEl = document.getElementById("carousel-indicators");
    const innerEl = document.getElementById("carousel-inner");
    indicatorsEl.innerHTML = "";
    innerEl.innerHTML = "";

    if (!items || !items.length) {
        innerEl.innerHTML = '<div class="carousel-item active"><div class="loading-state">No featured titles available.</div></div>';
        return;
    }

    items.forEach((item, index) => {
        const indicator = document.createElement("button");
        indicator.type = "button";
        indicator.dataset.bsTarget = "#carousel1";
        indicator.dataset.bsSlideTo = String(index);
        indicator.setAttribute("aria-label", `Slide ${index + 1}`);
        if (index === 0) {
            indicator.classList.add("active");
            indicator.setAttribute("aria-current", "true");
        }
        indicatorsEl.appendChild(indicator);

        const slide = document.createElement("div");
        slide.className = `carousel-item${index === 0 ? " active" : ""}`;
        slide.addEventListener("click", () => goToDetails(item.id, item.mediaType));

        const content = document.createElement("div");
        content.className = "carousel-slide-content";

        const imgWrapper = document.createElement("div");
        imgWrapper.className = "carousel-image";
        const img = document.createElement("img");
        img.src = item.image;
        img.alt = item.title;
        imgWrapper.appendChild(img);

        const details = document.createElement("div");
        details.className = "carousel-details";
        const heading = document.createElement("h1");
        heading.textContent = item.title;
        const plot = document.createElement("p");
        plot.textContent = item.plot || "No plot summary available.";
        details.append(heading, plot);

        content.append(imgWrapper, details);
        slide.appendChild(content);
        innerEl.appendChild(slide);
    });
}

function renderClassics(items) {
    const classicsEl = document.getElementById("classics");
    classicsEl.innerHTML = "";

    items.forEach((item) => {
        const card = document.createElement("article");
        card.className = "classic-card";
        card.addEventListener("click", () => goToDetails(item.id, item.mediaType));

        const img = document.createElement("img");
        img.src = item.image;
        img.alt = item.title;
        img.loading = "lazy";

        const title = document.createElement("div");
        title.className = "classic-card-title";
        title.textContent = item.title;

        card.append(img, title);
        classicsEl.appendChild(card);
    });
}

async function loadFrontPage() {
    try {
        const [moviesData, tvData, classicsData] = await Promise.all([
            fetchJson("/api/tmdb.php?action=popular_movies"),
            fetchJson("/api/tmdb.php?action=popular_tv"),
            fetchJson("/api/tmdb.php?action=top_movies"),
        ]);

        if (!moviesData || !tvData || !classicsData) {
            return;
        }

        if (moviesData.source === "demo") {
            const banner = document.getElementById("demo-banner");
            if (banner) {
                banner.classList.remove("d-none");
            }
        }

        const topMovies = (moviesData.items || []).slice(0, 3);
        const topTv = (tvData.items || []).slice(0, 3);
        const featured = [];
        for (let i = 0; i < Math.max(topMovies.length, topTv.length); i++) {
            if (topTv[i]) featured.push(topTv[i]);
            if (topMovies[i]) featured.push(topMovies[i]);
        }

        renderCarousel(featured);
        renderClassics((classicsData.items || []).slice(0, 6));
    } catch (err) {
        const innerEl = document.getElementById("carousel-inner");
        if (innerEl) {
            innerEl.innerHTML = '<div class="carousel-item active"><div class="loading-state">Could not load titles right now.</div></div>';
        }
    }
}

function bindEvents() {
    const sidebar = document.getElementById("mySidebar");
    const openBtn = document.getElementById("open-sidebar-btn");
    const closeBtn = document.getElementById("close-sidebar-btn");
    const popup = document.getElementById("contact-popup");

    openBtn.addEventListener("click", () => {
        sidebar.classList.add("open");
    });

    closeBtn.addEventListener("click", () => {
        sidebar.classList.remove("open");
    });

    document.getElementById("most-pop-movies-btn").addEventListener("click", () => {
        window.location.href = "/pages/search.php?mode=popular_movies";
    });

    document.getElementById("most-pop-tvseries-btn").addEventListener("click", () => {
        window.location.href = "/pages/search.php?mode=popular_tv";
    });

    document.getElementById("coming-soon-btn").addEventListener("click", () => {
        window.location.href = "/pages/search.php?mode=coming_soon";
    });

    document.getElementById("contacts-btn").addEventListener("click", () => {
        sidebar.classList.remove("open");
        popup.classList.add("visible");
    });

    document.getElementById("popup-close-btn").addEventListener("click", () => {
        popup.classList.remove("visible");
    });

    popup.addEventListener("click", (event) => {
        if (event.target === popup) {
            popup.classList.remove("visible");
        }
    });

    document.getElementById("exit-btn").addEventListener("click", async () => {
        try {
            await fetch("/logout.php", {
                method: "POST",
                credentials: "same-origin",
                headers: { Accept: "application/json" },
            });
        } finally {
            window.location.href = "/home.html";
        }
    });

    document.getElementById("search-box").addEventListener("submit", (event) => {
        event.preventDefault();
        const query = document.getElementById("searchbar").value.trim();
        const movieChecked = document.getElementById("movie-filter").checked;
        const tvChecked = document.getElementById("tvseries-filter").checked;

        let type = "all";
        if (movieChecked && !tvChecked) {
            type = "movie";
        } else if (!movieChecked && tvChecked) {
            type = "tv";
        }

        const params = new URLSearchParams({ q: query, type });
        window.location.href = `/pages/search.php?${params.toString()}`;
    });
}

document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    loadFrontPage();
});
