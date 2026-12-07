
/* =================================
   ACHIEVERS GALLERY SYSTEM
   Browser Storage using IndexedDB
================================= */

const DB_NAME = "CrystalAchieversDB";
const STORE_NAME = "achievers";

let achievers = [];
let activeFilter = "all";
let visibleCount = 12;

const uploadInput = document.getElementById("achieverUpload");
const gallery = document.getElementById("achieversGrid");
const emptyGallery = document.getElementById("galleryEmpty");
const totalDisplay = document.getElementById("totalAchievers");

const dbRequest = indexedDB.open(DB_NAME, 1);

dbRequest.onupgradeneeded = function(event) {
    const db = event.target.result;

    if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, {
            keyPath: "id",
            autoIncrement: true
        });
    }
};

function getDB() {
    return new Promise((resolve, reject) => {
        if (dbRequest.result) {
            resolve(dbRequest.result);
        } else {
            dbRequest.onsuccess = () => resolve(dbRequest.result);
            dbRequest.onerror = () => reject(dbRequest.error);
        }
    });
}

async function saveAchiever(data) {
    const db = await getDB();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readwrite");

        transaction.objectStore(STORE_NAME).add(data);

        transaction.oncomplete = resolve;
        transaction.onerror = () => reject(transaction.error);
    });
}

async function getAchievers() {
    const db = await getDB();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readonly");

        const request = transaction
            .objectStore(STORE_NAME)
            .getAll();

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
}

async function deleteAchiever(id) {
    const db = await getDB();

    return new Promise((resolve, reject) => {
        const transaction = db.transaction(STORE_NAME, "readwrite");

        transaction.objectStore(STORE_NAME).delete(id);

        transaction.oncomplete = resolve;
        transaction.onerror = () => reject(transaction.error);
    });
}


/* LOAD GALLERY */

async function loadGallery() {
    achievers = await getAchievers();
    renderGallery();
}


/* UPLOAD PHOTOS */

if (uploadInput) {
uploadInput.addEventListener("change", async function() {

    const files = Array.from(this.files);

    if (!files.length) return;

    if (achievers.length + files.length > 1000) {
        alert("Gallery limit is 1000 photographs.");
        return;
    }

    for (const file of files) {

        if (!file.type.startsWith("image/")) continue;

        const name = prompt("Enter student name:");

        if (!name || !name.trim()) continue;

        const achievement = prompt("Enter achievement title:", "Proud Achiever") || "Proud Achiever";

        const category = prompt(
            "Enter category: NEET, School or Foundation",
            "School"
        ) || "School";

        await saveAchiever({
            name: name.trim(),
            achievement: achievement.trim(),
            category: category.trim(),
            image: file,
            date: new Date().toISOString()
        });

    }

    this.value = "";

    await loadGallery();

});
}


/* RENDER GALLERY */

function renderGallery() {

    if (!gallery || !emptyGallery || !totalDisplay) return;

    gallery.innerHTML = "";

    totalDisplay.textContent = achievers.length;

    const filtered = achievers.filter(item =>
        activeFilter === "all" ||
        item.category.toLowerCase() === activeFilter.toLowerCase()
    );

    const displayed = filtered.slice(0, visibleCount);

    emptyGallery.style.display =
        filtered.length === 0 ? "block" : "none";

    displayed.forEach(item => {

        const card = document.createElement("div");
        card.className = "achiever-card";

        const imageURL = URL.createObjectURL(item.image);

        card.innerHTML = `
            <button class="delete-achiever"
                    aria-label="Delete photograph">
                <i class="fa-solid fa-trash"></i>
            </button>

            <div class="achiever-photo">
                <img src="${imageURL}" alt="Student achiever">
            </div>

            <div class="achiever-info">
                <h3>${escapeHTML(item.name)}</h3>

                <p>${escapeHTML(item.achievement)}</p>

                <span class="achiever-category">
                    ${escapeHTML(item.category)}
                </span>
            </div>
        `;

        card.querySelector(".achiever-photo").addEventListener(
            "click", () => openLightbox(imageURL, item.name)
        );

        card.querySelector(".delete-achiever").addEventListener(
            "click", async () => {

                if (confirm("Delete this achiever photograph?")) {
                    await deleteAchiever(item.id);
                    await loadGallery();
                }

            }
        );

        gallery.appendChild(card);

    });

    const loadMoreBtn = document.getElementById("loadMoreAchievers");
    if (loadMoreBtn) {
        loadMoreBtn.style.display =
            filtered.length > visibleCount ? "inline-block" : "none";
    }

}


/* SAFE TEXT */

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}


/* FILTERS */

document.querySelectorAll(".filter-btn").forEach(button => {

    button.addEventListener("click", function() {

        document.querySelectorAll(".filter-btn")
            .forEach(btn => btn.classList.remove("active"));

        this.classList.add("active");

        activeFilter = this.dataset.filter;
        visibleCount = 12;

        renderGallery();

    });

});


/* VIEW MORE */

const loadMoreAchieversBtn = document.getElementById("loadMoreAchievers");
if (loadMoreAchieversBtn) {
    loadMoreAchieversBtn.addEventListener("click", function() {
        visibleCount += 12;
        renderGallery();
    });
}


/* LIGHTBOX */

function openLightbox(image, name) {

    document.getElementById("lightboxImage").src = image;

    document.getElementById("lightboxCaption").textContent = name;

    document.getElementById("achieverLightbox")
        .classList.add("active");

}

function closeLightbox() {

    document.getElementById("achieverLightbox")
        .classList.remove("active");

}

const closeLightboxBtn = document.getElementById("closeAchieverLightbox");
if (closeLightboxBtn) {
    closeLightboxBtn.addEventListener("click", closeLightbox);
}

const lightboxEl = document.getElementById("achieverLightbox");
if (lightboxEl) {
    lightboxEl.addEventListener("click", function(event) {
        if (event.target === this) {
            closeLightbox();
        }
    });
}


/* INITIALIZE */

dbRequest.onsuccess = function() {
    loadGallery();
};

dbRequest.onerror = function() {
    console.error("Unable to open achievers database.");
};