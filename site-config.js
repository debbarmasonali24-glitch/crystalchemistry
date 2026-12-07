/* =========================================================
   CRYSTAL CHEMISTRY CLASSES - CENTRAL SITE CONFIGURATION
   Controls index.html, index form.html, and syncs with admin.html
   Works seamlessly on both file:// and http(s)://
   ========================================================= */

(function (global) {
    "use strict";

    const STORAGE_KEY = "ccc_site_config_v1";
    const ENQUIRIES_KEY = "ccc_enquiries_v1";
    const AUTH_KEY = "ccc_admin_auth_v1";
    const FIREBASE_REST_CFG = {
        apiKey: "AIzaSyBOQbkS9lxPDdygpX-RAKcH_ZnA6t0yG08",
        projectId: "chemistry-5808b",
        storageBucket: "chemistry-5808b.firebasestorage.app"
    };
    const FIRESTORE_DOC_URL =
        "https://firestore.googleapis.com/v1/projects/" +
        FIREBASE_REST_CFG.projectId +
        "/databases/(default)/documents/siteConfig/main?key=" +
        encodeURIComponent(FIREBASE_REST_CFG.apiKey);
    const SYNC_CHANNEL_NAME = "ccc_live_sync_v1";
    let syncChannel = null;
    try {
        if ("BroadcastChannel" in global) {
            syncChannel = new BroadcastChannel(SYNC_CHANNEL_NAME);
        }
    } catch (e) {
        syncChannel = null;
    }

    function notifyLiveUpdate() {
        if (syncChannel) {
            try {
                syncChannel.postMessage({ type: "config-updated", ts: Date.now() });
            } catch (e) {
                // Ignore broadcast error
            }
        }
    }

    const DEFAULT_SITE_CONFIG = {
        meta: {
            siteTitle: "Crystal Chemistry Class | Management Portal",
            siteDescription: "Crystal Chemistry Class - Advanced Chemistry Learning and Management System",
            publicTheme: "default", // default | emerald | indigo | crimson
            maintenanceMode: false,
            maintenanceTitle: "Portal Under Scheduled Maintenance",
            maintenanceMessage: "We are updating study materials and schedules. Please contact us on WhatsApp for urgent enquiries.",
            showLoadingScreen: true,
            lastUpdated: new Date().toISOString()
        },

        notice: {
            enabled: false,
            badge: "ADMISSIONS OPEN",
            text: "New Batches for Class 11, Class 12 & NEET Chemistry 2026-27 starting soon. Limited seats!",
            ctaText: "Apply Now",
            ctaLink: "index form.html",
            style: "emerald" // emerald | amber | crimson | slate
        },

        brand: {
            name: "CRYSTAL",
            subtitle: "CHEMISTRY CLASSES",
            byline: "By Tutan Sir",
            logo: "LOGO.png",
            phone1: "+91 8837425217",
            phone1Raw: "+918837425217",
            phone2: "+91 9089858052",
            phone2Raw: "+919089858052",
            apkFile: "Crystal Chemistry Classes.apk",
            apkLabelSmall: "DOWNLOAD OUR APP",
            apkLabelStrong: "Download Now"
        },

        sections: {
            hero: true,
            about: true,
            courses: true,
            achievers: true,
            gallery: true,
            contact: true,
            appDownload: true,
            footer: true
        },

        hero: {
            label: "ADVANCED CHEMISTRY LEARNING",
            headingPrefix: "Welcome to",
            headingHighlight: "Crystal Chemistry Classes",
            description: "A modern educational management platform designed to connect students, teachers and institute management in one secure system.",
            primaryBtnText: "CONTACT US",
            primaryBtnLink: "#contact",
            secondaryBtnText: "ABOUT SIR",
            secondaryBtnLink: "#about",
            image: "IMG_1030.PNG",
            captionSubtitle: "CRYSTAL CHEMISTRY CLASSES",
            captionTitle: "Learn. Understand. Achieve.",
            floatingTeacherName: "MR.Tutan Das",
            floatingPlatformTag: "Advanced Learning Platform"
        },

        about: {
            label: "ABOUT OUR INSTITUTE",
            headingPrefix: "Making Chemistry",
            headingHighlight: "Simple & Interesting.",
            paragraph1: "Welcome to Crystal Chemistry Classes, an educational platform dedicated to making chemistry easier to understand through structured learning and academic guidance.",
            paragraph2: "Under the leadership of Mr. Tutan Das, our institute focuses on building strong conceptual understanding and helping students develop confidence in chemistry.",
            image: "IMG_1030.PNG",
            highlights: [
                {
                    title: "Concept-Based Learning",
                    description: "Understand chemistry from the basics."
                },
                {
                    title: "Structured Study Materials",
                    description: "Organized notes and learning resources."
                },
                {
                    title: "Academic Guidance",
                    description: "Focused support throughout learning."
                }
            ],
            ctaText: "Explore Our Courses",
            ctaLink: "#Courses"
        },

        coursesHeading: {
            label: "OUR ACADEMIC PROGRAMS",
            headingPrefix: "Explore Our",
            headingHighlight: "Courses",
            description: "Discover the right chemistry learning program for your academic journey."
        },

        courses: [
            {
                id: "course-8",
                title: "Class 8",
                formOption: "Class 8 Chemistry",
                category: "FOUNDATION LEVEL",
                badge: "CLASS 08",
                description: "Build strong scientific fundamentals and develop curiosity through learning.",
                image: "8.png",
                buttonText: "Explore Course",
                active: true
            },
            {
                id: "course-9",
                title: "Class 9",
                formOption: "Class 9 Chemistry",
                category: "ACADEMIC PROGRAM",
                badge: "CLASS 09",
                description: "Strengthen your science concepts with structured academic preparation.",
                image: "9.png",
                buttonText: "Explore Course",
                active: true
            },
            {
                id: "course-10",
                title: "Class 10",
                formOption: "Class 10 Chemistry",
                category: "BOARD EXAM PROGRAM",
                badge: "CLASS 10",
                description: "Prepare for board examinations with focused chemistry learning.",
                image: "10.png",
                buttonText: "Explore Course",
                active: true
            },
            {
                id: "course-11",
                title: "Class 11",
                formOption: "Class 11 Chemistry",
                category: "ADVANCED CHEMISTRY",
                badge: "CLASS 11",
                description: "Explore fundamental chemistry concepts and develop advanced understanding.",
                image: "11.png",
                buttonText: "Explore Course",
                active: true
            },
            {
                id: "course-12",
                title: "Class 12",
                formOption: "Class 12 Chemistry",
                category: "ADVANCED CHEMISTRY",
                badge: "CLASS 12",
                description: "Master important chemistry topics through systematic exam preparation.",
                image: "12.png",
                buttonText: "Explore Course",
                active: true
            },
            {
                id: "course-neet",
                title: "NEET Chemistry",
                formOption: "NEET Chemistry",
                category: "COMPETITIVE EXAMINATION",
                badge: "NEET",
                description: "Master Physical, Organic and Inorganic Chemistry with conceptual learning, practice questions and exam-oriented preparation.",
                image: "13.png",
                buttonText: "Explore Course",
                active: true
            },
            {
                id: "course-foundation",
                title: "Foundation",
                formOption: "Foundation",
                category: "CONCEPT DEVELOPMENT",
                badge: "FOUNDATION",
                description: "Develop a strong academic foundation for future competitive examinations.",
                image: "14.png",
                buttonText: "Explore Course",
                active: true
            },
            {
                id: "course-repeaters",
                title: "Repeaters",
                formOption: "Repeaters",
                category: "INTENSIVE PREPARATION",
                badge: "REPEATERS",
                description: "Strengthen concepts, revise important topics and improve exam readiness.",
                image: "15.png",
                buttonText: "Explore Course",
                active: true
            }
        ],

        achieversHeading: {
            label: "EXCELLENCE & ACHIEVEMENT",
            headingPrefix: "Our Recent",
            headingHighlight: "Achievers",
            description: "Celebrating the dedication, hard work and outstanding success of our students."
        },

        achieverCategories: [
            "Board Topper",
            "Joint Entrance",
            "NEET"
        ],

        achievers: [
            {
                id: "ach-1",
                name: "Abhik Sarkar",
                achievement: "98.20% in Chemistry JEE Mains 2026 (IIT KHARAGPUR)",
                badge: "(IIT KHARAGPUR)",
                category: "Joint Entrance",
                image: "1 (2).jpeg",
                active: true
            },
            {
                id: "ach-2",
                name: "Hrituraj Das",
                achievement: "95.62% Percentile in Chemistry (Re-NEET) (MBBS)",
                badge: "",
                category: "NEET",
                image: "1 (3).jpeg",
                active: true
            },
            {
                id: "ach-3",
                name: "Manashi Das",
                achievement: "91.10% Percentile in Chemistry (Re-NEET) (MBBS)",
                badge: "",
                category: "NEET",
                image: "1 (1).jpeg",
                active: true
            },
            {
                id: "ach-4",
                name: "Utsab Das",
                achievement: "97%tile in Chemistry (JEE Main)",
                badge: "",
                category: "Joint Entrance",
                image: "1  (4).png",
                active: true
            },
            {
                id: "ach-5",
                name: "Swarnali Saha",
                achievement: "96.87%tile in (CUET UG) & 95 in Chemistry (Board)",
                badge: "",
                category: "Board Topper",
                image: "1  (5).png",
                active: true
            },
            {
                id: "ach-6",
                name: "Anushree Bhowmik",
                achievement: "95.8% in Board Examination",
                badge: "",
                category: "Board Topper",
                image: "1  (6).png",
                active: true
            }
        ],

        galleryHeading: {
            label: "OUR MEMORIES",
            headingPrefix: "Life at",
            headingHighlight: "Crystal Chemistry Classes",
            description: "Explore our classroom moments, special events and memorable experiences."
        },

        gallery: [
            { id: "gal-p1", type: "photo", src: "Screenshot 2026-12-05 204701.jpg", caption: "Academy Event", active: true },
            { id: "gal-p2", type: "photo", src: "Screenshot 2026-12-05 204816.jpg", caption: "Classroom", active: true },
            { id: "gal-p3", type: "photo", src: "WhatsApp Image 2026-12-05 at 8.57.50 PM.jpeg", caption: "Students", active: true },
            { id: "gal-p4", type: "photo", src: "WhatsApp Image 2026-12-05 at 10.55.39 PM (1).jpeg", caption: "Academy Celebration", active: true },
            { id: "gal-p5", type: "photo", src: "WhatsApp Image 2026-12-05 at 10.55.39 PM.jpeg", caption: "Academy Memories", active: true },
            { id: "gal-v1", type: "video", src: "videos/video1.mp4", caption: "Academy Video", active: true },
            { id: "gal-v2", type: "video", src: "videos/video2.mp4", caption: "Classroom", active: true },
            { id: "gal-v3", type: "video", src: "videos/video3.mp4", caption: "Student Activities", active: true },
            { id: "gal-v4", type: "video", src: "videos/video4.mp4", caption: "Special Events", active: true },
            { id: "gal-v5", type: "video", src: "videos/video5.mp4", caption: "Academy Memories", active: true }
        ],

        contact: {
            label: "GET IN TOUCH",
            headingPrefix: "Contact",
            headingHighlight: "Us",
            description: "Have questions about our chemistry classes? Connect with us today.",
            brandTitle: "CRYSTAL CHEMISTRY CLASSES",
            brandSubtitle: "By Tutan Sir",
            displayPhone: "88374 25217",
            telLink: "+918837425217",
            whatsappNumber: "918837425217",
            whatsappBtnText: "Chat With Us on WhatsApp",
            addressHtml: "Ramnagar Road No. 2,<br>3rd Crossing, Ram Nagar,<br>Agartala, Tripura – 799002",
            addressPlain: "Ramnagar Road No. 2, 3rd Crossing, Ram Nagar, Agartala, Tripura – 799002",
            directionsUrl: "https://www.google.com/maps/place/CRYSTAL+CHEMISTRY+CLASSES+by+TUTAN+SIR/@23.8361455,91.2625979,16.7z/data=!4m6!3m5!1s0x3753f5fe961ddbf5:0x3e08aadc0fe6188d!8m2!3d23.8369479!4d91.2649462!16s%2Fg%2F11kryqtqfd?entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D",
            mapEmbedUrl: "https://maps.google.com/maps?q=Ramnagar%20Road%20No.%202%2C%203rd%20Crossing%2C%20Ram%20Nagar%2C%20Agartala%2C%20Tripura%20799002&t=&z=16&ie=UTF8&iwloc=&output=embed"
        },

        appDownload: {
            label: "OUR OFFICIAL MOBILE APP",
            headingPrefix: "Learning Chemistry,",
            headingHighlight: "Anywhere Anytime.",
            description: "Stay connected with Crystal Chemistry Classes. Access your learning platform directly from your smartphone with our official mobile application.",
            features: ["Learning Resources", "Student Portal", "Easy Access"],
            androidBtnSmall: "DOWNLOAD FOR",
            androidBtnStrong: "Android APK",
            playStoreBtnSmall: "COMING SOON ON",
            playStoreBtnStrong: "Google Play Store",
            note: "Official Crystal Chemistry Classes application.",
            cardByline: "BY TUTAN SIR"
        },

        social: {
            instagram: "https://www.instagram.com/tutan_das124/",
            facebook: "https://www.facebook.com/share/19xvKaZqPH/",
            youtube: "https://youtube.com/@crystalchemistryclasses",
            whatsapp: "https://wa.me/918837425217"
        },

        footer: {
            aboutDescription: "Making Chemistry simple, interesting and understandable through concept-based learning and dedicated academic guidance.",
            copyright: "© 2026 CRYSTAL CHEMISTRY CLASSES. All Rights Reserved.",
            tagline: "Designed with ♥ for Chemistry Education"
        },

        googleDrive: {
            clientId: "1015865844515-t4sj5ulrfu9p0kkuj3lunpikojodt2ls.apps.googleusercontent.com",
            folderId: "",
            folderName: "Crystal Chemistry Classes Storage",
            makePublic: true,
            autoUploadMedia: false
        }
    };

    function deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function deepMerge(target, source) {
        if (!source || typeof source !== "object") return target;
        const output = Array.isArray(target) ? target.slice() : Object.assign({}, target);
        Object.keys(source).forEach(function (key) {
            const srcVal = source[key];
            const tgtVal = output[key];
            if (Array.isArray(srcVal)) {
                output[key] = deepClone(srcVal);
            } else if (srcVal && typeof srcVal === "object" && tgtVal && typeof tgtVal === "object" && !Array.isArray(tgtVal)) {
                output[key] = deepMerge(tgtVal, srcVal);
            } else if (srcVal !== undefined) {
                output[key] = srcVal;
            }
        });
        return output;
    }

    function escapeHTML(str) {
        return String(str == null ? "" : str).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }

    function normalizeMediaUrl(url, kind) {
        const val = String(url == null ? "" : url).trim();
        if (!val) return val;
        if (global.CrystalDriveStorage && typeof global.CrystalDriveStorage.normalizeDriveUrl === "function") {
            return global.CrystalDriveStorage.normalizeDriveUrl(val, kind);
        }
        if (!/drive\.google\.com|googleusercontent\.com/i.test(val)) return val;
        const patterns = [
            /\/file\/d\/([a-zA-Z0-9_-]+)/i,
            /[?&]id=([a-zA-Z0-9_-]+)/i,
            /lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/i
        ];
        let id = "";
        for (let i = 0; i < patterns.length; i++) {
            const m = val.match(patterns[i]);
            if (m && m[1]) {
                id = m[1];
                break;
            }
        }
        if (!id) return val;
        if (kind === "video" || kind === "download" || kind === "apk") {
            return "https://drive.google.com/uc?export=download&id=" + id;
        }
        return "https://drive.google.com/thumbnail?id=" + id + "&sz=w1600";
    }

    function getConfig() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) return deepClone(DEFAULT_SITE_CONFIG);
            const parsed = JSON.parse(raw);
            const merged = deepMerge(DEFAULT_SITE_CONFIG, parsed);
            if (!merged.googleDrive.clientId) {
                merged.googleDrive.clientId = DEFAULT_SITE_CONFIG.googleDrive.clientId;
            }
            return merged;
        } catch (err) {
            console.warn("CrystalCMS: failed reading saved config, using defaults.", err);
            return deepClone(DEFAULT_SITE_CONFIG);
        }
    }

    function saveConfig(newConfig, options) {
        const opts = options || {};
        const merged = deepMerge(DEFAULT_SITE_CONFIG, newConfig);
        if (!opts.preserveTimestamp || !merged.meta.lastUpdated) {
            merged.meta.lastUpdated = new Date().toISOString();
        }
        localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
        if (!opts.silent) {
            notifyLiveUpdate();
        }
        return merged;
    }

    function applyCloudConfigIfNewer(cloudCfg, fallbackUpdatedAt) {
        if (!cloudCfg || typeof cloudCfg !== "object") return false;
        const localCfg = getConfig();
        const cloudTime = Date.parse((cloudCfg.meta && cloudCfg.meta.lastUpdated) || fallbackUpdatedAt || "") || 0;
        const localTime = Date.parse((localCfg.meta && localCfg.meta.lastUpdated) || "") || 0;
        const hasLocalSaved = Boolean(localStorage.getItem(STORAGE_KEY));
        if (!hasLocalSaved || cloudTime > localTime) {
            saveConfig(cloudCfg, { preserveTimestamp: true, silent: true });
            return true;
        }
        return false;
    }

    async function getAuthHeaderIfSignedIn() {
        try {
            if (global.CrystalCloudSync && typeof global.CrystalCloudSync.getFirebaseIdToken === "function") {
                const tok = await global.CrystalCloudSync.getFirebaseIdToken();
                if (tok) return { "Authorization": "Bearer " + tok };
            }
        } catch (e) {
            // Ignore auth token lookup errors
        }
        return {};
    }

    async function restPullConfig() {
        const res = await fetch(FIRESTORE_DOC_URL, { method: "GET", cache: "no-store" });
        if (res.status === 404) return null;
        if (!res.ok) {
            throw new Error("Firestore REST pull failed (" + res.status + ")");
        }
        const docJson = await res.json();
        const payloadField = docJson && docJson.fields && docJson.fields.payload && docJson.fields.payload.stringValue;
        if (!payloadField) return null;
        return JSON.parse(payloadField);
    }

    async function restPushConfig(configObj) {
        const authHdr = await getAuthHeaderIfSignedIn();
        const headers = Object.assign({ "Content-Type": "application/json" }, authHdr);
        const body = {
            fields: {
                payload: { stringValue: JSON.stringify(configObj) },
                updatedAt: { stringValue: (configObj.meta && configObj.meta.lastUpdated) || new Date().toISOString() }
            }
        };
        const res = await fetch(FIRESTORE_DOC_URL, {
            method: "PATCH",
            headers: headers,
            body: JSON.stringify(body)
        });
        if (!res.ok) {
            let msg = "Firestore write failed (" + res.status + ")";
            try {
                const errJson = await res.json();
                if (errJson && errJson.error && errJson.error.message) {
                    msg = errJson.error.message;
                }
            } catch (e) {}
            throw new Error(msg);
        }
        return true;
    }

    async function restUploadFile(file, folder) {
        const safeFolder = String(folder || "media").replace(/[^a-zA-Z0-9/_-]/g, "");
        const safeName = String((file && file.name) || "upload.bin").replace(/[^a-zA-Z0-9._-]/g, "_");
        const objectPath = safeFolder + "/" + Date.now() + "_" + safeName;
        const uploadUrl =
            "https://firebasestorage.googleapis.com/v0/b/" +
            FIREBASE_REST_CFG.storageBucket +
            "/o?uploadType=media&name=" +
            encodeURIComponent(objectPath);
        const authHdr = await getAuthHeaderIfSignedIn();
        const headers = Object.assign(
            { "Content-Type": (file && file.type) || "application/octet-stream" },
            authHdr
        );
        const res = await fetch(uploadUrl, {
            method: "POST",
            headers: headers,
            body: file
        });
        if (!res.ok) {
            let msg = "Firebase Storage upload failed (" + res.status + ")";
            try {
                const errJson = await res.json();
                if (errJson && errJson.error && errJson.error.message) {
                    msg = errJson.error.message;
                }
            } catch (e) {}
            throw new Error(msg);
        }
        const meta = await res.json();
        const token = meta.downloadTokens ? String(meta.downloadTokens).split(",")[0] : "";
        const publicUrl =
            "https://firebasestorage.googleapis.com/v0/b/" +
            FIREBASE_REST_CFG.storageBucket +
            "/o/" +
            encodeURIComponent(meta.name || objectPath) +
            "?alt=media" +
            (token ? "&token=" + encodeURIComponent(token) : "");
        return { url: publicUrl, path: meta.name || objectPath, name: safeName };
    }

    async function cloudUploadFile(file, folder) {
        if (global.CrystalCloudSync && typeof global.CrystalCloudSync.uploadFileToFirebaseStorage === "function") {
            try {
                return await global.CrystalCloudSync.uploadFileToFirebaseStorage(file, folder);
            } catch (sdkErr) {
                // Fall back to REST if SDK fails due to environment
                if (!global.location || /^file:/i.test(global.location.protocol)) {
                    return restUploadFile(file, folder);
                }
                throw sdkErr;
            }
        }
        return restUploadFile(file, folder);
    }

    async function dataUrlToFile(dataUrl, baseName) {
        const res = await fetch(dataUrl);
        const blob = await res.blob();
        const ext = (blob.type && blob.type.split("/")[1]) || "jpg";
        return new File([blob], (baseName || "media") + "." + ext, { type: blob.type || "image/jpeg" });
    }

    async function migrateBase64MediaToCloud(configObj) {
        const cloned = deepClone(configObj);
        const targets = [
            { get: () => cloned.brand && cloned.brand.logo, set: (v) => { cloned.brand.logo = v; }, name: "brand-logo" },
            { get: () => cloned.hero && cloned.hero.image, set: (v) => { cloned.hero.image = v; }, name: "hero-portrait" },
            { get: () => cloned.about && cloned.about.image, set: (v) => { cloned.about.image = v; }, name: "about-photo" }
        ];
        (cloned.courses || []).forEach((c, idx) => {
            targets.push({ get: () => c.image, set: (v) => { c.image = v; }, name: "course-" + idx });
        });
        (cloned.achievers || []).forEach((a, idx) => {
            targets.push({ get: () => a.image, set: (v) => { a.image = v; }, name: "achiever-" + idx });
        });
        (cloned.gallery || []).forEach((g, idx) => {
            targets.push({ get: () => g.src, set: (v) => { g.src = v; }, name: "gallery-" + idx });
        });

        let migratedCount = 0;
        for (let i = 0; i < targets.length; i++) {
            const val = targets[i].get();
            if (typeof val === "string" && val.indexOf("data:") === 0) {
                const file = await dataUrlToFile(val, targets[i].name);
                const uploaded = await cloudUploadFile(file, "site-media");
                targets[i].set(uploaded.url);
                migratedCount++;
            }
        }
        return { config: cloned, migratedCount: migratedCount };
    }

    async function cloudPullConfig() {
        if (global.CrystalCloudSync && typeof global.CrystalCloudSync.pullConfigFromFirestore === "function") {
            try {
                return await global.CrystalCloudSync.pullConfigFromFirestore();
            } catch (e) {
                return restPullConfig();
            }
        }
        return restPullConfig();
    }

    async function cloudPushConfig(configObj) {
        let readyConfig = configObj;
        const jsonLen = JSON.stringify(configObj).length;
        const hasDataUri = JSON.stringify(configObj).indexOf('"data:') !== -1;
        if (hasDataUri || jsonLen > 750000) {
            try {
                const mig = await migrateBase64MediaToCloud(configObj);
                readyConfig = mig.config;
                if (mig.migratedCount > 0) {
                    saveConfig(readyConfig, { preserveTimestamp: true, silent: true });
                }
            } catch (migErr) {
                if (jsonLen > 950000) {
                    throw new Error("Images are too large for Firestore and Firebase Storage upload failed: " + (migErr.message || migErr));
                }
            }
        }

        if (global.CrystalCloudSync && typeof global.CrystalCloudSync.pushConfigToFirestore === "function") {
            await global.CrystalCloudSync.pushConfigToFirestore(readyConfig);
            return readyConfig;
        }
        await restPushConfig(readyConfig);
        return readyConfig;
    }

    function bindLiveSync(refreshCallback) {
        const runRefresh = function () {
            if (typeof refreshCallback === "function") {
                refreshCallback();
            }
        };

        global.addEventListener("storage", function (e) {
            if (!e.key || e.key === STORAGE_KEY) {
                runRefresh();
            }
        });

        if (syncChannel) {
            syncChannel.addEventListener("message", function (ev) {
                if (ev && ev.data && ev.data.type === "config-updated") {
                    runRefresh();
                }
            });
        }

        const pullLatestNow = function () {
            cloudPullConfig().then(function (cloudCfg) {
                if (cloudCfg && applyCloudConfigIfNewer(cloudCfg)) {
                    runRefresh();
                }
            }).catch(function () {
                // Offline or rules restricted; keep local config
            });
        };

        global.addEventListener("focus", function () {
            runRefresh();
            pullLatestNow();
        });
        document.addEventListener("visibilitychange", function () {
            if (!document.hidden) {
                runRefresh();
                pullLatestNow();
            }
        });

        // Initial cloud pull so visitors in any browser/device get latest updates right away
        pullLatestNow();

        let cloudAttached = false;
        const attachCloud = function () {
            if (cloudAttached) return;
            if (global.CrystalCloudSync && typeof global.CrystalCloudSync.subscribeConfigFromFirestore === "function") {
                cloudAttached = true;
                global.CrystalCloudSync.subscribeConfigFromFirestore(function (cloudCfg, updatedAt) {
                    if (applyCloudConfigIfNewer(cloudCfg, updatedAt)) {
                        runRefresh();
                    }
                });
            }
        };
        attachCloud();
        setTimeout(attachCloud, 450);
        setTimeout(attachCloud, 1500);

        // Fallback periodic refresh for file:// environments where ES module onSnapshot cannot load
        setInterval(function () {
            if (!cloudAttached && !document.hidden) {
                pullLatestNow();
            }
        }, 15000);
    }

    function resetConfig(sectionKey) {
        if (!sectionKey) {
            localStorage.removeItem(STORAGE_KEY);
            notifyLiveUpdate();
            return deepClone(DEFAULT_SITE_CONFIG);
        }
        const current = getConfig();
        if (DEFAULT_SITE_CONFIG[sectionKey] !== undefined) {
            current[sectionKey] = deepClone(DEFAULT_SITE_CONFIG[sectionKey]);
            return saveConfig(current);
        }
        return current;
    }

    /* =========================================
       ENQUIRIES STORE
       ========================================= */
    function getEnquiries() {
        try {
            const raw = localStorage.getItem(ENQUIRIES_KEY);
            return raw ? JSON.parse(raw) : [];
        } catch (e) {
            return [];
        }
    }

    function saveEnquiries(list) {
        localStorage.setItem(ENQUIRIES_KEY, JSON.stringify(list));
    }

    function addEnquiry(entry) {
        const list = getEnquiries();
        const item = {
            id: "ENQ-" + Date.now().toString(36).toUpperCase(),
            name: entry.name || "",
            phone: entry.phone || "",
            studentClass: entry.studentClass || "",
            course: entry.course || "",
            message: entry.message || "",
            status: entry.status || "New",
            source: entry.source || "Website Form",
            createdAt: new Date().toISOString()
        };
        list.unshift(item);
        saveEnquiries(list);
        return item;
    }

    function updateEnquiryStatus(id, status) {
        const list = getEnquiries();
        const found = list.find(function (x) { return x.id === id; });
        if (found) {
            found.status = status;
            saveEnquiries(list);
        }
        return list;
    }

    function matchesAchieverCategory(itemCategory, filterValue) {
        const f = String(filterValue || "all").trim().toLowerCase();
        if (!f || f === "all") return true;
        const c = String(itemCategory || "").trim().toLowerCase();
        if (!c) return false;
        if (c === f) return true;

        const aliasGroups = [
            ["board", "board topper", "board toppers"],
            ["jee", "joint entrance", "jee main", "jee mains"]
        ];
        for (let i = 0; i < aliasGroups.length; i++) {
            const grp = aliasGroups[i];
            if (grp.indexOf(f) !== -1 && grp.indexOf(c) !== -1) {
                return true;
            }
        }
        return false;
    }

    function deleteEnquiry(id) {
        const list = getEnquiries().filter(function (x) {
            return x.id !== id && x.firestoreId !== id;
        });
        saveEnquiries(list);
        return list;
    }

    /* =========================================
       ADMIN AUTHENTICATION (LOCAL + SESSION)
       ========================================= */
    function getAuthConfig() {
        try {
            const raw = localStorage.getItem(AUTH_KEY);
            if (!raw) return { passcode: "CRYSTAL2026", adminName: "Tutan Sir", role: "Director & Principal" };
            return JSON.parse(raw);
        } catch (e) {
            return { passcode: "CRYSTAL2026", adminName: "Tutan Sir", role: "Director & Principal" };
        }
    }

    function setAuthConfig(data) {
        const current = getAuthConfig();
        const next = Object.assign({}, current, data);
        localStorage.setItem(AUTH_KEY, JSON.stringify(next));
        return next;
    }

    /* =========================================
       PUBLIC SITE THEME PRESETS
       ========================================= */
    function applyPublicTheme(themeKey) {
        const themes = {
            default: { primary: "#347dbb", dark: "#205b91", light: "#eaf4ff", bg: "#f7faff" },
            emerald: { primary: "#0d6e52", dark: "#064e3b", light: "#ecfdf5", bg: "#f6fbf9" },
            indigo:  { primary: "#4338ca", dark: "#312e81", light: "#eef2ff", bg: "#f7f8ff" },
            crimson: { primary: "#9f1239", dark: "#881337", light: "#fff1f2", bg: "#fff9fa" }
        };
        const t = themes[themeKey] || themes.default;
        const root = document.documentElement;
        root.style.setProperty("--primary", t.primary);
        root.style.setProperty("--primary-dark", t.dark);
        root.style.setProperty("--primary-light", t.light);
        root.style.setProperty("--background", t.bg);
    }

    /* =========================================
       APPLY CONFIGURATION TO INDEX.HTML
       ========================================= */
    function applyToPublicSite() {
        const cfg = getConfig();

        // Title & Meta
        if (cfg.meta.siteTitle) document.title = cfg.meta.siteTitle;
        applyPublicTheme(cfg.meta.publicTheme);

        // Loading screen toggle
        const loader = document.getElementById("loading-screen");
        if (loader && cfg.meta.showLoadingScreen === false) {
            loader.style.display = "none";
        }

        // Maintenance mode overlay
        let maintEl = document.getElementById("ccc-maintenance-overlay");
        if (cfg.meta.maintenanceMode) {
            if (!maintEl) {
                maintEl = document.createElement("div");
                maintEl.id = "ccc-maintenance-overlay";
                maintEl.style.cssText = "position:fixed;inset:0;z-index:99999;background:#ffffff;display:flex;align-items:center;justify-content:center;padding:24px;text-align:center;font-family:Inter,sans-serif;";
                document.body.appendChild(maintEl);
            }
            maintEl.innerHTML =
                '<div style="max-width:520px;padding:40px 32px;border:1px solid #e5e7eb;border-radius:20px;box-shadow:0 20px 50px rgba(15,23,42,0.08);background:#fff;">' +
                '<img src="' + escapeHTML(cfg.brand.logo) + '" alt="Logo" style="width:68px;height:68px;object-fit:contain;margin-bottom:16px;">' +
                '<div style="display:inline-block;padding:4px 12px;border-radius:999px;background:#fef3c7;color:#92400e;font-size:11px;font-weight:700;letter-spacing:1.2px;margin-bottom:14px;">SCHEDULED UPDATE</div>' +
                '<h1 style="font-size:26px;color:#111827;margin-bottom:12px;">' + escapeHTML(cfg.meta.maintenanceTitle) + '</h1>' +
                '<p style="color:#4b5563;font-size:15px;line-height:1.7;margin-bottom:24px;">' + escapeHTML(cfg.meta.maintenanceMessage) + '</p>' +
                '<div style="display:flex;gap:12px;justify-content:center;flex-wrap:wrap;">' +
                '<a href="https://wa.me/' + escapeHTML(cfg.contact.whatsappNumber) + '" target="_blank" style="padding:12px 22px;border-radius:10px;background:#0d6e52;color:#fff;font-weight:600;text-decoration:none;">WhatsApp Us</a>' +
                '<a href="admin.html" style="padding:12px 22px;border-radius:10px;border:1px solid #d1d5db;color:#374151;font-weight:600;text-decoration:none;">Admin Login</a>' +
                '</div></div>';
            maintEl.style.display = "flex";
        } else if (maintEl) {
            maintEl.style.display = "none";
        }

        // Announcement / Notice Banner
        let noticeEl = document.getElementById("ccc-notice-bar");
        if (cfg.notice && cfg.notice.enabled) {
            const styleMap = {
                emerald: { bg: "#064e3b", badgeBg: "#10b981", badgeColor: "#022c22", text: "#ecfdf5" },
                amber:   { bg: "#78350f", badgeBg: "#fbbf24", badgeColor: "#451a03", text: "#fffbeb" },
                crimson: { bg: "#881337", badgeBg: "#fb7185", badgeColor: "#4c0519", text: "#fff1f2" },
                slate:   { bg: "#111827", badgeBg: "#38bdf8", badgeColor: "#082f49", text: "#f8fafc" }
            };
            const st = styleMap[cfg.notice.style] || styleMap.emerald;
            if (!noticeEl) {
                noticeEl = document.createElement("div");
                noticeEl.id = "ccc-notice-bar";
                document.body.insertBefore(noticeEl, document.body.firstChild);
            }
            noticeEl.style.cssText = "background:" + st.bg + ";color:" + st.text + ";padding:10px 5%;display:flex;align-items:center;justify-content:center;gap:12px;flex-wrap:wrap;font-size:13px;font-weight:500;position:relative;z-index:1100;";
            noticeEl.innerHTML =
                '<span style="background:' + st.badgeBg + ';color:' + st.badgeColor + ';padding:3px 10px;border-radius:999px;font-size:11px;font-weight:800;letter-spacing:0.8px;">' + escapeHTML(cfg.notice.badge) + '</span>' +
                '<span>' + escapeHTML(cfg.notice.text) + '</span>' +
                (cfg.notice.ctaText ? '<a href="' + escapeHTML(cfg.notice.ctaLink || "index form.html") + '" style="color:#fff;font-weight:700;text-decoration:underline;text-underline-offset:3px;">' + escapeHTML(cfg.notice.ctaText) + ' →</a>' : '');
        } else if (noticeEl) {
            noticeEl.remove();
        }

        // Section Visibility
        const sectionSelectors = {
            hero: ".hero-section",
            about: ".about-section",
            courses: ".Courses",
            achievers: ".achievers-section",
            gallery: ".gallery-section",
            contact: ".contact-section",
            appDownload: ".app-download-section",
            footer: ".main-footer"
        };
        Object.keys(sectionSelectors).forEach(function (key) {
            const el = document.querySelector(sectionSelectors[key]);
            if (el) {
                el.classList.toggle("cms-section-hidden", Boolean(cfg.sections && cfg.sections[key] === false));
            }
        });

        // Brand & Header
        const headerBrandImg = document.querySelector(".brand-logo img");
        if (headerBrandImg) headerBrandImg.src = normalizeMediaUrl(cfg.brand.logo, "image");
        const headerBrandH2 = document.querySelector(".brand-text h2");
        if (headerBrandH2) headerBrandH2.textContent = cfg.brand.name;
        const headerBrandSpan = document.querySelector(".brand-text span");
        if (headerBrandSpan) headerBrandSpan.textContent = cfg.brand.subtitle;

        const headerPhones = document.querySelectorAll(".header-contacts .header-phone");
        if (headerPhones[0]) {
            headerPhones[0].href = "tel:" + cfg.brand.phone1Raw;
            const strong0 = headerPhones[0].querySelector("strong");
            if (strong0) strong0.textContent = cfg.brand.phone1;
        }
        if (headerPhones[1]) {
            headerPhones[1].href = "tel:" + cfg.brand.phone2Raw;
            const strong1 = headerPhones[1].querySelector("strong");
            if (strong1) strong1.textContent = cfg.brand.phone2;
        }

        const headerApk = document.querySelector(".header-download");
        if (headerApk) {
            headerApk.href = normalizeMediaUrl(cfg.brand.apkFile, "download");
            const smallEl = headerApk.querySelector("small");
            const strongEl = headerApk.querySelector("strong");
            if (smallEl) smallEl.textContent = cfg.brand.apkLabelSmall;
            if (strongEl) strongEl.textContent = cfg.brand.apkLabelStrong;
        }

        // Hero Section
        const heroLabel = document.querySelector(".hero-label");
        if (heroLabel) heroLabel.textContent = cfg.hero.label;
        const heroH1 = document.querySelector(".hero-content h1");
        if (heroH1) heroH1.innerHTML = escapeHTML(cfg.hero.headingPrefix) + " <span>" + escapeHTML(cfg.hero.headingHighlight) + "</span>";
        const heroP = document.querySelector(".hero-content p");
        if (heroP) heroP.textContent = cfg.hero.description;
        const heroPri = document.querySelector(".hero-buttons .primary-button");
        if (heroPri) { heroPri.textContent = cfg.hero.primaryBtnText; heroPri.href = cfg.hero.primaryBtnLink; }
        const heroSec = document.querySelector(".hero-buttons .secondary-button");
        if (heroSec) { heroSec.textContent = cfg.hero.secondaryBtnText; heroSec.href = cfg.hero.secondaryBtnLink; }
        const sirPhoto = document.querySelector(".sir-photo");
        if (sirPhoto) sirPhoto.src = normalizeMediaUrl(cfg.hero.image, "image");
        const heroCapSpan = document.querySelector(".image-caption span");
        if (heroCapSpan) heroCapSpan.textContent = cfg.hero.captionSubtitle;
        const heroCapH3 = document.querySelector(".image-caption h3");
        if (heroCapH3) heroCapH3.textContent = cfg.hero.captionTitle;
        const floatCard = document.querySelector(".floating-card");
        if (floatCard) floatCard.innerHTML = "<span>✦</span> " + escapeHTML(cfg.hero.floatingTeacherName);
        const upperFloat = document.querySelector(".upper-floating-card");
        if (upperFloat) upperFloat.innerHTML = "<span>✦</span> " + escapeHTML(cfg.hero.floatingPlatformTag);

        // About Section
        const aboutImg = document.querySelector(".about-sir-image");
        if (aboutImg) aboutImg.src = normalizeMediaUrl(cfg.about.image, "image");
        const aboutLabel = document.querySelector(".about-label");
        if (aboutLabel) aboutLabel.innerHTML = "<span></span> " + escapeHTML(cfg.about.label);
        const aboutH2 = document.querySelector(".about-content h2");
        if (aboutH2) aboutH2.innerHTML = escapeHTML(cfg.about.headingPrefix) + " <span>" + escapeHTML(cfg.about.headingHighlight) + "</span>";
        const aboutDescs = document.querySelectorAll(".about-content .about-description");
        if (aboutDescs[0]) aboutDescs[0].textContent = cfg.about.paragraph1;
        if (aboutDescs[1]) aboutDescs[1].textContent = cfg.about.paragraph2;

        const highlightsContainer = document.querySelector(".about-highlights");
        if (highlightsContainer && Array.isArray(cfg.about.highlights)) {
            highlightsContainer.innerHTML = cfg.about.highlights.map(function (h) {
                return '<div class="highlight-item">' +
                    '<div class="highlight-icon">✓</div>' +
                    '<div><h4>' + escapeHTML(h.title) + '</h4><p>' + escapeHTML(h.description) + '</p></div>' +
                    '</div>';
            }).join("");
        }
        const aboutBtn = document.querySelector(".about-button");
        if (aboutBtn) {
            aboutBtn.href = cfg.about.ctaLink;
            aboutBtn.innerHTML = escapeHTML(cfg.about.ctaText) + " <span>→</span>";
        }

        // Courses Section
        const coursesLabel = document.querySelector(".courses-label");
        if (coursesLabel) coursesLabel.innerHTML = "<span></span> " + escapeHTML(cfg.coursesHeading.label) + " <span></span>";
        const coursesH2 = document.querySelector(".courses-heading h2");
        if (coursesH2) coursesH2.innerHTML = escapeHTML(cfg.coursesHeading.headingPrefix) + " <span>" + escapeHTML(cfg.coursesHeading.headingHighlight) + "</span>";
        const coursesP = document.querySelector(".courses-heading p");
        if (coursesP) coursesP.textContent = cfg.coursesHeading.description;

        const coursesGrid = document.querySelector(".courses-grid");
        if (coursesGrid && Array.isArray(cfg.courses)) {
            const activeCourses = cfg.courses.filter(function (c) { return c.active !== false; });
            coursesGrid.innerHTML = activeCourses.map(function (c) {
                const targetUrl = "index form.html?course=" + encodeURIComponent(c.formOption || c.title);
                return '<div class="course-card">' +
                    '<div class="course-cover">' +
                    '<img src="' + escapeHTML(normalizeMediaUrl(c.image, "image")) + '" alt="' + escapeHTML(c.title) + '">' +
                    '<div class="cover-overlay">' + escapeHTML(c.badge || c.title) + '</div>' +
                    '</div>' +
                    '<div class="course-info">' +
                    '<span class="course-category">' + escapeHTML(c.category) + '</span>' +
                    '<h3>' + escapeHTML(c.title) + '</h3>' +
                    '<p>' + escapeHTML(c.description) + '</p>' +
                    '<a href="' + targetUrl + '" class="course-button">' + escapeHTML(c.buttonText || "Explore Course") + ' <span>→</span></a>' +
                    '</div></div>';
            }).join("");
        }

        // Achievers Section
        const achLabel = document.querySelector(".achievers-heading .section-label");
        if (achLabel) achLabel.textContent = cfg.achieversHeading.label;
        const achH2 = document.querySelector(".achievers-heading h2");
        if (achH2) achH2.innerHTML = escapeHTML(cfg.achieversHeading.headingPrefix) + " <span>" + escapeHTML(cfg.achieversHeading.headingHighlight) + "</span>";
        const achP = document.querySelector(".achievers-heading p");
        if (achP) achP.textContent = cfg.achieversHeading.description;

        const achFilters = document.getElementById("achieverFilters") || document.querySelector(".achiever-filters");
        const achGrid = document.querySelector(".achievers-grid");
        const categories = Array.isArray(cfg.achieverCategories) && cfg.achieverCategories.length
            ? cfg.achieverCategories
            : ["Board Topper", "Joint Entrance", "NEET"];

        if (achFilters) {
            const activeBtn = achFilters.querySelector(".filter-btn.active");
            const prevFilter = activeBtn ? activeBtn.getAttribute("data-filter") : "all";
            const hasPrev = prevFilter === "all" || categories.some(function (cat) {
                return cat.toLowerCase() === String(prevFilter || "").toLowerCase();
            });
            const currentAchFilter = hasPrev ? prevFilter : "all";

            achFilters.innerHTML =
                '<button type="button" class="filter-btn' + (currentAchFilter === "all" ? " active" : "") + '" data-filter="all">All</button>' +
                categories.map(function (cat) {
                    const isActive = currentAchFilter.toLowerCase() === cat.toLowerCase();
                    return '<button type="button" class="filter-btn' + (isActive ? " active" : "") + '" data-filter="' + escapeHTML(cat) + '">' + escapeHTML(cat) + '</button>';
                }).join("");
        }

        if (achGrid && Array.isArray(cfg.achievers)) {
            const activeAchievers = cfg.achievers.filter(function (a) { return a.active !== false; });
            achGrid.innerHTML = activeAchievers.map(function (a) {
                return '<div class="achiever-card" data-category="' + escapeHTML(a.category || "") + '">' +
                    '<div class="achiever-image">' +
                    '<img src="' + escapeHTML(normalizeMediaUrl(a.image, "image")) + '" alt="' + escapeHTML(a.name) + '">' +
                    (a.badge ? '<span class="achiever-badge">' + escapeHTML(a.badge) + '</span>' : '') +
                    '</div>' +
                    '<div class="achiever-info">' +
                    '<h3>' + escapeHTML(a.name) + '</h3>' +
                    '<p>' + escapeHTML(a.achievement) + '</p>' +
                    (a.category ? '<span class="achiever-category">' + escapeHTML(a.category) + '</span>' : '') +
                    '</div></div>';
            }).join("");

            const applyAchFilter = function (selectedFilter) {
                let visibleCount = 0;
                achGrid.querySelectorAll(".achiever-card").forEach(function (card) {
                    const cat = card.getAttribute("data-category") || "";
                    const show = matchesAchieverCategory(cat, selectedFilter);
                    card.style.display = show ? "" : "none";
                    if (show) visibleCount++;
                });
                let emptyMsg = document.getElementById("achieverFilterEmpty");
                if (visibleCount === 0) {
                    if (!emptyMsg) {
                        emptyMsg = document.createElement("p");
                        emptyMsg.id = "achieverFilterEmpty";
                        emptyMsg.style.cssText = "grid-column:1/-1;text-align:center;color:#64748b;padding:24px 12px;font-weight:500;";
                        achGrid.appendChild(emptyMsg);
                    }
                    emptyMsg.textContent = "No achievers added under this category yet.";
                    emptyMsg.style.display = "block";
                } else if (emptyMsg) {
                    emptyMsg.style.display = "none";
                }
            };

            if (achFilters) {
                const activeBtn = achFilters.querySelector(".filter-btn.active");
                applyAchFilter(activeBtn ? activeBtn.getAttribute("data-filter") : "all");
                achFilters.querySelectorAll(".filter-btn").forEach(function (btn) {
                    btn.onclick = function () {
                        achFilters.querySelectorAll(".filter-btn").forEach(function (b) { b.classList.remove("active"); });
                        btn.classList.add("active");
                        applyAchFilter(btn.getAttribute("data-filter"));
                    };
                });
            }

            // Bind lightbox clicks cleanly
            achGrid.querySelectorAll(".achiever-image img").forEach(function (img) {
                img.style.cursor = "pointer";
                img.addEventListener("click", function () {
                    const lb = document.getElementById("achieverLightbox");
                    const lbImg = document.getElementById("lightboxImage");
                    const lbCap = document.getElementById("lightboxCaption");
                    if (lb && lbImg) {
                        lbImg.src = img.src;
                        if (lbCap) lbCap.textContent = img.alt;
                        lb.classList.add("active");
                    }
                });
            });
        }

        // Gallery Section
        const galLabel = document.querySelector(".gallery-heading .section-label");
        if (galLabel) galLabel.textContent = cfg.galleryHeading.label;
        const galH2 = document.querySelector(".gallery-heading h2");
        if (galH2) galH2.innerHTML = escapeHTML(cfg.galleryHeading.headingPrefix) + " <span>" + escapeHTML(cfg.galleryHeading.headingHighlight) + "</span>";
        const galP = document.querySelector(".gallery-heading p");
        if (galP) galP.textContent = cfg.galleryHeading.description;

        const mediaGallery = document.querySelector(".media-gallery");
        if (mediaGallery && Array.isArray(cfg.gallery)) {
            const activeMedia = cfg.gallery.filter(function (g) { return g.active !== false; });
            mediaGallery.innerHTML = activeMedia.map(function (g) {
                if (g.type === "video") {
                    return '<div class="media-item video-item" data-type="video">' +
                        '<video controls preload="metadata"><source src="' + escapeHTML(normalizeMediaUrl(g.src, "video")) + '" type="video/mp4"></video>' +
                        '<span class="video-label"><i class="fa-solid fa-video"></i> ' + escapeHTML(g.caption || "Video") + '</span>' +
                        '</div>';
                }
                return '<div class="media-item photo-item" data-type="photo">' +
                    '<img src="' + escapeHTML(normalizeMediaUrl(g.src, "image")) + '" alt="' + escapeHTML(g.caption || "Academy Photo") + '">' +
                    '<div class="media-overlay"><i class="fa-solid fa-expand"></i></div>' +
                    '</div>';
            }).join("");

            // Re-bind active gallery tab filter and photo lightbox
            const activeTab = document.querySelector(".gallery-tab.active");
            const currentFilter = activeTab ? activeTab.getAttribute("data-filter") : "all";
            mediaGallery.querySelectorAll(".media-item").forEach(function (item) {
                const t = item.getAttribute("data-type");
                item.style.display = (currentFilter === "all" || currentFilter === t) ? "" : "none";
            });

            document.querySelectorAll(".gallery-tab").forEach(function (tab) {
                tab.onclick = function () {
                    document.querySelectorAll(".gallery-tab").forEach(function (b) { b.classList.remove("active"); });
                    tab.classList.add("active");
                    const f = tab.getAttribute("data-filter");
                    mediaGallery.querySelectorAll(".media-item").forEach(function (item) {
                        const t = item.getAttribute("data-type");
                        item.style.display = (f === "all" || f === t) ? "" : "none";
                    });
                };
            });

            mediaGallery.querySelectorAll(".photo-item").forEach(function (photoEl) {
                photoEl.addEventListener("click", function () {
                    const img = photoEl.querySelector("img");
                    const lb = document.getElementById("achieverLightbox");
                    const lbImg = document.getElementById("lightboxImage");
                    const lbCap = document.getElementById("lightboxCaption");
                    if (lb && lbImg && img) {
                        lbImg.src = img.src;
                        if (lbCap) lbCap.textContent = img.alt;
                        lb.classList.add("active");
                    }
                });
            });
        }

        // Contact Section
        const contactLabel = document.querySelector(".contact-label");
        if (contactLabel) contactLabel.textContent = cfg.contact.label;
        const contactH2 = document.querySelector(".contact-heading h2");
        if (contactH2) contactH2.innerHTML = escapeHTML(cfg.contact.headingPrefix) + " <span>" + escapeHTML(cfg.contact.headingHighlight) + "</span>";
        const contactP = document.querySelector(".contact-heading p");
        if (contactP) contactP.textContent = cfg.contact.description;

        const cBrandImg = document.querySelector(".contact-brand-icon img");
        if (cBrandImg) cBrandImg.src = cfg.brand.logo;
        const cBrandH3 = document.querySelector(".contact-brand h3");
        if (cBrandH3) cBrandH3.textContent = cfg.contact.brandTitle;
        const cBrandP = document.querySelector(".contact-brand p");
        if (cBrandP) cBrandP.textContent = cfg.contact.brandSubtitle;

        const cDetails = document.querySelectorAll(".contact-detail");
        if (cDetails[0]) {
            const h4 = cDetails[0].querySelector("h4");
            const a = cDetails[0].querySelector("a");
            if (h4) h4.textContent = cfg.contact.displayPhone;
            if (a) a.href = "tel:" + cfg.contact.telLink;
        }
        if (cDetails[1]) {
            const h4 = cDetails[1].querySelector("h4");
            const a = cDetails[1].querySelector("a");
            if (h4) h4.innerHTML = cfg.contact.addressHtml;
            if (a) a.href = cfg.contact.directionsUrl;
        }
        const cWa = document.querySelector(".contact-whatsapp");
        if (cWa) {
            cWa.href = "https://wa.me/" + cfg.contact.whatsappNumber;
            cWa.innerHTML = '<i class="fa-brands fa-whatsapp"></i> ' + escapeHTML(cfg.contact.whatsappBtnText);
        }
        const cMap = document.querySelector(".contact-map iframe");
        if (cMap && cMap.getAttribute("src") !== cfg.contact.mapEmbedUrl) {
            cMap.setAttribute("src", cfg.contact.mapEmbedUrl);
        }

        // App Download Section
        const appLabel = document.querySelector(".app-download-label");
        if (appLabel) appLabel.innerHTML = '<i class="fa-solid fa-mobile-screen-button"></i> ' + escapeHTML(cfg.appDownload.label);
        const appH2 = document.querySelector(".app-download-content h2");
        if (appH2) appH2.innerHTML = escapeHTML(cfg.appDownload.headingPrefix) + " <span>" + escapeHTML(cfg.appDownload.headingHighlight) + "</span>";
        const appP = document.querySelector(".app-download-content > p");
        if (appP) appP.textContent = cfg.appDownload.description;
        const appFeatSpans = document.querySelectorAll(".app-features > div span");
        if (Array.isArray(cfg.appDownload.features)) {
            appFeatSpans.forEach(function (sp, idx) {
                if (cfg.appDownload.features[idx]) sp.textContent = cfg.appDownload.features[idx];
            });
        }
        const androidBtn = document.querySelector(".android-button");
        if (androidBtn) {
            androidBtn.href = normalizeMediaUrl(cfg.brand.apkFile, "download");
            const sm = androidBtn.querySelector("small");
            const st = androidBtn.querySelector("strong");
            if (sm) sm.textContent = cfg.appDownload.androidBtnSmall;
            if (st) st.textContent = cfg.appDownload.androidBtnStrong;
        }
        const playBtn = document.querySelector(".coming-soon-button");
        if (playBtn) {
            const sm = playBtn.querySelector("small");
            const st = playBtn.querySelector("strong");
            if (sm) sm.textContent = cfg.appDownload.playStoreBtnSmall;
            if (st) st.textContent = cfg.appDownload.playStoreBtnStrong;
        }
        const appNote = document.querySelector(".app-download-note");
        if (appNote) appNote.innerHTML = '<i class="fa-solid fa-shield-halved"></i> ' + escapeHTML(cfg.appDownload.note);
        const appLogoImg = document.querySelector(".app-logo-card img");
        if (appLogoImg) appLogoImg.src = normalizeMediaUrl(cfg.brand.logo, "image");
        const appLogoH3 = document.querySelector(".app-logo-card h3");
        if (appLogoH3) appLogoH3.textContent = cfg.brand.name;
        const appLogoSpan = document.querySelector(".app-logo-card span");
        if (appLogoSpan) appLogoSpan.textContent = cfg.brand.subtitle;
        const appByline = document.querySelector(".app-byline");
        if (appByline) appByline.textContent = cfg.appDownload.cardByline;

        // Footer
        const fBrandImg = document.querySelector(".footer-brand img");
        if (fBrandImg) fBrandImg.src = normalizeMediaUrl(cfg.brand.logo, "image");
        const fBrandH2 = document.querySelector(".footer-brand h2");
        if (fBrandH2) fBrandH2.textContent = cfg.brand.name;
        const fBrandSpan = document.querySelector(".footer-brand span");
        if (fBrandSpan) fBrandSpan.textContent = cfg.brand.subtitle;
        const fByline = document.querySelector(".footer-about h3");
        if (fByline) fByline.textContent = cfg.brand.byline;
        const fDesc = document.querySelector(".footer-about p");
        if (fDesc) fDesc.textContent = cfg.footer.aboutDescription;

        const socialAnchors = document.querySelectorAll(".footer-social a");
        if (socialAnchors[0]) socialAnchors[0].href = cfg.social.instagram;
        if (socialAnchors[1]) socialAnchors[1].href = cfg.social.facebook;
        if (socialAnchors[2]) socialAnchors[2].href = cfg.social.youtube;
        if (socialAnchors[3]) socialAnchors[3].href = "https://wa.me/" + cfg.contact.whatsappNumber;

        const footerCols = document.querySelectorAll(".footer-column");
        if (footerCols[2]) {
            const ul = footerCols[2].querySelector("ul");
            if (ul && Array.isArray(cfg.courses)) {
                ul.innerHTML = cfg.courses.filter(function (c) { return c.active !== false; }).slice(0, 6).map(function (c) {
                    return '<li><a href="#Courses">' + escapeHTML(c.formOption || c.title) + '</a></li>';
                }).join("");
            }
        }
        const fContactPs = document.querySelectorAll(".footer-contact p");
        if (fContactPs[0]) {
            const a = fContactPs[0].querySelector("a");
            if (a) { a.href = "tel:" + cfg.contact.telLink; a.textContent = cfg.contact.displayPhone; }
        }
        if (fContactPs[1]) {
            fContactPs[1].innerHTML = '<i class="fa-solid fa-location-dot"></i> ' + escapeHTML(cfg.contact.addressPlain);
        }
        const fDir = document.querySelector(".footer-direction");
        if (fDir) fDir.href = cfg.contact.directionsUrl;

        const fBottomPs = document.querySelectorAll(".footer-bottom p");
        if (fBottomPs[0]) fBottomPs[0].innerHTML = escapeHTML(cfg.footer.copyright);
        if (fBottomPs[1]) {
            fBottomPs[1].innerHTML = escapeHTML(cfg.footer.tagline) +
                ' · <a href="admin.html" style="opacity:0.85;text-decoration:underline;text-underline-offset:3px;">Admin Panel</a>';
        }
    }

    /* =========================================
       APPLY CONFIGURATION TO ENQUIRY FORM
       ========================================= */
    function applyToEnquiryForm() {
        const cfg = getConfig();
        const brandImg = document.querySelector(".form-brand img");
        if (brandImg) brandImg.src = normalizeMediaUrl(cfg.brand.logo, "image");
        const brandH2 = document.querySelector(".form-brand h2");
        if (brandH2) brandH2.textContent = cfg.brand.name;
        const brandSpan = document.querySelector(".form-brand span");
        if (brandSpan) brandSpan.textContent = cfg.brand.subtitle;

        const courseSelect = document.getElementById("courseName");
        if (courseSelect && Array.isArray(cfg.courses)) {
            const currentVal = courseSelect.value;
            const activeCourses = cfg.courses.filter(function (c) { return c.active !== false; });
            courseSelect.innerHTML = '<option value="">Select your course</option>' +
                activeCourses.map(function (c) {
                    const label = c.formOption || c.title;
                    return '<option value="' + escapeHTML(label) + '">' + escapeHTML(label) + '</option>';
                }).join("") +
                '<option value="Other">Other</option>';

            const params = new URLSearchParams(window.location.search);
            const selectedCourse = params.get("course");
            if (selectedCourse) {
                const matched = Array.from(courseSelect.options).find(function (opt) {
                    return opt.value.toLowerCase() === selectedCourse.toLowerCase();
                });
                if (matched) courseSelect.value = matched.value;
            } else if (currentVal) {
                courseSelect.value = currentVal;
            }
        }
    }

    global.CrystalCMS = {
        DEFAULT_SITE_CONFIG: DEFAULT_SITE_CONFIG,
        STORAGE_KEY: STORAGE_KEY,
        ENQUIRIES_KEY: ENQUIRIES_KEY,
        getConfig: getConfig,
        saveConfig: saveConfig,
        resetConfig: resetConfig,
        getEnquiries: getEnquiries,
        saveEnquiries: saveEnquiries,
        addEnquiry: addEnquiry,
        updateEnquiryStatus: updateEnquiryStatus,
        deleteEnquiry: deleteEnquiry,
        getAuthConfig: getAuthConfig,
        setAuthConfig: setAuthConfig,
        applyToPublicSite: applyToPublicSite,
        applyToEnquiryForm: applyToEnquiryForm,
        bindLiveSync: bindLiveSync,
        applyCloudConfigIfNewer: applyCloudConfigIfNewer,
        cloudPullConfig: cloudPullConfig,
        cloudPushConfig: cloudPushConfig,
        cloudUploadFile: cloudUploadFile,
        escapeHTML: escapeHTML,
        normalizeMediaUrl: normalizeMediaUrl,
        matchesAchieverCategory: matchesAchieverCategory,
        deepClone: deepClone
    };
})(window);
