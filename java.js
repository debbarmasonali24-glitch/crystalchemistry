
document.addEventListener("DOMContentLoaded", function () {

    const galleryTabs = document.querySelectorAll(".gallery-tab");
    const mediaItems = document.querySelectorAll(".media-item");

    galleryTabs.forEach(tab => {

        tab.addEventListener("click", function () {

            // Remove active class from all buttons
            galleryTabs.forEach(btn => {
                btn.classList.remove("active");
            });

            // Activate clicked button
            this.classList.add("active");

            const filter = this.getAttribute("data-filter");

            // Filter photos and videos
            mediaItems.forEach(item => {

                const type = item.getAttribute("data-type");

                if (filter === "all" || filter === type) {
                    item.style.display = "";
                } else {
                    item.style.display = "none";
                }

            });

        });

    });

});

document.addEventListener("DOMContentLoaded", function () {

    const menuToggle = document.getElementById("menuToggle");
    const mainNav = document.getElementById("mainNav");

    if (!menuToggle || !mainNav) return;

    const menuIcon = menuToggle.querySelector("i");

    menuToggle.addEventListener("click", function () {

        const isOpen = mainNav.classList.toggle("active");

        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Close navigation" : "Open navigation"
        );

        if (menuIcon) {
            menuIcon.className = isOpen
                ? "fa-solid fa-xmark"
                : "fa-solid fa-bars";
        }

    });

    mainNav.querySelectorAll("a").forEach(function (link) {

        link.addEventListener("click", function () {

            mainNav.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");
            menuToggle.setAttribute("aria-label", "Open navigation");

            if (menuIcon) {
                menuIcon.className = "fa-solid fa-bars";
            }

        });

    });

    window.addEventListener("resize", function () {

        if (window.innerWidth > 767) {
            mainNav.classList.remove("active");
            menuToggle.setAttribute("aria-expanded", "false");

            if (menuIcon) {
                menuIcon.className = "fa-solid fa-bars";
            }
        }

    });

});
document.addEventListener("DOMContentLoaded", () => {

    const elements = document.querySelectorAll(
        ".about-card, .role-card, .feature-card, " +
        ".management-card, .section-heading, .contact-card"
    );

    const observer = new IntersectionObserver((entries) => {

        entries.forEach((entry) => {

            if (entry.isIntersecting) {
                entry.target.classList.add("reveal-visible");
                observer.unobserve(entry.target);
            }

        });

    }, {
        threshold: 0.12
    });

    elements.forEach((element, index) => {
        element.classList.add("reveal-item");
        element.style.transitionDelay = `${(index % 3) * 100}ms`;
        observer.observe(element);
    });

});

/* =========================================================
   MULTI-PAGE TAB ROUTER (SEPARATE VIEW PER NAV TAB)
   ========================================================= */
(function () {
    const PAGE_ALIASES = {
        "": "home",
        "home": "home",
        "download": "home",
        "about": "about",
        "courses": "courses",
        "achievers": "achievers",
        "gallery": "gallery",
        "contact": "contact"
    };

    const HASH_FOR_PAGE = {
        "home": "#home",
        "about": "#about",
        "courses": "#Courses",
        "achievers": "#achievers",
        "gallery": "#gallery",
        "contact": "#contact"
    };

    let currentPage = "home";

    function resolvePage(rawHash) {
        const key = String(rawHash || "").replace(/^#/, "").trim().toLowerCase();
        return PAGE_ALIASES[key] || "home";
    }

    function closeMobileMenu() {
        const menuToggle = document.getElementById("menuToggle");
        const mainNav = document.getElementById("mainNav");
        if (!menuToggle || !mainNav) return;
        mainNav.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");
        menuToggle.setAttribute("aria-label", "Open navigation");
        const menuIcon = menuToggle.querySelector("i");
        if (menuIcon) {
            menuIcon.className = "fa-solid fa-bars";
        }
    }

    function switchPage(targetPage, options) {
        const opts = options || {};
        const page = PAGE_ALIASES[String(targetPage || "").toLowerCase()] || "home";
        const pages = document.querySelectorAll(".tab-page[data-page]");
        if (!pages.length) return;

        currentPage = page;
        pages.forEach(function (sec) {
            const isTarget = sec.getAttribute("data-page") === page;
            sec.classList.toggle("active-page", isTarget);
        });

        document.querySelectorAll("#mainNav a, #mobileBottomNav a").forEach(function (link) {
            const tab = link.getAttribute("data-tab") || resolvePage(link.getAttribute("href"));
            link.classList.toggle("active-tab", tab === page);
        });

        closeMobileMenu();

        if (opts.updateHash !== false) {
            const desiredHash = opts.rawHash || HASH_FOR_PAGE[page] || "#home";
            if (window.location.hash.toLowerCase() !== desiredHash.toLowerCase()) {
                try {
                    history.pushState(null, "", desiredHash);
                } catch (e) {
                    window.location.hash = desiredHash;
                }
            }
        }

        if (opts.scrollToId) {
            const targetEl = document.getElementById(opts.scrollToId);
            if (targetEl) {
                setTimeout(function () {
                    targetEl.scrollIntoView({ behavior: "smooth", block: "start" });
                }, 60);
                return;
            }
        }

        if (opts.scroll !== false) {
            window.scrollTo({ top: 0, behavior: opts.instant ? "auto" : "smooth" });
        }
    }

    window.CrystalPageRouter = {
        switchPage: switchPage,
        getActivePage: function () { return currentPage; }
    };

    document.addEventListener("DOMContentLoaded", function () {
        const initialHash = window.location.hash;
        const initialPage = resolvePage(initialHash);
        const scrollToDownload = initialHash.toLowerCase() === "#download" ? "download" : null;
        switchPage(initialPage, { updateHash: false, scroll: false, instant: true, scrollToId: scrollToDownload });

        document.addEventListener("click", function (ev) {
            const anchor = ev.target.closest('a[href^="#"]');
            if (!anchor) return;
            const href = anchor.getAttribute("href");
            if (!href || href === "#") return;
            const rawKey = href.replace(/^#/, "").trim().toLowerCase();
            if (!Object.prototype.hasOwnProperty.call(PAGE_ALIASES, rawKey)) return;

            ev.preventDefault();
            const targetPage = PAGE_ALIASES[rawKey];
            switchPage(targetPage, {
                rawHash: href,
                scrollToId: rawKey === "download" ? "download" : null
            });
        });

        window.addEventListener("hashchange", function () {
            const hash = window.location.hash;
            const targetPage = resolvePage(hash);
            const rawKey = hash.replace(/^#/, "").trim().toLowerCase();
            switchPage(targetPage, {
                updateHash: false,
                scrollToId: rawKey === "download" ? "download" : null
            });
        });
    });
})();

window.addEventListener("load", function () {

    const loader = document.getElementById("loading-screen");
    if (!loader) return;

    setTimeout(function () {
        loader.classList.add("hide-loader");
    }, 1050);

});
