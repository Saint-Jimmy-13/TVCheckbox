(function (global) {
    "use strict";

    const USERS_KEY = "tvcheckbox_demo_users";
    const SESSION_KEY = "tvcheckbox_demo_current_user";
    const TMDB_KEY_STORAGE = "tvcheckbox_demo_tmdb_key";
    const LISTS_PREFIX = "tvcheckbox_demo_lists_";

    function escapeXml(str) {
        return String(str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&apos;");
    }

    function buildPosterDataUri(title, releaseDate, mediaType, rating, c1 = "#c87f28", c2 = "#111827") {
        const year = String(releaseDate || "").slice(0, 4);
        const typeLabel = mediaType === "tv" ? "TV SERIES" : "MOVIE";
        const words = String(title || "Untitled").trim().split(/\s+/);
        const lines = [];
        let current = "";

        for (const word of words) {
            const candidate = current ? `${current} ${word}` : word;
            if (candidate.length <= 15) {
                current = candidate;
            } else {
                if (current) lines.push(current);
                current = word;
            }
            if (lines.length >= 3) break;
        }
        if (current && lines.length < 4) {
            lines.push(current);
        }

        const startY = 230 - (lines.length - 1) * 18;
        const titleSvg = lines
            .map((line, idx) => {
                const y = startY + idx * 36;
                return `<text x="150" y="${y}" text-anchor="middle" fill="#ffffff" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="26" font-weight="800" letter-spacing="0.5">${escapeXml(line)}</text>`;
            })
            .join("");

        const ratingBadge =
            rating && rating !== "N/A"
                ? `<rect x="208" y="22" width="70" height="30" rx="15" fill="rgba(0,0,0,0.55)" stroke="#e2b616" stroke-width="1.5"/>` +
                  `<text x="243" y="42" text-anchor="middle" fill="#e2b616" font-family="system-ui, sans-serif" font-size="14" font-weight="700">&#9733; ${escapeXml(rating)}</text>`
                : "";

        const svg =
            `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 450" width="300" height="450">` +
            `<defs>` +
            `<linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">` +
            `<stop offset="0%" stop-color="${escapeXml(c1)}"/>` +
            `<stop offset="100%" stop-color="${escapeXml(c2)}"/>` +
            `</linearGradient>` +
            `<radialGradient id="glow" cx="50%" cy="30%" r="65%">` +
            `<stop offset="0%" stop-color="rgba(255,255,255,0.20)"/>` +
            `<stop offset="100%" stop-color="rgba(0,0,0,0.45)"/>` +
            `</radialGradient>` +
            `</defs>` +
            `<rect width="300" height="450" fill="url(#bg)"/>` +
            `<rect width="300" height="450" fill="url(#glow)"/>` +
            `<rect x="14" y="14" width="272" height="422" rx="10" fill="none" stroke="rgba(255,255,255,0.18)" stroke-width="1.5"/>` +
            `<rect x="22" y="22" width="96" height="30" rx="15" fill="rgba(0,0,0,0.55)"/>` +
            `<text x="70" y="42" text-anchor="middle" fill="#f8fafc" font-family="system-ui, sans-serif" font-size="12" font-weight="700" letter-spacing="1">${typeLabel}</text>` +
            ratingBadge +
            `<line x1="70" y1="168" x2="230" y2="168" stroke="#e2b616" stroke-width="2" opacity="0.8"/>` +
            titleSvg +
            `<line x1="70" y1="335" x2="230" y2="335" stroke="#e2b616" stroke-width="2" opacity="0.8"/>` +
            `<text x="150" y="372" text-anchor="middle" fill="#e2b616" font-family="system-ui, sans-serif" font-size="18" font-weight="700" letter-spacing="2">${escapeXml(year)}</text>` +
            `<text x="150" y="416" text-anchor="middle" fill="rgba(255,255,255,0.55)" font-family="system-ui, sans-serif" font-size="11" font-weight="600" letter-spacing="2">TV CHECKBOX</text>` +
            `</svg>`;

        return "data:image/svg+xml;charset=UTF-8," + encodeURIComponent(svg);
    }

    const RAW_CATALOG = [
        // Popular Movies
        {
            id: "693134", mediaType: "movie", title: "Dune: Part Two", releaseDate: "2024-02-27", runtimeStr: "166 min",
            contentRating: "PG-13", genres: "Science Fiction, Adventure", companies: "Legendary Pictures, Warner Bros.",
            stars: "Timothee Chalamet, Zendaya, Rebecca Ferguson, Javier Bardem", rating: "8.5",
            plot: "Paul Atreides unites with Chani and the Fremen while seeking revenge against the conspirators who destroyed his family, facing a choice between the love of his life and the fate of the known universe.",
            wikiUrl: "https://en.wikipedia.org/wiki/Dune:_Part_Two", palette: ["#c87f28", "#3c1e0c"], categories: ["popular_movies"],
        },
        {
            id: "872585", mediaType: "movie", title: "Oppenheimer", releaseDate: "2023-07-19", runtimeStr: "181 min",
            contentRating: "R", genres: "Drama, History", companies: "Syncopy, Universal Pictures",
            stars: "Cillian Murphy, Emily Blunt, Matt Damon, Robert Downey Jr.", rating: "8.3",
            plot: "The story of American theoretical physicist J. Robert Oppenheimer and his pivotal role in developing the first nuclear weapons during the Manhattan Project.",
            wikiUrl: "https://en.wikipedia.org/wiki/Oppenheimer_(film)", palette: ["#d9531e", "#1c1917"], categories: ["popular_movies"],
        },
        {
            id: "157336", mediaType: "movie", title: "Interstellar", releaseDate: "2014-11-05", runtimeStr: "169 min",
            contentRating: "PG-13", genres: "Adventure, Drama, Science Fiction", companies: "Legendary Pictures, Syncopy, Paramount",
            stars: "Matthew McConaughey, Anne Hathaway, Jessica Chastain, Michael Caine", rating: "8.7",
            plot: "With humanity facing extinction on a dying Earth, a former NASA pilot leads a team of explorers through a wormhole near Saturn in search of a habitable new home.",
            wikiUrl: "https://en.wikipedia.org/wiki/Interstellar_(film)", palette: ["#1f4e79", "#0b1320"], categories: ["popular_movies"],
        },
        {
            id: "27205", mediaType: "movie", title: "Inception", releaseDate: "2010-07-15", runtimeStr: "148 min",
            contentRating: "PG-13", genres: "Action, Science Fiction, Adventure", companies: "Legendary Pictures, Syncopy, Warner Bros.",
            stars: "Leonardo DiCaprio, Joseph Gordon-Levitt, Elliot Page, Tom Hardy", rating: "8.8",
            plot: "A skilled thief who steals corporate secrets through dream-sharing technology is offered a chance to have his criminal history erased by planting an idea into a target subconscious.",
            wikiUrl: "https://en.wikipedia.org/wiki/Inception", palette: ["#2b5876", "#18222f"], categories: ["popular_movies"],
        },
        {
            id: "569094", mediaType: "movie", title: "Spider-Man: Across the Spider-Verse", releaseDate: "2023-05-31", runtimeStr: "140 min",
            contentRating: "PG", genres: "Animation, Action, Adventure", companies: "Columbia Pictures, Sony Pictures Animation",
            stars: "Shameik Moore, Hailee Steinfeld, Oscar Isaac, Brian Tyree Henry", rating: "8.6",
            plot: "Miles Morales catapults across the Multiverse, encountering a team of Spider-People charged with protecting its existence while clashing over how to handle a new threat.",
            wikiUrl: "https://en.wikipedia.org/wiki/Spider-Man:_Across_the_Spider-Verse", palette: ["#b91c1c", "#1e1b4b"], categories: ["popular_movies"],
        },
        {
            id: "496243", mediaType: "movie", title: "Parasite", releaseDate: "2019-05-30", runtimeStr: "133 min",
            contentRating: "R", genres: "Comedy, Thriller, Drama", companies: "Barunson E&A, CJ Entertainment",
            stars: "Song Kang-ho, Lee Sun-kyun, Cho Yeo-jeong, Choi Woo-shik", rating: "8.5",
            plot: "Greed and class discrimination threaten the newly formed symbiotic relationship between the wealthy Park family and the destitute Kim clan.",
            wikiUrl: "https://en.wikipedia.org/wiki/Parasite_(2019_film)", palette: ["#2f5233", "#121a14"], categories: ["popular_movies"],
        },

        // Popular TV Series
        {
            id: "1396", mediaType: "tv", title: "Breaking Bad", releaseDate: "2008-01-20", runtimeStr: "47 min / ep",
            contentRating: "TV-MA", genres: "Drama, Crime", companies: "High Bridge Entertainment, Sony Pictures Television",
            stars: "Bryan Cranston, Aaron Paul, Anna Gunn, Bob Odenkirk", rating: "9.5",
            plot: "A chemistry teacher diagnosed with inoperable lung cancer turns to manufacturing and selling methamphetamine alongside a former student to secure his family future.",
            wikiUrl: "https://en.wikipedia.org/wiki/Breaking_Bad", palette: ["#15803d", "#0f291e"], categories: ["popular_tv"],
        },
        {
            id: "66732", mediaType: "tv", title: "Stranger Things", releaseDate: "2016-07-15", runtimeStr: "55 min / ep",
            contentRating: "TV-14", genres: "Drama, Sci-Fi & Fantasy, Mystery", companies: "21 Laps Entertainment, Monkey Massacre",
            stars: "Millie Bobby Brown, Finn Wolfhard, Winona Ryder, David Harbour", rating: "8.7",
            plot: "When a young boy vanishes in 1980s Indiana, a small town uncovers a mystery involving secret government experiments, terrifying supernatural forces, and one extraordinary girl.",
            wikiUrl: "https://en.wikipedia.org/wiki/Stranger_Things", palette: ["#991b1b", "#140c1c"], categories: ["popular_tv"],
        },
        {
            id: "100088", mediaType: "tv", title: "The Last of Us", releaseDate: "2023-01-15", runtimeStr: "59 min / ep",
            contentRating: "TV-MA", genres: "Drama, Action & Adventure", companies: "HBO, PlayStation Productions, Naughty Dog",
            stars: "Pedro Pascal, Bella Ramsey, Gabriel Luna, Anna Torv", rating: "8.7",
            plot: "Twenty years after modern civilization has been destroyed by a fungal pandemic, hardened survivor Joel is hired to smuggle fourteen-year-old Ellie out of an oppressive quarantine zone.",
            wikiUrl: "https://en.wikipedia.org/wiki/The_Last_of_Us_(TV_series)", palette: ["#4d5d3b", "#1a1f16"], categories: ["popular_tv"],
        },
        {
            id: "95396", mediaType: "tv", title: "Severance", releaseDate: "2022-02-17", runtimeStr: "50 min / ep",
            contentRating: "TV-MA", genres: "Drama, Mystery, Sci-Fi & Fantasy", companies: "Fifth Season, Red Hour Productions",
            stars: "Adam Scott, Britt Lower, Zach Cherry, John Turturro", rating: "8.7",
            plot: "Mark leads a team of office workers whose memories have been surgically divided between their work and personal lives, unraveling a chilling corporate mystery.",
            wikiUrl: "https://en.wikipedia.org/wiki/Severance_(TV_series)", palette: ["#0f766e", "#0d1b2a"], categories: ["popular_tv"],
        },
        {
            id: "70523", mediaType: "tv", title: "Dark", releaseDate: "2017-12-01", runtimeStr: "53 min / ep",
            contentRating: "TV-MA", genres: "Crime, Drama, Sci-Fi & Fantasy, Mystery", companies: "Wiedemann & Berg Television",
            stars: "Louis Hofmann, Lisa Vicari, Oliver Masucci, Maja Schone", rating: "8.7",
            plot: "A missing child sets four interconnected families in a German town on a frantic hunt for answers as they unearth a mind-bending mystery that spans three generations.",
            wikiUrl: "https://en.wikipedia.org/wiki/Dark_(TV_series)", palette: ["#ca8a04", "#18181b"], categories: ["popular_tv"],
        },
        {
            id: "94605", mediaType: "tv", title: "Arcane", releaseDate: "2021-11-06", runtimeStr: "41 min / ep",
            contentRating: "TV-14", genres: "Animation, Sci-Fi & Fantasy, Action & Adventure, Drama", companies: "Fortiche Production, Riot Games",
            stars: "Hailee Steinfeld, Ella Purnell, Kevin Alejandro, Katie Leung", rating: "9.0",
            plot: "Amid the stark discord of twin cities Piltover and Zaun, two sisters fight on rival sides of a war between magic technologies and clashing convictions.",
            wikiUrl: "https://en.wikipedia.org/wiki/Arcane_(TV_series)", palette: ["#7c3aed", "#172554"], categories: ["popular_tv"],
        },

        // Classics
        {
            id: "278", mediaType: "movie", title: "The Shawshank Redemption", releaseDate: "1994-09-23", runtimeStr: "142 min",
            contentRating: "R", genres: "Drama, Crime", companies: "Castle Rock Entertainment",
            stars: "Tim Robbins, Morgan Freeman, Bob Gunton, William Sadler", rating: "9.3",
            plot: "Imprisoned in the 1940s for the double murder of his wife and her lover, upstanding banker Andy Dufresne begins a new life at Shawshank prison and forms an enduring bond.",
            wikiUrl: "https://en.wikipedia.org/wiki/The_Shawshank_Redemption", palette: ["#475569", "#0f172a"], categories: ["top_movies"],
        },
        {
            id: "238", mediaType: "movie", title: "The Godfather", releaseDate: "1972-03-14", runtimeStr: "175 min",
            contentRating: "R", genres: "Drama, Crime", companies: "Paramount, Alfran Productions",
            stars: "Marlon Brando, Al Pacino, James Caan, Robert Duvall", rating: "9.2",
            plot: "Spanning the years 1945 to 1955, a chronicle of the fictional Italian-American Corleone crime family as reluctant son Michael is drawn into the family empire.",
            wikiUrl: "https://en.wikipedia.org/wiki/The_Godfather", palette: ["#7f1d1d", "#141414"], categories: ["top_movies"],
        },
        {
            id: "155", mediaType: "movie", title: "The Dark Knight", releaseDate: "2008-07-16", runtimeStr: "152 min",
            contentRating: "PG-13", genres: "Drama, Action, Crime, Thriller", companies: "Warner Bros., Legendary Pictures, Syncopy",
            stars: "Christian Bale, Heath Ledger, Aaron Eckhart, Gary Oldman", rating: "9.0",
            plot: "Batman raises the stakes in his war on crime when the chaotic criminal mastermind known as the Joker emerges to plunge Gotham City into anarchy.",
            wikiUrl: "https://en.wikipedia.org/wiki/The_Dark_Knight", palette: ["#1d4ed8", "#090d16"], categories: ["top_movies"],
        },
        {
            id: "680", mediaType: "movie", title: "Pulp Fiction", releaseDate: "1994-09-10", runtimeStr: "154 min",
            contentRating: "R", genres: "Thriller, Crime", companies: "Miramax, A Band Apart",
            stars: "John Travolta, Samuel L. Jackson, Uma Thurman, Bruce Willis", rating: "8.9",
            plot: "The lives of two mob hitmen, a boxer, a gangster and his wife, and a pair of diner bandits intertwine in four tales of violence and redemption in Los Angeles.",
            wikiUrl: "https://en.wikipedia.org/wiki/Pulp_Fiction", palette: ["#eab308", "#3b0764"], categories: ["top_movies"],
        },
        {
            id: "424", mediaType: "movie", title: "Schindler's List", releaseDate: "1993-12-15", runtimeStr: "195 min",
            contentRating: "R", genres: "Drama, History, War", companies: "Amblin Entertainment, Universal Pictures",
            stars: "Liam Neeson, Ben Kingsley, Ralph Fiennes, Caroline Goodall", rating: "9.0",
            plot: "The true story of how businessman Oskar Schindler saved over a thousand Jewish lives from the Nazis while they worked as slaves in his factory during World War II.",
            wikiUrl: "https://en.wikipedia.org/wiki/Schindler%27s_List", palette: ["#52525b", "#09090b"], categories: ["top_movies"],
        },
        {
            id: "122", mediaType: "movie", title: "The Lord of the Rings: The Return of the King", releaseDate: "2003-12-17", runtimeStr: "201 min",
            contentRating: "PG-13", genres: "Adventure, Fantasy, Action", companies: "New Line Cinema, WingNut Films",
            stars: "Elijah Wood, Ian McKellen, Viggo Mortensen, Sean Astin", rating: "9.0",
            plot: "Aragorn is revealed as the heir to the ancient kings as he, Gandalf and the other members of the broken fellowship struggle to save Gondor while Frodo and Sam approach Mount Doom.",
            wikiUrl: "https://en.wikipedia.org/wiki/The_Lord_of_the_Rings:_The_Return_of_the_King", palette: ["#a16207", "#1c1917"], categories: ["top_movies"],
        },

        // Coming Soon
        {
            id: "687163", mediaType: "movie", title: "Project Hail Mary", releaseDate: "2026-03-20", runtimeStr: "TBA",
            contentRating: "PG-13", genres: "Science Fiction, Adventure, Drama", companies: "Amazon MGM Studios, Pascal Pictures",
            stars: "Ryan Gosling, Sandra Huller, Milana Vayntrub", rating: "N/A",
            plot: "A lone astronaut awakens on a spaceship light-years from home with no memory of how he got there and must piece together his mission to save Earth from an extinction-level crisis.",
            wikiUrl: "https://en.wikipedia.org/wiki/Project_Hail_Mary_(film)", palette: ["#0284c7", "#082f49"], categories: ["coming_soon"],
        },
        {
            id: "1368337", mediaType: "movie", title: "The Odyssey", releaseDate: "2026-07-17", runtimeStr: "TBA",
            contentRating: "PG-13", genres: "Action, Adventure, Fantasy", companies: "Syncopy, Universal Pictures",
            stars: "Matt Damon, Tom Holland, Anne Hathaway, Zendaya", rating: "N/A",
            plot: "A mythic action epic chronicling the perilous ten-year voyage of Odysseus as he journeys home to Ithaca after the Trojan War.",
            wikiUrl: "https://en.wikipedia.org/wiki/The_Odyssey_(2026_film)", palette: ["#b45309", "#1e293b"], categories: ["coming_soon"],
        },
        {
            id: "911430", mediaType: "movie", title: "Dune: Messiah", releaseDate: "2026-12-18", runtimeStr: "TBA",
            contentRating: "PG-13", genres: "Science Fiction, Adventure, Drama", companies: "Legendary Pictures, Warner Bros.",
            stars: "Timothee Chalamet, Zendaya, Florence Pugh, Anya Taylor-Joy", rating: "N/A",
            plot: "Twelve years after ascending the Imperial throne, Emperor Paul Muad-Dib Atreides confronts the devastating consequences of his jihad and a conspiracy aimed at his downfall.",
            wikiUrl: "https://en.wikipedia.org/wiki/Dune:_Messiah", palette: ["#d97706", "#291509"], categories: ["coming_soon"],
        },
        {
            id: "911916", mediaType: "movie", title: "Spider-Man: Beyond the Spider-Verse", releaseDate: "2027-06-04", runtimeStr: "TBA",
            contentRating: "PG", genres: "Animation, Action, Adventure", companies: "Sony Pictures Animation, Columbia Pictures",
            stars: "Shameik Moore, Hailee Steinfeld, Jake Johnson, Oscar Isaac", rating: "N/A",
            plot: "Miles Morales continues his fight across dimensions to save his family and redefine what it means to be a hero in the concluding chapter of the Spider-Verse trilogy.",
            wikiUrl: "https://en.wikipedia.org/wiki/Spider-Man:_Beyond_the_Spider-Verse", palette: ["#dc2626", "#1e1b4b"], categories: ["coming_soon"],
        },
        {
            id: "83533", mediaType: "movie", title: "Avatar: Fire and Ash", releaseDate: "2025-12-19", runtimeStr: "192 min",
            contentRating: "PG-13", genres: "Science Fiction, Adventure, Fantasy", companies: "20th Century Studios, Lightstorm Entertainment",
            stars: "Sam Worthington, Zoe Saldana, Sigourney Weaver, Stephen Lang", rating: "8.0",
            plot: "Jake Sully and Neytiri encounter a fierce new Na-vi tribe known as the Ash People as the conflict over Pandora intensifies.",
            wikiUrl: "https://en.wikipedia.org/wiki/Avatar:_Fire_and_Ash", palette: ["#ea580c", "#0c4a6e"], categories: ["coming_soon"],
        },
        {
            id: "986056", mediaType: "movie", title: "The Batman Part II", releaseDate: "2027-10-01", runtimeStr: "TBA",
            contentRating: "PG-13", genres: "Crime, Mystery, Thriller", companies: "Warner Bros., DC Studios, 6th & Idaho",
            stars: "Robert Pattinson, Colin Farrell, Jeffrey Wright, Andy Serkis", rating: "N/A",
            plot: "Bruce Wayne returns to patrol a flooded, fractured Gotham City as new threats rise from the shadows of the city underworld.",
            wikiUrl: "https://en.wikipedia.org/wiki/The_Batman:_Part_II", palette: ["#991b1b", "#09090b"], categories: ["coming_soon"],
        },
    ];

    const DEMO_CATALOG = RAW_CATALOG.map((item) => ({
        ...item,
        image: buildPosterDataUri(item.title, item.releaseDate, item.mediaType, item.rating, item.palette[0], item.palette[1]),
    }));

    function readJson(key, fallback) {
        try {
            const raw = localStorage.getItem(key);
            return raw ? JSON.parse(raw) : fallback;
        } catch {
            return fallback;
        }
    }

    function ensureDemoUser() {
        const users = readJson(USERS_KEY, {});
        if (!users.demo) {
            users.demo = {
                fullName: "Demo Visitor",
                email: "demo@tvcheckbox.local",
                username: "demo",
                password: "Demo123",
            };
            localStorage.setItem(USERS_KEY, JSON.stringify(users));
        }

        const demoListsKey = LISTS_PREFIX + "demo";
        if (!localStorage.getItem(demoListsKey)) {
            const seedFav = DEMO_CATALOG.find((i) => i.id === "1396");
            const seedWatched = DEMO_CATALOG.find((i) => i.id === "157336");
            const compact = (i) => ({
                id: i.id,
                mediaType: i.mediaType,
                title: i.title,
                image: i.image,
                releaseDate: i.releaseDate,
                rating: i.rating,
            });
            localStorage.setItem(
                demoListsKey,
                JSON.stringify({
                    favorites: seedFav ? [compact(seedFav)] : [],
                    watched: seedWatched ? [compact(seedWatched)] : [],
                })
            );
        }
        return users;
    }

    function getCurrentUser() {
        return localStorage.getItem(SESSION_KEY) || "";
    }

    function requireAuth(landingHref) {
        const user = getCurrentUser();
        if (!user) {
            window.location.href = landingHref;
            return null;
        }
        return user;
    }

    function loginAsDemo() {
        ensureDemoUser();
        localStorage.setItem(SESSION_KEY, "demo");
    }

    function login(username, password) {
        const users = ensureDemoUser();
        const trimmed = String(username || "").trim();
        const user = users[trimmed];
        if (!user) {
            return { ok: false, error: "No account found with that username." };
        }
        if (user.password !== password) {
            return { ok: false, error: "Incorrect password. Please try again." };
        }
        localStorage.setItem(SESSION_KEY, user.username);
        return { ok: true, username: user.username };
    }

    function signup({ fullName, email, username, password }) {
        const users = ensureDemoUser();
        const cleanUser = String(username || "").trim();
        const cleanEmail = String(email || "").trim().toLowerCase();

        const existingKey = Object.keys(users).find((k) => k.toLowerCase() === cleanUser.toLowerCase());
        if (existingKey) {
            return { ok: false, error: "That username is already taken. Please choose another one." };
        }
        for (const existing of Object.values(users)) {
            if (String(existing.email || "").toLowerCase() === cleanEmail) {
                return { ok: false, error: "An account with this email already exists." };
            }
        }

        users[cleanUser] = {
            fullName: String(fullName || "").trim(),
            email: cleanEmail,
            username: cleanUser,
            password,
        };
        localStorage.setItem(USERS_KEY, JSON.stringify(users));
        localStorage.setItem(LISTS_PREFIX + cleanUser, JSON.stringify({ favorites: [], watched: [] }));
        localStorage.setItem(SESSION_KEY, cleanUser);
        return { ok: true, username: cleanUser };
    }

    function logout() {
        localStorage.removeItem(SESSION_KEY);
    }

    function sanitizeImageUrl(url) {
        const clean = String(url || "").trim();
        if (clean.startsWith("data:image/svg+xml;charset=UTF-8,") || clean.startsWith("https://image.tmdb.org/t/p/")) {
            return clean;
        }
        return "";
    }

    function sanitizeList(items) {
        if (!Array.isArray(items)) return [];
        const seen = new Set();
        const out = [];
        for (const entry of items) {
            if (out.length >= 500) break;
            if (!entry || !entry.id || !entry.title) continue;
            const mediaType = entry.mediaType === "tv" ? "tv" : "movie";
            const key = `${mediaType}:${entry.id}`;
            if (seen.has(key)) continue;
            seen.add(key);
            out.push({
                id: String(entry.id).slice(0, 40),
                mediaType,
                title: String(entry.title).slice(0, 200),
                image: sanitizeImageUrl(entry.image),
                releaseDate: String(entry.releaseDate || "").slice(0, 20),
                rating: String(entry.rating || "N/A").slice(0, 10),
            });
        }
        return out;
    }

    function getLists() {
        const user = getCurrentUser();
        if (!user) return { favorites: [], watched: [] };
        const data = readJson(LISTS_PREFIX + user, { favorites: [], watched: [] });
        return {
            favorites: sanitizeList(data.favorites),
            watched: sanitizeList(data.watched),
        };
    }

    function saveLists(partial) {
        const user = getCurrentUser();
        if (!user) return { favorites: [], watched: [] };
        const current = getLists();
        const next = {
            favorites: partial.favorites !== undefined ? sanitizeList(partial.favorites) : current.favorites,
            watched: partial.watched !== undefined ? sanitizeList(partial.watched) : current.watched,
        };
        localStorage.setItem(LISTS_PREFIX + user, JSON.stringify(next));
        return next;
    }

    // Optional browser-side TMDB key support
    function getTmdbKey() {
        return (localStorage.getItem(TMDB_KEY_STORAGE) || "").trim();
    }

    function setTmdbKey(key) {
        const cleaned = String(key || "").trim();
        if (cleaned) {
            localStorage.setItem(TMDB_KEY_STORAGE, cleaned);
        } else {
            localStorage.removeItem(TMDB_KEY_STORAGE);
        }
    }

    async function tmdbFetch(path, params = {}) {
        const key = getTmdbKey();
        if (!key) return null;

        const isBearer = key.includes(".");
        const query = new URLSearchParams({ language: "en-US", ...params });
        if (!isBearer) query.set("api_key", key);

        const headers = { Accept: "application/json" };
        if (isBearer) headers.Authorization = `Bearer ${key}`;

        try {
            const res = await fetch(`https://api.themoviedb.org/3${path}?${query.toString()}`, { headers });
            if (!res.ok) return null;
            return await res.json();
        } catch {
            return null;
        }
    }

    function normalizeTmdbItem(raw, defaultType) {
        const mediaType = (raw.media_type || defaultType) === "tv" ? "tv" : "movie";
        const title = raw.title || raw.name || "Untitled";
        const releaseDate = raw.release_date || raw.first_air_date || "";
        const rating = raw.vote_average > 0 ? Number(raw.vote_average).toFixed(1) : "N/A";
        const image = raw.poster_path
            ? `https://image.tmdb.org/t/p/w500${raw.poster_path}`
            : buildPosterDataUri(title, releaseDate, mediaType, rating);

        return {
            id: String(raw.id),
            mediaType,
            title,
            image,
            releaseDate,
            rating,
            plot: raw.overview || "No plot summary available.",
        };
    }

    function extractCertification(raw, mediaType) {
        if (mediaType === "movie" && raw.release_dates && Array.isArray(raw.release_dates.results)) {
            for (const country of ["US", "IT", "GB"]) {
                const entry = raw.release_dates.results.find((e) => e.iso_3166_1 === country);
                const found = entry && (entry.release_dates || []).find((d) => d.certification);
                if (found) return found.certification;
            }
        }
        if (mediaType === "tv" && raw.content_ratings && Array.isArray(raw.content_ratings.results)) {
            for (const country of ["US", "IT", "GB"]) {
                const entry = raw.content_ratings.results.find((e) => e.iso_3166_1 === country && e.rating);
                if (entry) return entry.rating;
            }
        }
        return "N/A";
    }

    function normalizeTmdbDetails(raw, mediaType) {
        const title = raw.title || raw.name || "Untitled";
        const releaseDate = raw.release_date || raw.first_air_date || "N/A";
        const rating = raw.vote_average > 0 ? Number(raw.vote_average).toFixed(1) : "N/A";
        const image = raw.poster_path
            ? `https://image.tmdb.org/t/p/w500${raw.poster_path}`
            : buildPosterDataUri(title, releaseDate, mediaType, rating);

        let runtimeStr = "N/A";
        if (mediaType === "movie" && raw.runtime) {
            runtimeStr = `${raw.runtime} min`;
        } else if (mediaType === "tv") {
            if (Array.isArray(raw.episode_run_time) && raw.episode_run_time[0]) {
                runtimeStr = `${raw.episode_run_time[0]} min / ep`;
            } else if (raw.number_of_seasons) {
                runtimeStr = `${raw.number_of_seasons} ${raw.number_of_seasons === 1 ? "season" : "seasons"}`;
            }
        }

        const genres = (raw.genres || []).map((g) => g.name).filter(Boolean).join(", ") || "N/A";
        const companies = (raw.production_companies || []).slice(0, 4).map((c) => c.name).filter(Boolean).join(", ") || "N/A";
        const stars = ((raw.credits && raw.credits.cast) || []).slice(0, 5).map((p) => p.name).filter(Boolean).join(", ") || "N/A";

        return {
            id: String(raw.id),
            mediaType,
            title,
            image,
            contentRating: extractCertification(raw, mediaType),
            releaseDate,
            runtimeStr,
            genres,
            companies,
            stars,
            rating,
            plot: raw.overview || "No plot summary available.",
            wikiUrl: `https://en.wikipedia.org/wiki/Special:Search?search=${encodeURIComponent(title)}`,
        };
    }

    async function fetchCatalog(action, params = {}) {
        const key = getTmdbKey();

        if (key) {
            if (action === "popular_movies") {
                const data = await tmdbFetch("/movie/popular", { page: 1 });
                if (data) return { source: "tmdb", items: (data.results || []).slice(0, 20).map((r) => normalizeTmdbItem(r, "movie")) };
            } else if (action === "popular_tv") {
                const data = await tmdbFetch("/tv/popular", { page: 1 });
                if (data) return { source: "tmdb", items: (data.results || []).slice(0, 20).map((r) => normalizeTmdbItem(r, "tv")) };
            } else if (action === "top_movies") {
                const data = await tmdbFetch("/movie/top_rated", { page: 1 });
                if (data) return { source: "tmdb", items: (data.results || []).slice(0, 12).map((r) => normalizeTmdbItem(r, "movie")) };
            } else if (action === "coming_soon") {
                const data = await tmdbFetch("/movie/upcoming", { page: 1 });
                if (data) return { source: "tmdb", items: (data.results || []).slice(0, 20).map((r) => normalizeTmdbItem(r, "movie")) };
            } else if (action === "search") {
                const q = String(params.q || "").trim();
                const type = params.type || "all";
                if (!q) return { source: "tmdb", items: [] };
                const endpoint = type === "movie" ? "/search/movie" : type === "tv" ? "/search/tv" : "/search/multi";
                const data = await tmdbFetch(endpoint, { query: q, page: 1, include_adult: "false" });
                if (data) {
                    const filtered = (data.results || []).filter((r) => type !== "all" || r.media_type === "movie" || r.media_type === "tv");
                    return { source: "tmdb", items: filtered.slice(0, 24).map((r) => normalizeTmdbItem(r, type === "tv" ? "tv" : "movie")) };
                }
            } else if (action === "details") {
                const mediaType = params.mediaType === "tv" ? "tv" : "movie";
                const append = mediaType === "movie" ? "credits,release_dates" : "credits,content_ratings";
                const data = await tmdbFetch(`/${mediaType}/${encodeURIComponent(params.id)}`, { append_to_response: append });
                if (data) return { source: "tmdb", item: normalizeTmdbDetails(data, mediaType) };
            }
        }

        // Built-in demo fallback
        if (["popular_movies", "popular_tv", "top_movies", "coming_soon"].includes(action)) {
            return {
                source: "demo",
                items: DEMO_CATALOG.filter((item) => item.categories.includes(action)),
            };
        }

        if (action === "search") {
            const q = String(params.q || "").trim().toLowerCase();
            const type = params.type || "all";
            const items = DEMO_CATALOG.filter((item) => {
                if (type === "movie" && item.mediaType !== "movie") return false;
                if (type === "tv" && item.mediaType !== "tv") return false;
                if (!q) return true;
                return `${item.title} ${item.genres} ${item.stars} ${item.plot}`.toLowerCase().includes(q);
            });
            return { source: "demo", items };
        }

        if (action === "details") {
            const id = String(params.id || "");
            const mediaType = params.mediaType || "";
            const item = DEMO_CATALOG.find((entry) => entry.id === id && (!mediaType || entry.mediaType === mediaType));
            return { source: "demo", item: item || null };
        }

        return { source: "demo", items: [] };
    }

    global.TVCheckboxDemo = {
        getCurrentUser,
        requireAuth,
        loginAsDemo,
        login,
        signup,
        logout,
        getLists,
        saveLists,
        getTmdbKey,
        setTmdbKey,
        fetchCatalog,
    };
})(window);
