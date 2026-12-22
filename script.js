
/* =========================================
   QUIETLY. — RANDOM QUOTE GENERATOR
   Random Quotes + Favourites + LocalStorage
========================================= */


/* ---------- 1. QUOTE DATABASE ---------- */

const quotes = [
    { text: "The secret of getting ahead is getting started.", author: "Mark Twain" },
    { text: "It always seems impossible until it's done.", author: "Nelson Mandela" },
    { text: "Believe you can and you're halfway there.", author: "Theodore Roosevelt" },
    { text: "Everything you can imagine is real.", author: "Pablo Picasso" },
    { text: "Do what you can, with what you have, where you are.", author: "Theodore Roosevelt" },
    { text: "Great things are done by a series of small things brought together.", author: "Vincent van Gogh" },
    { text: "The future depends on what you do today.", author: "Mahatma Gandhi" },
    { text: "Happiness depends upon ourselves.", author: "Aristotle" },
    { text: "Stay hungry, stay foolish.", author: "Steve Jobs" },
    { text: "The journey of a thousand miles begins with a single step.", author: "Lao Tzu" },
    { text: "In the middle of every difficulty lies opportunity.", author: "Albert Einstein" },
    { text: "Act as if what you do makes a difference. It does.", author: "William James" },
    { text: "You must be the change you wish to see in the world.", author: "Mahatma Gandhi" },
    { text: "Dream big and dare to fail.", author: "Norman Vaughan" },
    { text: "Nothing will work unless you do.", author: "Maya Angelou" },
    { text: "Turn your wounds into wisdom.", author: "Oprah Winfrey" },
    { text: "The only way to do great work is to love what you do.", author: "Steve Jobs" },
    { text: "Difficulties strengthen the mind, as labor does the body.", author: "Seneca" },
    { text: "What we think, we become.", author: "Buddha" },
    { text: "Small steps every day lead to big results.", author: "Unknown" },
    { text: "It is never too late to be what you might have been.", author: "George Eliot" },
    { text: "Nothing is impossible. The word itself says I'm possible.", author: "Audrey Hepburn" },
    { text: "Do not wait to strike till the iron is hot; make it hot by striking.", author: "William Butler Yeats" },
    { text: "Success is not final, failure is not fatal.", author: "Winston Churchill" },
    { text: "A person who never made a mistake never tried anything new.", author: "Albert Einstein" },
    { text: "The best way out is always through.", author: "Robert Frost" },
    { text: "Wherever you go, go with all your heart.", author: "Confucius" },
    { text: "Be yourself; everyone else is already taken.", author: "Oscar Wilde" },
    { text: "With the new day comes new strength and new thoughts.", author: "Eleanor Roosevelt" },
    { text: "The harder I work, the luckier I get.", author: "Samuel Goldwyn" }
];


/* ---------- 2. DOM ELEMENTS ---------- */

const quoteText = document.getElementById("quoteText");
const quoteAuthor = document.getElementById("quoteAuthor");
const quoteIndex = document.getElementById("quoteIndex");

const newQuoteButton = document.getElementById("newQuoteButton");

const copyButton = document.getElementById("copyButton");
const copyLabel = document.getElementById("copyLabel");

const favoriteButton = document.getElementById("favoriteButton");
const favoriteIcon = document.getElementById("favoriteIcon");
const favoriteLabel = document.getElementById("favoriteLabel");

const favoritesList = document.getElementById("favoritesList");
const favoritesCount = document.getElementById("favoritesCount");
const emptyFavorites = document.getElementById("emptyFavorites");


/* ---------- 3. APPLICATION STATE ---------- */

let currentQuoteIndex = -1;
let isAnimating = false;

let remainingQuoteIndices = [];

let copyResetTimer;


/* ---------- 4. LOAD SAVED FAVOURITES ---------- */

const STORAGE_KEY = "quietly-favorite-quotes";

function loadFavorites() {

    try {
        const savedFavorites = localStorage.getItem(STORAGE_KEY);

        if (!savedFavorites) {
            return [];
        }

        const parsedFavorites = JSON.parse(savedFavorites);

        if (!Array.isArray(parsedFavorites)) {
            return [];
        }

        // Keep only valid, unique quote indexes
        return [...new Set(parsedFavorites)].filter(index =>
            Number.isInteger(index) &&
            index >= 0 &&
            index < quotes.length
        );

    } catch (error) {

        console.error("Unable to load favourites:", error);

        return [];
    }
}

let favoriteQuotes = loadFavorites();


/* ---------- 5. SAVE FAVOURITES ---------- */

function saveFavorites() {

    try {

        localStorage.setItem(
            STORAGE_KEY,
            JSON.stringify(favoriteQuotes)
        );

    } catch (error) {

        console.error("Unable to save favourites:", error);

        alert("Your favourites could not be saved. Please check your browser storage settings.");
    }
}


/* ---------- 6. SHUFFLE QUOTES ---------- */

function shuffleQuotes() {

    remainingQuoteIndices = quotes.map((_, index) => index);

    // Fisher-Yates shuffle algorithm
    for (let i = remainingQuoteIndices.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [
            remainingQuoteIndices[i],
            remainingQuoteIndices[j]
        ] = [
            remainingQuoteIndices[j],
            remainingQuoteIndices[i]
        ];
    }

    // Avoid repeating the previous quote
    // when starting a new cycle

    if (
        remainingQuoteIndices.length > 1 &&
        remainingQuoteIndices[remainingQuoteIndices.length - 1] === currentQuoteIndex
    ) {

        const lastIndex = remainingQuoteIndices.length - 1;

        [
            remainingQuoteIndices[lastIndex],
            remainingQuoteIndices[0]
        ] = [
            remainingQuoteIndices[0],
            remainingQuoteIndices[lastIndex]
        ];
    }
}


/* ---------- 7. GET RANDOM QUOTE ---------- */

function getRandomQuoteIndex() {

    if (remainingQuoteIndices.length === 0) {
        shuffleQuotes();
    }

    return remainingQuoteIndices.pop();
}


/* ---------- 8. CHECK FAVOURITE STATUS ---------- */

function isFavorite(index) {

    return favoriteQuotes.includes(index);
}


/* ---------- 9. UPDATE HEART BUTTON ---------- */

function updateFavoriteButton() {

    if (currentQuoteIndex === -1) return;

    const saved = isFavorite(currentQuoteIndex);

    favoriteButton.classList.toggle("active", saved);

    favoriteIcon.textContent = saved ? "♥" : "♡";

    favoriteLabel.textContent = saved ? "SAVED" : "SAVE";

    favoriteButton.setAttribute(
        "aria-pressed",
        String(saved)
    );

    favoriteButton.setAttribute(
        "aria-label",
        saved ? "Remove quote from favourites" : "Add quote to favourites"
    );
}


/* ---------- 10. DISPLAY QUOTE ---------- */

function displayQuote(index, animate = true) {

    if (isAnimating) return;

    const selectedQuote = quotes[index];

    if (!selectedQuote) return;

    currentQuoteIndex = index;

    const updateContent = () => {

        quoteText.textContent = selectedQuote.text;

        quoteAuthor.textContent = selectedQuote.author;

        quoteIndex.textContent =
            `${String(index + 1).padStart(2, "0")} / ${String(quotes.length).padStart(2, "0")}`;

        // Reset copy button
        copyLabel.textContent = "COPY QUOTE";

        copyButton.classList.remove("copied");

        clearTimeout(copyResetTimer);

        // Restore quote visibility
        quoteText.classList.remove("fade-out");
        quoteText.classList.add("fade-in");

        // Update favourite button
        updateFavoriteButton();

        isAnimating = false;
    };

    // Initial quote appears without animation
    if (!animate) {

        updateContent();

        return;
    }

    isAnimating = true;

    // Fade out current quote
    quoteText.classList.remove("fade-in");
    quoteText.classList.add("fade-out");

    // Replace quote after transition
    setTimeout(updateContent, 250);
}


/* ---------- 11. GENERATE NEW QUOTE ---------- */

function generateNewQuote() {

    if (isAnimating) return;

    const randomIndex = getRandomQuoteIndex();

    displayQuote(randomIndex);
}


/* ---------- 12. COPY TEXT TO CLIPBOARD ---------- */

async function copyText(text) {

    try {

        if (!navigator.clipboard || !window.isSecureContext) {
            throw new Error("Clipboard access requires HTTPS or localhost.");
        }

        await navigator.clipboard.writeText(text);

        return true;

    } catch (error) {

        console.error("Clipboard error:", error);

        return false;
    }
}


/* ---------- 13. COPY CURRENT QUOTE ---------- */

async function copyQuote() {

    if (currentQuoteIndex === -1) return;

    const selectedQuote = quotes[currentQuoteIndex];

    const textToCopy =
        `"${selectedQuote.text}" — ${selectedQuote.author}`;

    const copied = await copyText(textToCopy);

    if (copied) {

        copyLabel.textContent = "COPIED!";

        copyButton.classList.add("copied");

    } else {

        copyLabel.textContent = "COPY FAILED";
    }

    clearTimeout(copyResetTimer);

    copyResetTimer = setTimeout(() => {

        copyLabel.textContent = "COPY QUOTE";

        copyButton.classList.remove("copied");

    }, 1800);
}


/* ---------- 14. ADD / REMOVE FAVOURITE ---------- */

function toggleFavorite() {

    if (currentQuoteIndex === -1) return;

    const index = currentQuoteIndex;

    if (isFavorite(index)) {

        // Remove from favourites
        favoriteQuotes = favoriteQuotes.filter(
            favoriteIndex => favoriteIndex !== index
        );

    } else {

        // Add to favourites
        favoriteQuotes.push(index);
    }

    saveFavorites();

    updateFavoriteButton();

    renderFavorites();
}


/* ---------- 15. CREATE FAVOURITE CARD ---------- */

function createFavoriteCard(index) {

    const quote = quotes[index];

    const card = document.createElement("article");

    card.className = "favorite-card";

    // Quote text
    const text = document.createElement("p");

    text.className = "favorite-card-quote";

    text.textContent = `“${quote.text}”`;

    // Card footer
    const footer = document.createElement("div");

    footer.className = "favorite-card-footer";

    // Author
    const author = document.createElement("span");

    author.className = "favorite-card-author";

    author.textContent = quote.author;

    // Action container
    const actions = document.createElement("div");

    actions.className = "favorite-card-actions";

    // Copy button
    const copyFavoriteButton = document.createElement("button");

    copyFavoriteButton.type = "button";

    copyFavoriteButton.textContent = "↗ Copy";

    copyFavoriteButton.setAttribute("aria-label", "Copy favourite quote");

    copyFavoriteButton.addEventListener("click", async () => {

        const copied = await copyText(
            `"${quote.text}" — ${quote.author}`
        );

        copyFavoriteButton.textContent = copied ? "Copied!" : "Failed";

        setTimeout(() => {
            copyFavoriteButton.textContent = "↗ Copy";
        }, 1600);
    });

    // Remove button
    const removeFavoriteButton = document.createElement("button");

    removeFavoriteButton.type = "button";

    removeFavoriteButton.textContent = "♥ Remove";

    removeFavoriteButton.setAttribute(
        "aria-label",
        "Remove quote from favourites"
    );

    removeFavoriteButton.addEventListener("click", () => {

        favoriteQuotes = favoriteQuotes.filter(
            favoriteIndex => favoriteIndex !== index
        );

        saveFavorites();

        renderFavorites();

        updateFavoriteButton();
    });

    // Assemble card
    actions.appendChild(copyFavoriteButton);

    actions.appendChild(removeFavoriteButton);

    footer.appendChild(author);

    footer.appendChild(actions);

    card.appendChild(text);

    card.appendChild(footer);

    return card;
}


/* ---------- 16. RENDER FAVOURITES ---------- */

function renderFavorites() {

    // Clear old cards
    favoritesList.innerHTML = "";

    // Update saved count
    favoritesCount.textContent =
        `${favoriteQuotes.length} SAVED`;

    // Empty state
    if (favoriteQuotes.length === 0) {

        const emptyMessage = document.createElement("div");

        emptyMessage.className = "empty-favorites";

        const heart = document.createElement("span");

        heart.className = "empty-heart";

        heart.textContent = "♡";

        const message = document.createElement("p");

        message.textContent =
            "Your favourite thoughts will appear here.";

        emptyMessage.appendChild(heart);

        emptyMessage.appendChild(message);

        favoritesList.appendChild(emptyMessage);

        return;
    }

    // Display saved quotes
    favoriteQuotes.forEach(index => {

        const card = createFavoriteCard(index);

        favoritesList.appendChild(card);
    });
}


/* ---------- 17. EVENT LISTENERS ---------- */

// Generate another quote
newQuoteButton.addEventListener("click", generateNewQuote);

// Copy current quote
copyButton.addEventListener("click", copyQuote);

// Save or remove current favourite
favoriteButton.addEventListener("click", toggleFavorite);


/* ---------- 18. INITIALIZE APPLICATION ---------- */

function initializeApp() {

    if (quotes.length === 0) {

        quoteText.textContent = "No quotes available.";

        quoteAuthor.textContent = "";

        return;
    }

    // Shuffle quote collection
    shuffleQuotes();

    // Display a random quote
    const initialIndex = getRandomQuoteIndex();

    displayQuote(initialIndex, false);

    // Load saved favourites
    renderFavorites();
}


// Start Quietly.
initializeApp();


/* =========================================
   END OF QUIETLY.
========================================= */
