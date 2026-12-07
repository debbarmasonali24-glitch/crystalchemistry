/* =====================================================================
   CRYSTAL CHEMISTRY CLASSES — EXECUTIVE ADMIN CONTROLLER
   ===================================================================== */

(function () {
    "use strict";

    const SESSION_KEY = "ccc_admin_unlocked_v1";
    const PALETTE_KEY = "ccc_office_palette_v1";

    const VIEW_META = {
        "overview": {
            title: "Executive Overview",
            subtitle: "Real-time site status, quick switches, and institute metrics"
        },
        "enquiries": {
            title: "Enquiries & CRM",
            subtitle: "Track, filter, reply via WhatsApp, and export student admission leads"
        },
        "header-notice": {
            title: "Notice Banner & Header",
            subtitle: "Control top announcement bar, brand identity, phone numbers, and APK"
        },
        "hero-about": {
            title: "Hero & About Studio",
            subtitle: "Edit hero headline, teacher portrait, and institute highlights"
        },
        "courses": {
            title: "Courses Manager",
            subtitle: "Add, edit, reorder, and toggle courses across site and enquiry form"
        },
        "achievers": {
            title: "Achievers Hall",
            subtitle: "Showcase top student scores, badges, and photographs"
        },
        "gallery": {
            title: "Media Gallery",
            subtitle: "Manage classroom photos and academy video clips"
        },
        "contact-app": {
            title: "Contact, App & Social",
            subtitle: "Configure address, Google Maps, WhatsApp routing, social links, and footer"
        },
        "sections-theme": {
            title: "Sections & Theme",
            subtitle: "Toggle page sections, maintenance mode, and public accent palette"
        },
        "cloud-backup": {
            title: "Cloud Sync & Backup",
            subtitle: "Sync with Firebase Firestore, export JSON backups, and manage security"
        }
    };

    let draftConfig = window.CrystalCMS.getConfig();
    let isDirty = false;
    let pendingConfirmAction = null;

    const $ = (id) => document.getElementById(id);

    function closeConfirmDialog() {
        pendingConfirmAction = null;
        const modal = $("confirmActionModal");
        if (modal) modal.classList.remove("open");
    }

    function openConfirmDialog(options) {
        const opts = options || {};
        const modal = $("confirmActionModal");
        if (!modal) {
            if (typeof opts.onConfirm === "function") opts.onConfirm();
            return;
        }
        $("confirmModalTitle").textContent = opts.title || "Confirm Action";
        $("confirmModalMessage").textContent = opts.message || "Are you sure you want to proceed?";
        const confirmBtn = $("confirmModalConfirmBtn");
        if (confirmBtn) {
            confirmBtn.innerHTML = '<i class="fa-solid ' + (opts.icon || "fa-trash") + '"></i> ' + window.CrystalCMS.escapeHTML(opts.confirmLabel || "Delete");
        }
        pendingConfirmAction = typeof opts.onConfirm === "function" ? opts.onConfirm : null;
        modal.classList.add("open");
    }

    function showToast(message, type) {
        const stack = $("toastStack");
        if (!stack) return;
        const icon = type === "error"
            ? "fa-circle-exclamation"
            : type === "info"
                ? "fa-circle-info"
                : "fa-circle-check";
        const toast = document.createElement("div");
        toast.className = "toast " + (type || "success");
        toast.innerHTML = '<i class="fa-solid ' + icon + '"></i><span>' + window.CrystalCMS.escapeHTML(message) + '</span>';
        stack.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = "0";
            toast.style.transform = "translateY(8px)";
            toast.style.transition = "0.2s";
            setTimeout(() => toast.remove(), 220);
        }, 3200);
    }

    function markDirty(dirty) {
        isDirty = dirty !== false;
        const pill = $("syncStatusPill");
        const text = $("syncStatusText");
        if (!pill || !text) return;
        if (isDirty) {
            pill.classList.add("unsaved");
            text.textContent = "Unsaved Changes";
        } else {
            pill.classList.remove("unsaved");
            text.textContent = "All Changes Live";
        }
    }

    /* =========================================================
       IMAGE COMPRESSION HELPER FOR LOCALSTORAGE SAFETY
       ========================================================= */
    function readAndCompressImage(file, maxWidth) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = function (ev) {
                const img = new Image();
                img.onload = function () {
                    const scale = Math.min(1, (maxWidth || 1000) / img.width);
                    const w = Math.round(img.width * scale);
                    const h = Math.round(img.height * scale);
                    const canvas = document.createElement("canvas");
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(img, 0, 0, w, h);
                    const mime = file.type === "image/png" ? "image/png" : "image/jpeg";
                    resolve(canvas.toDataURL(mime, 0.84));
                };
                img.onerror = () => resolve(ev.target.result);
                img.src = ev.target.result;
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    function getDriveOptions() {
        const g = (draftConfig && draftConfig.googleDrive) || {};
        return {
            clientId: g.clientId || "",
            folderId: g.folderId || "",
            folderName: g.folderName || "Crystal Chemistry Classes Storage",
            makePublic: g.makePublic !== false,
            autoUploadMedia: !!g.autoUploadMedia
        };
    }

    function setDriveProgress(visible, label, pct) {
        const wrap = $("gdriveProgressWrap");
        if (!wrap) return;
        wrap.style.display = visible ? "block" : "none";
        if (visible) {
            $("gdriveProgressLabel").textContent = label || "Uploading to Google Drive...";
            const pctVal = Math.max(0, Math.min(100, Number(pct || 0)));
            $("gdriveProgressPct").textContent = pctVal + "%";
            $("gdriveProgressBar").style.width = pctVal + "%";
        }
    }

    async function uploadFileUsingDrive(file, kindLabel) {
        if (!window.CrystalDriveStorage || !window.CrystalDriveStorage.isConnected()) {
            throw new Error("Connect Google Drive first under Cloud Sync & Backup.");
        }
        const opts = getDriveOptions();
        setDriveProgress(true, "Uploading " + file.name + " to Google Drive...", 10);
        try {
            const result = await window.CrystalDriveStorage.uploadFile(file, {
                folderId: opts.folderId,
                folderName: opts.folderName,
                makePublic: opts.makePublic,
                onProgress: function (pct) {
                    setDriveProgress(true, "Uploading " + file.name + "...", pct);
                }
            });
            setDriveProgress(false);
            showToast((kindLabel || "File") + " uploaded to Google Drive!");
            return result;
        } catch (err) {
            setDriveProgress(false);
            throw err;
        }
    }

    function bindImageUploaders() {
        document.querySelectorAll("input[type='file'][data-upload-target]").forEach((fileInput) => {
            fileInput.addEventListener("change", async function () {
                const file = this.files && this.files[0];
                if (!file) return;
                try {
                    const targetInput = $(this.dataset.uploadTarget);
                    const previewImg = this.dataset.previewTarget ? $(this.dataset.previewTarget) : null;
                    const driveOpts = getDriveOptions();
                    let finalSrc = "";
                    let toastMsg = "Image loaded and optimized";

                    if (driveOpts.autoUploadMedia && window.CrystalDriveStorage && window.CrystalDriveStorage.isConnected()) {
                        const uploaded = await uploadFileUsingDrive(file, "Image");
                        finalSrc = uploaded.directImageUrl;
                        toastMsg = "Image uploaded to Google Drive!";
                    } else {
                        const compressedDataUrl = await readAndCompressImage(file, 1080);
                        finalSrc = compressedDataUrl;
                        if (window.CrystalCMS && typeof window.CrystalCMS.cloudUploadFile === "function") {
                            try {
                                showToast("Uploading image to Firebase Storage...", "info");
                                const res = await fetch(compressedDataUrl);
                                const blob = await res.blob();
                                const uploadFileObj = new File([blob], file.name || "image.jpg", { type: blob.type || file.type || "image/jpeg" });
                                const uploaded = await window.CrystalCMS.cloudUploadFile(uploadFileObj, "site-media");
                                finalSrc = uploaded.url;
                                toastMsg = "Image uploaded to Firebase Cloud Storage!";
                            } catch (fbErr) {
                                toastMsg = "Loaded locally (Firebase Storage upload failed: " + (fbErr.message || "check Storage rules") + ")";
                            }
                        }
                    }

                    if (targetInput) {
                        targetInput.value = finalSrc;
                        targetInput.dispatchEvent(new Event("input", { bubbles: true }));
                    }
                    if (previewImg) {
                        previewImg.src = window.CrystalCMS.normalizeMediaUrl(finalSrc, "image");
                    }
                    showToast(toastMsg, "info");
                } catch (err) {
                    showToast(err.message || "Could not upload image file", "error");
                }
                this.value = "";
            });
        });

        const mediaDriveInput = $("mediaDriveUploadInput");
        if (mediaDriveInput) {
            mediaDriveInput.addEventListener("change", async function () {
                const file = this.files && this.files[0];
                if (!file) return;
                try {
                    const isVideo = file.type.startsWith("video/");
                    const uploaded = await uploadFileUsingDrive(file, isVideo ? "Video" : "Photo");
                    $("mediaType").value = isVideo ? "video" : "photo";
                    $("mediaSrc").value = isVideo ? uploaded.directVideoUrl : uploaded.directImageUrl;
                    if (!$("mediaCaption").value.trim()) {
                        $("mediaCaption").value = file.name.replace(/\.[^.]+$/, "");
                    }
                } catch (err) {
                    showToast(err.message || "Google Drive upload failed", "error");
                }
                this.value = "";
            });
        }

        const apkDriveInput = $("apkDriveUploadInput");
        if (apkDriveInput) {
            apkDriveInput.addEventListener("change", async function () {
                const file = this.files && this.files[0];
                if (!file) return;
                try {
                    const uploaded = await uploadFileUsingDrive(file, "Android APK");
                    $("brandApkFile").value = uploaded.directDownloadUrl;
                    markDirty(true);
                } catch (err) {
                    showToast(err.message || "APK upload to Google Drive failed", "error");
                }
                this.value = "";
            });
        }

        const mediaFirebaseInput = $("mediaFirebaseUploadInput");
        if (mediaFirebaseInput) {
            mediaFirebaseInput.addEventListener("change", async function () {
                const file = this.files && this.files[0];
                if (!file) return;
                try {
                    showToast("Uploading " + file.name + " to Firebase Storage...", "info");
                    const isVideo = file.type.startsWith("video/");
                    const uploaded = await window.CrystalCMS.cloudUploadFile(file, isVideo ? "videos" : "gallery");
                    $("mediaType").value = isVideo ? "video" : "photo";
                    $("mediaSrc").value = uploaded.url;
                    if (!$("mediaCaption").value.trim()) {
                        $("mediaCaption").value = file.name.replace(/\.[^.]+$/, "");
                    }
                    showToast((isVideo ? "Video" : "Photo") + " uploaded to Firebase Storage!");
                } catch (err) {
                    showToast("Firebase upload failed: " + (err.message || err), "error");
                }
                this.value = "";
            });
        }

        const apkFirebaseInput = $("apkFirebaseUploadInput");
        if (apkFirebaseInput) {
            apkFirebaseInput.addEventListener("change", async function () {
                const file = this.files && this.files[0];
                if (!file) return;
                try {
                    showToast("Uploading APK to Firebase Storage...", "info");
                    const uploaded = await window.CrystalCMS.cloudUploadFile(file, "apk");
                    $("brandApkFile").value = uploaded.url;
                    markDirty(true);
                    showToast("Android APK uploaded to Firebase Storage!");
                } catch (err) {
                    showToast("Firebase APK upload failed: " + (err.message || err), "error");
                }
                this.value = "";
            });
        }
    }

    /* =========================================================
       OFFICE PALETTE SWITCHER (WHITE BACKGROUND ACCENTS)
       ========================================================= */
    function applyOfficePalette(palette) {
        const p = palette || localStorage.getItem(PALETTE_KEY) || "emerald";
        document.documentElement.setAttribute("data-office-theme", p);
        localStorage.setItem(PALETTE_KEY, p);
        document.querySelectorAll(".theme-dot").forEach((dot) => {
            dot.classList.toggle("active", dot.dataset.officePalette === p);
        });
    }

    /* =========================================================
       AUTH GATE & LOCK SCREEN
       ========================================================= */
    function unlockShell() {
        $("authGate").classList.add("hidden");
        $("officeShell").style.display = "flex";
        sessionStorage.setItem(SESSION_KEY, "1");
        refreshAllUI();
        if (window.CrystalCMS && typeof window.CrystalCMS.cloudPullConfig === "function") {
            window.CrystalCMS.cloudPullConfig().then((cloudCfg) => {
                if (cloudCfg && window.CrystalCMS.applyCloudConfigIfNewer(cloudCfg)) {
                    draftConfig = window.CrystalCMS.getConfig();
                    refreshAllUI();
                    showToast("Loaded latest live settings from Firebase Cloud", "info");
                }
            }).catch(() => {});
        }
    }

    function lockShell() {
        sessionStorage.removeItem(SESSION_KEY);
        $("officeShell").style.display = "none";
        $("authGate").classList.remove("hidden");
        $("adminPasscodeInput").value = "";
    }

    function initAuth() {
        document.querySelectorAll(".auth-tab").forEach((tab) => {
            tab.addEventListener("click", () => {
                document.querySelectorAll(".auth-tab").forEach((t) => t.classList.remove("active"));
                tab.classList.add("active");
                const mode = tab.dataset.authTab;
                $("passcodeLoginForm").style.display = mode === "passcode" ? "block" : "none";
                $("firebaseLoginForm").style.display = mode === "firebase" ? "block" : "none";
                $("authError").style.display = "none";
            });
        });

        $("passcodeLoginForm").addEventListener("submit", (e) => {
            e.preventDefault();
            const entered = $("adminPasscodeInput").value.trim();
            const authCfg = window.CrystalCMS.getAuthConfig();
            if (entered === authCfg.passcode) {
                $("authError").style.display = "none";
                unlockShell();
                showToast("Welcome back, " + (authCfg.adminName || "Admin"));
            } else {
                $("authError").textContent = "Incorrect executive passcode. Please try again.";
                $("authError").style.display = "block";
            }
        });

        $("firebaseLoginForm").addEventListener("submit", async (e) => {
            e.preventDefault();
            if (!window.CrystalCloudSync) {
                $("authError").textContent = "Firebase Cloud Bridge requires running over http(s):// (use Office Passcode on local file://).";
                $("authError").style.display = "block";
                return;
            }
            try {
                await window.CrystalCloudSync.signInFirebaseAdmin($("fbEmail").value.trim(), $("fbPassword").value);
                $("authError").style.display = "none";
                unlockShell();
                showToast("Signed in via Firebase Auth");
            } catch (err) {
                $("authError").textContent = err.message || "Firebase authentication failed.";
                $("authError").style.display = "block";
            }
        });

        $("lockAdminBtn").addEventListener("click", lockShell);

        if (sessionStorage.getItem(SESSION_KEY) === "1") {
            unlockShell();
        }
    }

    /* =========================================================
       NAVIGATION
       ========================================================= */
    function switchView(viewId) {
        document.querySelectorAll(".nav-item").forEach((btn) => {
            btn.classList.toggle("active", btn.dataset.view === viewId);
        });
        document.querySelectorAll(".panel-view").forEach((panel) => {
            panel.classList.toggle("active", panel.id === "view-" + viewId);
        });
        const meta = VIEW_META[viewId] || VIEW_META.overview;
        $("viewTitle").textContent = meta.title;
        $("viewSubtitle").textContent = meta.subtitle;
        $("officeSidebar").classList.remove("open");
        if ($("sidebarBackdrop")) $("sidebarBackdrop").classList.remove("open");
    }

    function initNavigation() {
        $("sidebarNav").addEventListener("click", (e) => {
            const btn = e.target.closest(".nav-item");
            if (btn && btn.dataset.view) {
                switchView(btn.dataset.view);
            }
        });

        document.querySelectorAll("[data-jump]").forEach((el) => {
            el.addEventListener("click", () => switchView(el.dataset.jump));
        });

        $("mobileMenuBtn").addEventListener("click", () => {
            const open = $("officeSidebar").classList.toggle("open");
            if ($("sidebarBackdrop")) $("sidebarBackdrop").classList.toggle("open", open);
        });

        if ($("sidebarBackdrop")) {
            $("sidebarBackdrop").addEventListener("click", () => {
                $("officeSidebar").classList.remove("open");
                $("sidebarBackdrop").classList.remove("open");
            });
        }

        if ($("mobileSidebarCloseBtn")) {
            $("mobileSidebarCloseBtn").addEventListener("click", () => {
                $("officeSidebar").classList.remove("open");
                if ($("sidebarBackdrop")) $("sidebarBackdrop").classList.remove("open");
            });
        }

        document.querySelectorAll("[data-close-modal]").forEach((btn) => {
            btn.addEventListener("click", () => {
                $(btn.dataset.closeModal).classList.remove("open");
            });
        });

        document.querySelectorAll(".modal-backdrop").forEach((bd) => {
            bd.addEventListener("click", (e) => {
                if (e.target === bd) bd.classList.remove("open");
            });
        });
    }

    /* =========================================================
       POPULATE FORM INPUTS FROM DRAFT CONFIG
       ========================================================= */
    function populateFormFields() {
        const c = draftConfig;
        const authCfg = window.CrystalCMS.getAuthConfig();

        // Sidebar Profile
        $("sidebarBrandLogo").src = window.CrystalCMS.normalizeMediaUrl(c.brand.logo, "image");
        $("sidebarBrandTitle").textContent = c.brand.name;
        $("sidebarAdminName").textContent = authCfg.adminName || "Tutan Sir";
        $("sidebarAdminRole").textContent = authCfg.role || "Director & Principal";
        const initials = (authCfg.adminName || "TD").split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase();
        $("sidebarAvatar").textContent = initials || "AD";

        // Quick Toggles
        $("quickNoticeToggle").checked = !!c.notice.enabled;
        $("quickMaintToggle").checked = !!c.meta.maintenanceMode;
        $("quickLoaderToggle").checked = c.meta.showLoadingScreen !== false;

        // Notice & Header
        $("noticeEnabled").checked = !!c.notice.enabled;
        $("noticeBadge").value = c.notice.badge || "";
        $("noticeStyle").value = c.notice.style || "emerald";
        $("noticeText").value = c.notice.text || "";
        $("noticeCtaText").value = c.notice.ctaText || "";
        $("noticeCtaLink").value = c.notice.ctaLink || "";

        $("brandLogo").value = c.brand.logo || "";
        $("brandLogoPreview").src = window.CrystalCMS.normalizeMediaUrl(c.brand.logo || "LOGO.png", "image");
        $("brandName").value = c.brand.name || "";
        $("brandSubtitle").value = c.brand.subtitle || "";
        $("brandByline").value = c.brand.byline || "";
        $("brandApkFile").value = c.brand.apkFile || "";
        $("brandPhone1").value = c.brand.phone1 || "";
        $("brandPhone1Raw").value = c.brand.phone1Raw || "";
        $("brandPhone2").value = c.brand.phone2 || "";
        $("brandPhone2Raw").value = c.brand.phone2Raw || "";

        // Hero & About
        $("heroLabel").value = c.hero.label || "";
        $("heroFloatingTag").value = c.hero.floatingPlatformTag || "";
        $("heroHeadingPrefix").value = c.hero.headingPrefix || "";
        $("heroHeadingHighlight").value = c.hero.headingHighlight || "";
        $("heroDescription").value = c.hero.description || "";
        $("heroPriText").value = c.hero.primaryBtnText || "";
        $("heroPriLink").value = c.hero.primaryBtnLink || "";
        $("heroSecText").value = c.hero.secondaryBtnText || "";
        $("heroSecLink").value = c.hero.secondaryBtnLink || "";
        $("heroTeacherName").value = c.hero.floatingTeacherName || "";
        $("heroCaptionTitle").value = c.hero.captionTitle || "";
        $("heroImage").value = c.hero.image || "";
        $("heroImagePreview").src = window.CrystalCMS.normalizeMediaUrl(c.hero.image || "IMG_1030.PNG", "image");

        $("aboutLabel").value = c.about.label || "";
        $("aboutCtaText").value = c.about.ctaText || "";
        $("aboutHeadingPrefix").value = c.about.headingPrefix || "";
        $("aboutHeadingHighlight").value = c.about.headingHighlight || "";
        $("aboutP1").value = c.about.paragraph1 || "";
        $("aboutP2").value = c.about.paragraph2 || "";
        $("aboutImage").value = c.about.image || "";
        $("aboutImagePreview").src = window.CrystalCMS.normalizeMediaUrl(c.about.image || "IMG_1030.PNG", "image");

        const hlWrap = $("aboutHighlightsContainer");
        hlWrap.innerHTML = (c.about.highlights || []).map((h, i) => `
            <div style="border:1px solid var(--border-light);border-radius:12px;padding:14px;background:var(--bg-canvas);">
                <div class="field" style="margin-bottom:10px;">
                    <label>Highlight #${i + 1} Title</label>
                    <input type="text" class="input hl-title" data-hl-index="${i}" value="${window.CrystalCMS.escapeHTML(h.title)}">
                </div>
                <div class="field" style="margin-bottom:0;">
                    <label>Highlight #${i + 1} Subtitle</label>
                    <input type="text" class="input hl-desc" data-hl-index="${i}" value="${window.CrystalCMS.escapeHTML(h.description)}">
                </div>
            </div>
        `).join("");

        // Headings
        $("coursesLabel").value = c.coursesHeading.label || "";
        $("coursesHeadingPrefix").value = c.coursesHeading.headingPrefix || "";
        $("coursesHeadingHighlight").value = c.coursesHeading.headingHighlight || "";
        $("coursesDescription").value = c.coursesHeading.description || "";

        $("achLabel").value = c.achieversHeading.label || "";
        $("achHeadingPrefix").value = c.achieversHeading.headingPrefix || "";
        $("achHeadingHighlight").value = c.achieversHeading.headingHighlight || "";
        $("achDescription").value = c.achieversHeading.description || "";

        $("galLabel").value = c.galleryHeading.label || "";
        $("galHeadingPrefix").value = c.galleryHeading.headingPrefix || "";
        $("galHeadingHighlight").value = c.galleryHeading.headingHighlight || "";
        $("galDescription").value = c.galleryHeading.description || "";

        // Contact, Social, App
        $("contactLabel").value = c.contact.label || "";
        $("contactWhatsappNumber").value = c.contact.whatsappNumber || "";
        $("contactDisplayPhone").value = c.contact.displayPhone || "";
        $("contactTelLink").value = c.contact.telLink || "";
        $("contactWaBtnText").value = c.contact.whatsappBtnText || "";
        $("contactAddressPlain").value = c.contact.addressPlain || "";
        $("contactAddressHtml").value = c.contact.addressHtml || "";
        $("contactDirectionsUrl").value = c.contact.directionsUrl || "";
        $("contactMapEmbedUrl").value = c.contact.mapEmbedUrl || "";

        $("socialInstagram").value = c.social.instagram || "";
        $("socialFacebook").value = c.social.facebook || "";
        $("socialYoutube").value = c.social.youtube || "";
        $("footerAboutDesc").value = c.footer.aboutDescription || "";
        $("footerCopyright").value = c.footer.copyright || "";
        $("footerTagline").value = c.footer.tagline || "";

        $("appHeadingPrefix").value = c.appDownload.headingPrefix || "";
        $("appHeadingHighlight").value = c.appDownload.headingHighlight || "";
        $("appDescription").value = c.appDownload.description || "";
        $("appAndroidStrong").value = c.appDownload.androidBtnStrong || "";
        $("appPlayStrong").value = c.appDownload.playStoreBtnStrong || "";

        // Sections & Theme
        $("metaSiteTitle").value = c.meta.siteTitle || "";
        $("metaPublicTheme").value = c.meta.publicTheme || "default";
        $("metaShowLoader").checked = c.meta.showLoadingScreen !== false;
        $("metaMaintenanceMode").checked = !!c.meta.maintenanceMode;
        $("metaMaintTitle").value = c.meta.maintenanceTitle || "";
        $("metaMaintMsg").value = c.meta.maintenanceMessage || "";

        const sectionNames = [
            { key: "hero", label: "Hero Welcome Banner", desc: "Top banner with headline & teacher portrait" },
            { key: "about", label: "About Institute", desc: "Institute overview & 3 learning highlights" },
            { key: "courses", label: "Courses Grid", desc: "All active chemistry programs" },
            { key: "achievers", label: "Recent Achievers", desc: "Student scores & board/NEET/JEE results" },
            { key: "gallery", label: "Life at Crystal Gallery", desc: "Photos and classroom video clips" },
            { key: "contact", label: "Contact & Google Map", desc: "Phone, address, WhatsApp & embedded map" },
            { key: "appDownload", label: "Mobile App Download", desc: "Android APK & Play Store showcase" },
            { key: "footer", label: "Website Footer", desc: "Social links, quick links & copyright" }
        ];
        $("sectionTogglesList").innerHTML = sectionNames.map((s) => `
            <div class="toggle-row">
                <div>
                    <strong>${s.label}</strong>
                    <span>${s.desc}</span>
                </div>
                <label class="switch">
                    <input type="checkbox" class="section-vis-toggle" data-section-key="${s.key}" ${c.sections[s.key] !== false ? "checked" : ""}>
                    <span class="slider"></span>
                </label>
            </div>
        `).join("");

        // Admin Profile
        $("adminProfileName").value = authCfg.adminName || "";
        $("adminProfileRole").value = authCfg.role || "";

        // Google Drive Storage
        const gd = c.googleDrive || {};
        const defaultClientId = (window.CrystalCMS.DEFAULT_SITE_CONFIG.googleDrive && window.CrystalCMS.DEFAULT_SITE_CONFIG.googleDrive.clientId) || "";
        $("gdriveClientId").value = gd.clientId || defaultClientId;
        $("gdriveFolderId").value = gd.folderId || "";
        $("gdriveFolderName").value = gd.folderName || "Crystal Chemistry Classes Storage";
        $("gdriveMakePublic").checked = gd.makePublic !== false;
        $("gdriveAutoUploadMedia").checked = !!gd.autoUploadMedia;
    }

    function collectFieldsIntoDraft() {
        const c = draftConfig;

        c.notice.enabled = $("noticeEnabled").checked;
        c.notice.badge = $("noticeBadge").value.trim();
        c.notice.style = $("noticeStyle").value;
        c.notice.text = $("noticeText").value.trim();
        c.notice.ctaText = $("noticeCtaText").value.trim();
        c.notice.ctaLink = $("noticeCtaLink").value.trim();

        c.brand.logo = $("brandLogo").value.trim() || "LOGO.png";
        c.brand.name = $("brandName").value.trim();
        c.brand.subtitle = $("brandSubtitle").value.trim();
        c.brand.byline = $("brandByline").value.trim();
        c.brand.apkFile = $("brandApkFile").value.trim();
        c.brand.phone1 = $("brandPhone1").value.trim();
        c.brand.phone1Raw = $("brandPhone1Raw").value.trim();
        c.brand.phone2 = $("brandPhone2").value.trim();
        c.brand.phone2Raw = $("brandPhone2Raw").value.trim();

        c.hero.label = $("heroLabel").value.trim();
        c.hero.floatingPlatformTag = $("heroFloatingTag").value.trim();
        c.hero.headingPrefix = $("heroHeadingPrefix").value.trim();
        c.hero.headingHighlight = $("heroHeadingHighlight").value.trim();
        c.hero.description = $("heroDescription").value.trim();
        c.hero.primaryBtnText = $("heroPriText").value.trim();
        c.hero.primaryBtnLink = $("heroPriLink").value.trim();
        c.hero.secondaryBtnText = $("heroSecText").value.trim();
        c.hero.secondaryBtnLink = $("heroSecLink").value.trim();
        c.hero.floatingTeacherName = $("heroTeacherName").value.trim();
        c.hero.captionTitle = $("heroCaptionTitle").value.trim();
        c.hero.image = $("heroImage").value.trim() || "IMG_1030.PNG";

        c.about.label = $("aboutLabel").value.trim();
        c.about.ctaText = $("aboutCtaText").value.trim();
        c.about.headingPrefix = $("aboutHeadingPrefix").value.trim();
        c.about.headingHighlight = $("aboutHeadingHighlight").value.trim();
        c.about.paragraph1 = $("aboutP1").value.trim();
        c.about.paragraph2 = $("aboutP2").value.trim();
        c.about.image = $("aboutImage").value.trim() || "IMG_1030.PNG";

        document.querySelectorAll(".hl-title").forEach((inp) => {
            const idx = Number(inp.dataset.hlIndex);
            if (c.about.highlights[idx]) c.about.highlights[idx].title = inp.value.trim();
        });
        document.querySelectorAll(".hl-desc").forEach((inp) => {
            const idx = Number(inp.dataset.hlIndex);
            if (c.about.highlights[idx]) c.about.highlights[idx].description = inp.value.trim();
        });

        c.coursesHeading.label = $("coursesLabel").value.trim();
        c.coursesHeading.headingPrefix = $("coursesHeadingPrefix").value.trim();
        c.coursesHeading.headingHighlight = $("coursesHeadingHighlight").value.trim();
        c.coursesHeading.description = $("coursesDescription").value.trim();

        c.achieversHeading.label = $("achLabel").value.trim();
        c.achieversHeading.headingPrefix = $("achHeadingPrefix").value.trim();
        c.achieversHeading.headingHighlight = $("achHeadingHighlight").value.trim();
        c.achieversHeading.description = $("achDescription").value.trim();

        c.galleryHeading.label = $("galLabel").value.trim();
        c.galleryHeading.headingPrefix = $("galHeadingPrefix").value.trim();
        c.galleryHeading.headingHighlight = $("galHeadingHighlight").value.trim();
        c.galleryHeading.description = $("galDescription").value.trim();

        c.contact.label = $("contactLabel").value.trim();
        c.contact.whatsappNumber = $("contactWhatsappNumber").value.trim().replace(/\D/g, "");
        c.contact.displayPhone = $("contactDisplayPhone").value.trim();
        c.contact.telLink = $("contactTelLink").value.trim();
        c.contact.whatsappBtnText = $("contactWaBtnText").value.trim();
        c.contact.addressPlain = $("contactAddressPlain").value.trim();
        c.contact.addressHtml = $("contactAddressHtml").value.trim();
        c.contact.directionsUrl = $("contactDirectionsUrl").value.trim();
        c.contact.mapEmbedUrl = $("contactMapEmbedUrl").value.trim();

        c.social.instagram = $("socialInstagram").value.trim();
        c.social.facebook = $("socialFacebook").value.trim();
        c.social.youtube = $("socialYoutube").value.trim();
        c.footer.aboutDescription = $("footerAboutDesc").value.trim();
        c.footer.copyright = $("footerCopyright").value.trim();
        c.footer.tagline = $("footerTagline").value.trim();

        c.appDownload.headingPrefix = $("appHeadingPrefix").value.trim();
        c.appDownload.headingHighlight = $("appHeadingHighlight").value.trim();
        c.appDownload.description = $("appDescription").value.trim();
        c.appDownload.androidBtnStrong = $("appAndroidStrong").value.trim();
        c.appDownload.playStoreBtnStrong = $("appPlayStrong").value.trim();

        c.meta.siteTitle = $("metaSiteTitle").value.trim();
        c.meta.publicTheme = $("metaPublicTheme").value;
        c.meta.showLoadingScreen = $("metaShowLoader").checked;
        c.meta.maintenanceMode = $("metaMaintenanceMode").checked;
        c.meta.maintenanceTitle = $("metaMaintTitle").value.trim();
        c.meta.maintenanceMessage = $("metaMaintMsg").value.trim();

        document.querySelectorAll(".section-vis-toggle").forEach((chk) => {
            c.sections[chk.dataset.sectionKey] = chk.checked;
        });

        c.googleDrive = {
            clientId: $("gdriveClientId").value.trim(),
            folderId: $("gdriveFolderId").value.trim(),
            folderName: $("gdriveFolderName").value.trim() || "Crystal Chemistry Classes Storage",
            makePublic: $("gdriveMakePublic").checked,
            autoUploadMedia: $("gdriveAutoUploadMedia").checked
        };
    }

    function commitSave(toastMsg) {
        collectFieldsIntoDraft();
        try {
            draftConfig = window.CrystalCMS.saveConfig(draftConfig);
        } catch (err) {
            showToast("Could not save changes (storage full? Use Firebase Storage or Google Drive for large images/videos).", "error");
            return false;
        }
        markDirty(false);
        refreshKPIs();
        $("sidebarBrandLogo").src = window.CrystalCMS.normalizeMediaUrl(draftConfig.brand.logo, "image");
        $("sidebarBrandTitle").textContent = draftConfig.brand.name;

        const syncText = $("syncStatusText");
        if (window.CrystalCMS && typeof window.CrystalCMS.cloudPushConfig === "function") {
            if (syncText) syncText.textContent = "Syncing Cloud...";
            window.CrystalCMS.cloudPushConfig(draftConfig).then((syncedConfig) => {
                if (syncedConfig) draftConfig = syncedConfig;
                if (syncText) syncText.textContent = "Live on Firebase";
            }).catch((err) => {
                if (syncText) syncText.textContent = "Saved Locally Only";
                showToast("Saved locally, but Firebase Cloud sync failed: " + (err && err.message ? err.message : "check Firestore/Storage rules"), "error");
            });
        }
        showToast(toastMsg || "Changes saved & publishing to live website!");
        return true;
    }

    /* =========================================================
       KPI & OVERVIEW RENDERING
       ========================================================= */
    function refreshKPIs() {
        const activeCourses = (draftConfig.courses || []).filter((c) => c.active !== false).length;
        const activeAchievers = (draftConfig.achievers || []).filter((a) => a.active !== false).length;
        const galleryItems = draftConfig.gallery || [];
        const enquiries = window.CrystalCMS.getEnquiries();
        const newEnq = enquiries.filter((e) => e.status === "New").length;

        $("kpiCourses").textContent = activeCourses;
        $("kpiCoursesSub").textContent = (draftConfig.courses || []).length + " total configured";
        $("kpiAchievers").textContent = activeAchievers;
        $("kpiGallery").textContent = galleryItems.length;
        const photosCount = galleryItems.filter((g) => g.type === "photo").length;
        const videosCount = galleryItems.filter((g) => g.type === "video").length;
        $("kpiGallerySub").textContent = photosCount + " photos · " + videosCount + " videos";
        $("kpiEnquiries").textContent = enquiries.length;
        $("kpiEnquiriesSub").textContent = newEnq + " awaiting follow-up";

        $("badgeNewEnquiries").textContent = newEnq;
        $("badgeCoursesCount").textContent = (draftConfig.courses || []).length;
        $("badgeAchieversCount").textContent = (draftConfig.achievers || []).length;
        $("badgeGalleryCount").textContent = galleryItems.length;
    }

    /* =========================================================
       ENQUIRIES & CRM
       ========================================================= */
    function statusBadgeClass(status) {
        if (status === "New") return "badge-amber";
        if (status === "Contacted") return "badge-blue";
        if (status === "Enrolled") return "badge-emerald";
        return "badge-gray";
    }

    function renderEnquiries() {
        const esc = window.CrystalCMS.escapeHTML;
        const all = window.CrystalCMS.getEnquiries();
        const q = ($("enquirySearchInput").value || "").toLowerCase();
        const st = $("enquiryStatusFilter").value;

        const filtered = all.filter((item) => {
            const matchStatus = st === "all" || item.status === st;
            const hay = (item.name + " " + item.phone + " " + item.course + " " + item.studentClass).toLowerCase();
            return matchStatus && (!q || hay.includes(q));
        });

        const tbody = $("enquiriesTableBody");
        if (!filtered.length) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:34px;color:var(--text-muted);">No student enquiries match your filter yet. Enquiries submitted on <strong>index form.html</strong> appear here automatically.</td></tr>';
        } else {
            tbody.innerHTML = filtered.map((e) => {
                const dt = e.createdAt ? new Date(e.createdAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "";
                const waText = encodeURIComponent("Hello " + e.name + ", thank you for contacting Crystal Chemistry Classes regarding " + e.course + ".");
                return `<tr>
                    <td><div class="mono" style="font-size:11.5px;font-weight:600;">${esc(e.id)}</div><small style="color:var(--text-muted);">${esc(dt)}</small></td>
                    <td><strong>${esc(e.name)}</strong><br><small style="color:var(--text-muted);">${esc(e.source || "Website")}</small></td>
                    <td class="mono">${esc(e.phone)}</td>
                    <td><strong>${esc(e.course)}</strong><br><small style="color:var(--text-muted);">${esc(e.studentClass)}</small></td>
                    <td style="max-width:220px;"><small style="color:var(--text-secondary);">${esc(e.message || "—")}</small></td>
                    <td>
                        <select class="select enq-status-select" data-enq-id="${esc(e.id)}" style="padding:5px 8px;font-size:12px;width:auto;">
                            <option value="New" ${e.status === "New" ? "selected" : ""}>New</option>
                            <option value="Contacted" ${e.status === "Contacted" ? "selected" : ""}>Contacted</option>
                            <option value="Enrolled" ${e.status === "Enrolled" ? "selected" : ""}>Enrolled</option>
                            <option value="Archived" ${e.status === "Archived" ? "selected" : ""}>Archived</option>
                        </select>
                    </td>
                    <td>
                        <div style="display:flex;gap:6px;">
                            <a href="https://wa.me/91${esc(e.phone)}?text=${waText}" target="_blank" class="btn btn-soft btn-icon" title="Reply on WhatsApp"><i class="fa-brands fa-whatsapp"></i></a>
                            <button type="button" class="btn btn-danger-outline btn-icon del-enq-btn" data-enq-id="${esc(e.id)}" title="Delete"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </td>
                </tr>`;
            }).join("");
        }

        // Overview recent 5
        const ob = $("overviewEnquiriesBody");
        const recent = all.slice(0, 5);
        if (!recent.length) {
            ob.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:28px;color:var(--text-muted);">No enquiries logged yet.</td></tr>';
        } else {
            ob.innerHTML = recent.map((e) => `
                <tr>
                    <td><strong>${esc(e.name)}</strong><br><small class="mono" style="color:var(--text-muted);">${esc(e.phone)}</small></td>
                    <td>${esc(e.course)}</td>
                    <td><span class="badge ${statusBadgeClass(e.status)}">${esc(e.status)}</span></td>
                    <td><a href="https://wa.me/91${esc(e.phone)}" target="_blank" class="btn btn-secondary btn-sm">WhatsApp</a></td>
                </tr>
            `).join("");
        }

        tbody.querySelectorAll(".enq-status-select").forEach((sel) => {
            sel.addEventListener("change", () => {
                window.CrystalCMS.updateEnquiryStatus(sel.dataset.enqId, sel.value);
                refreshKPIs();
                renderEnquiries();
                showToast("Enquiry status updated to " + sel.value);
            });
        });

        tbody.querySelectorAll(".del-enq-btn").forEach((btn) => {
            btn.addEventListener("click", () => {
                const targetId = btn.dataset.enqId;
                openConfirmDialog({
                    title: "Delete Student Enquiry",
                    message: "Remove this student enquiry record permanently?",
                    onConfirm: async () => {
                        const existing = window.CrystalCMS.getEnquiries().find(
                            (x) => x.id === targetId || x.firestoreId === targetId
                        );
                        window.CrystalCMS.deleteEnquiry(targetId);
                        if (existing && existing.firestoreId && window.CrystalCloudSync) {
                            try {
                                await window.CrystalCloudSync.deleteFirestoreEnquiry(existing.firestoreId);
                            } catch (err) {
                                // Local deletion already completed
                            }
                        }
                        refreshKPIs();
                        renderEnquiries();
                        showToast("Enquiry removed", "info");
                    }
                });
            });
        });
    }

    function exportEnquiriesCSV() {
        const list = window.CrystalCMS.getEnquiries();
        if (!list.length) {
            showToast("No enquiries available to export", "info");
            return;
        }
        const rows = [["ID", "Date", "Name", "Mobile", "Class", "Course", "Status", "Message"]];
        list.forEach((e) => {
            rows.push([e.id, e.createdAt, e.name, e.phone, e.studentClass, e.course, e.status, (e.message || "").replace(/\n/g, " ")]);
        });
        const csv = rows.map((r) => r.map((v) => '"' + String(v || "").replace(/"/g, '""') + '"').join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "crystal-chemistry-enquiries.csv";
        a.click();
        URL.revokeObjectURL(url);
        showToast("Enquiries CSV exported");
    }

    /* =========================================================
       COURSES CRUD
       ========================================================= */
    function renderCoursesTable() {
        const esc = window.CrystalCMS.escapeHTML;
        const list = draftConfig.courses || [];
        const tbody = $("coursesTableBody");

        tbody.innerHTML = list.map((c, idx) => `
            <tr>
                <td><img src="${esc(window.CrystalCMS.normalizeMediaUrl(c.image, "image"))}" alt="${esc(c.title)}" class="table-thumb"></td>
                <td>
                    <strong>${esc(c.title)}</strong>
                    <div style="margin-top:3px;"><span class="badge badge-gray">${esc(c.badge)}</span></div>
                </td>
                <td><small style="font-weight:600;color:var(--text-secondary);">${esc(c.category)}</small></td>
                <td><code class="mono" style="font-size:12px;">${esc(c.formOption || c.title)}</code></td>
                <td>
                    <span class="badge ${c.active !== false ? "badge-emerald" : "badge-gray"}">
                        ${c.active !== false ? "Active" : "Hidden"}
                    </span>
                </td>
                <td>
                    <div style="display:flex;gap:6px;">
                        <button type="button" class="btn btn-secondary btn-icon move-course-up" data-idx="${idx}" title="Move Up" ${idx === 0 ? "disabled" : ""}><i class="fa-solid fa-arrow-up"></i></button>
                        <button type="button" class="btn btn-secondary btn-icon move-course-down" data-idx="${idx}" title="Move Down" ${idx === list.length - 1 ? "disabled" : ""}><i class="fa-solid fa-arrow-down"></i></button>
                        <button type="button" class="btn btn-soft btn-icon edit-course-btn" data-idx="${idx}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                        <button type="button" class="btn btn-danger-outline btn-icon del-course-btn" data-idx="${idx}" title="Delete"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            </tr>
        `).join("");

        tbody.querySelectorAll(".move-course-up").forEach((b) => b.addEventListener("click", () => {
            const i = Number(b.dataset.idx);
            if (i > 0) {
                const tmp = list[i - 1]; list[i - 1] = list[i]; list[i] = tmp;
                renderCoursesTable(); commitSave("Course order updated");
            }
        }));
        tbody.querySelectorAll(".move-course-down").forEach((b) => b.addEventListener("click", () => {
            const i = Number(b.dataset.idx);
            if (i < list.length - 1) {
                const tmp = list[i + 1]; list[i + 1] = list[i]; list[i] = tmp;
                renderCoursesTable(); commitSave("Course order updated");
            }
        }));
        tbody.querySelectorAll(".edit-course-btn").forEach((b) => b.addEventListener("click", () => openCourseModal(Number(b.dataset.idx))));
        tbody.querySelectorAll(".del-course-btn").forEach((b) => b.addEventListener("click", () => {
            const i = Number(b.dataset.idx);
            const target = list[i];
            if (!target) return;
            openConfirmDialog({
                title: "Delete Course",
                message: "Delete course '" + target.title + "' from your website and enquiry form?",
                onConfirm: () => {
                    list.splice(i, 1);
                    renderCoursesTable();
                    commitSave("Course deleted");
                }
            });
        }));
    }

    function openCourseModal(idx) {
        const isEdit = idx !== null && idx !== undefined;
        $("courseModalTitle").textContent = isEdit ? "Edit Course" : "Add New Course";
        $("courseEditIndex").value = isEdit ? String(idx) : "";

        if (isEdit) {
            const c = draftConfig.courses[idx];
            $("courseTitle").value = c.title || "";
            $("courseFormOption").value = c.formOption || c.title || "";
            $("courseCategory").value = c.category || "";
            $("courseBadge").value = c.badge || "";
            $("courseDesc").value = c.description || "";
            $("courseBtnText").value = c.buttonText || "Explore Course";
            $("courseActive").value = c.active !== false ? "true" : "false";
            $("courseImage").value = c.image || "8.png";
            $("courseImgPreview").src = window.CrystalCMS.normalizeMediaUrl(c.image || "8.png", "image");
        } else {
            $("courseForm").reset();
            $("courseBtnText").value = "Explore Course";
            $("courseActive").value = "true";
            $("courseImage").value = "8.png";
            $("courseImgPreview").src = "8.png";
        }
        $("courseModal").classList.add("open");
    }

    /* =========================================================
       ACHIEVERS & FILTER CATEGORIES CRUD
       ========================================================= */
    function getAchieverCategories() {
        if (!Array.isArray(draftConfig.achieverCategories)) {
            draftConfig.achieverCategories = ["Board Topper", "Joint Entrance", "NEET"];
        }
        return draftConfig.achieverCategories;
    }

    function renderAchieverCategorySelect(selectedValue) {
        const esc = window.CrystalCMS.escapeHTML;
        const cats = getAchieverCategories().slice();
        if (selectedValue && !cats.some((c) => c.toLowerCase() === String(selectedValue).toLowerCase())) {
            cats.push(selectedValue);
        }
        const sel = $("achCategory");
        if (!sel) return;
        sel.innerHTML = cats.map((cat) => `<option value="${esc(cat)}">${esc(cat)}</option>`).join("");
        if (selectedValue) {
            const match = Array.from(sel.options).find((o) => o.value.toLowerCase() === String(selectedValue).toLowerCase());
            if (match) sel.value = match.value;
        }
    }

    function renderAdminAchieverFilterSelect() {
        const esc = window.CrystalCMS.escapeHTML;
        const sel = $("adminAchieverFilter");
        if (!sel) return;
        const prev = sel.value || "all";
        const cats = getAchieverCategories();
        sel.innerHTML = '<option value="all">All Categories</option>' +
            cats.map((cat) => `<option value="${esc(cat)}">${esc(cat)}</option>`).join("");
        const stillExists = Array.from(sel.options).some((o) => o.value === prev);
        sel.value = stillExists ? prev : "all";
    }

    function renderAchieverCategories() {
        const esc = window.CrystalCMS.escapeHTML;
        const wrap = $("achCategoriesList");
        if (!wrap) return;
        const cats = getAchieverCategories();

        if (!cats.length) {
            wrap.innerHTML = '<p style="color:var(--text-muted);font-size:13px;">No custom filter categories yet. Add one above (for example: Board Topper, Joint Entrance, NEET).</p>';
        } else {
            wrap.innerHTML = cats.map((cat, idx) => `
                <div style="display:inline-flex;align-items:center;gap:8px;padding:7px 12px;border:1px solid var(--border-light);border-radius:999px;background:var(--bg-canvas);font-size:13px;font-weight:600;">
                    <span>${esc(cat)}</span>
                    <button type="button" class="btn btn-danger-outline btn-icon del-ach-cat-btn" data-cat-idx="${idx}" title="Delete category" style="width:24px;height:24px;border-radius:999px;font-size:11px;">
                        <i class="fa-solid fa-xmark"></i>
                    </button>
                </div>
            `).join("");

            wrap.querySelectorAll(".del-ach-cat-btn").forEach((btn) => {
                btn.addEventListener("click", () => {
                    const idx = Number(btn.dataset.catIdx);
                    const catName = cats[idx];
                    openConfirmDialog({
                        title: "Delete Filter Category",
                        message: "Remove filter tab '" + catName + "'? (Achievers in this category will remain visible under 'All'.)",
                        onConfirm: () => {
                            cats.splice(idx, 1);
                            renderAchieverCategories();
                            renderAdminAchieverFilterSelect();
                            renderAchieversGrid();
                            commitSave("Achiever filter category deleted");
                        }
                    });
                });
            });
        }

        renderAdminAchieverFilterSelect();
    }

    function renderAchieversGrid() {
        const esc = window.CrystalCMS.escapeHTML;
        const list = draftConfig.achievers || [];
        const grid = $("achieversAdminGrid");
        const filterSel = $("adminAchieverFilter");
        const activeFilter = filterSel ? filterSel.value : "all";

        const items = list.map((a, idx) => ({ item: a, idx })).filter((x) =>
            window.CrystalCMS.matchesAchieverCategory(x.item.category, activeFilter)
        );

        if (!items.length) {
            grid.innerHTML = '<p style="color:var(--text-muted);">No achievers match this filter yet.</p>';
            return;
        }

        grid.innerHTML = items.map(({ item: a, idx }) => `
            <div class="admin-item-card">
                <div class="admin-item-preview">
                    <img src="${esc(window.CrystalCMS.normalizeMediaUrl(a.image, "image"))}" alt="${esc(a.name)}">
                    <span class="admin-item-tag">${esc(a.category || "Achiever")} ${a.active === false ? "(Hidden)" : ""}</span>
                </div>
                <div class="admin-item-body">
                    <div>
                        <h4>${esc(a.name)}</h4>
                        <p>${esc(a.achievement)}</p>
                    </div>
                    <div class="admin-item-actions">
                        <span class="badge ${a.badge ? "badge-amber" : "badge-gray"}">${esc(a.badge || "Featured")}</span>
                        <div style="display:flex;gap:6px;">
                            <button type="button" class="btn btn-soft btn-icon edit-ach-btn" data-idx="${idx}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                            <button type="button" class="btn btn-danger-outline btn-icon del-ach-btn" data-idx="${idx}" title="Delete"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </div>
                </div>
            </div>
        `).join("");

        grid.querySelectorAll(".edit-ach-btn").forEach((b) => b.addEventListener("click", () => openAchieverModal(Number(b.dataset.idx))));
        grid.querySelectorAll(".del-ach-btn").forEach((b) => b.addEventListener("click", () => {
            const i = Number(b.dataset.idx);
            const target = list[i];
            if (!target) return;
            openConfirmDialog({
                title: "Delete Achiever",
                message: "Remove achiever '" + target.name + "' from your website?",
                onConfirm: () => {
                    list.splice(i, 1);
                    renderAchieversGrid();
                    commitSave("Achiever removed");
                }
            });
        }));
    }

    function openAchieverModal(idx) {
        const isEdit = idx !== null && idx !== undefined;
        $("achieverModalTitle").textContent = isEdit ? "Edit Student Achiever" : "Add Student Achiever";
        $("achieverEditIndex").value = isEdit ? String(idx) : "";
        if (isEdit) {
            const a = draftConfig.achievers[idx];
            $("achName").value = a.name || "";
            renderAchieverCategorySelect(a.category || getAchieverCategories()[0] || "Board Topper");
            $("achBadge").value = a.badge || "";
            $("achActive").value = a.active !== false ? "true" : "false";
            $("achAchievement").value = a.achievement || "";
            $("achImage").value = a.image || "1 (2).jpeg";
            $("achImgPreview").src = window.CrystalCMS.normalizeMediaUrl(a.image || "1 (2).jpeg", "image");
        } else {
            $("achieverForm").reset();
            renderAchieverCategorySelect(getAchieverCategories()[0] || "Board Topper");
            $("achActive").value = "true";
            $("achImage").value = "1 (2).jpeg";
            $("achImgPreview").src = "1 (2).jpeg";
        }
        $("achieverModal").classList.add("open");
    }

    /* =========================================================
       GALLERY CRUD
       ========================================================= */
    function renderGalleryAdminGrid() {
        const esc = window.CrystalCMS.escapeHTML;
        const filter = $("adminGalleryFilter").value;
        const list = draftConfig.gallery || [];
        const grid = $("galleryAdminGrid");

        const items = list.map((g, idx) => ({ item: g, idx })).filter((x) => filter === "all" || x.item.type === filter);

        if (!items.length) {
            grid.innerHTML = '<p style="color:var(--text-muted);">No media items match this filter.</p>';
            return;
        }

        grid.innerHTML = items.map(({ item: g, idx }) => `
            <div class="admin-item-card">
                <div class="admin-item-preview">
                    ${g.type === "video"
                        ? `<video preload="metadata" muted><source src="${esc(window.CrystalCMS.normalizeMediaUrl(g.src, "video"))}" type="video/mp4"></video>`
                        : `<img src="${esc(window.CrystalCMS.normalizeMediaUrl(g.src, "image"))}" alt="${esc(g.caption)}">`
                    }
                    <span class="admin-item-tag">${g.type === "video" ? "Video" : "Photo"} ${g.active === false ? "(Hidden)" : ""}</span>
                </div>
                <div class="admin-item-body">
                    <div>
                        <h4>${esc(g.caption || "Untitled")}</h4>
                        <p class="mono" style="font-size:11px;word-break:break-all;">${esc(g.src.slice(0, 60))}${g.src.length > 60 ? "..." : ""}</p>
                    </div>
                    <div class="admin-item-actions">
                        <span class="badge ${g.active !== false ? "badge-emerald" : "badge-gray"}">${g.active !== false ? "Visible" : "Hidden"}</span>
                        <div style="display:flex;gap:6px;">
                            <button type="button" class="btn btn-soft btn-icon edit-gal-btn" data-idx="${idx}" title="Edit"><i class="fa-solid fa-pen"></i></button>
                            <button type="button" class="btn btn-danger-outline btn-icon del-gal-btn" data-idx="${idx}" title="Delete"><i class="fa-solid fa-trash"></i></button>
                        </div>
                    </div>
                </div>
            </div>
        `).join("");

        grid.querySelectorAll(".edit-gal-btn").forEach((b) => b.addEventListener("click", () => openMediaModal(Number(b.dataset.idx))));
        grid.querySelectorAll(".del-gal-btn").forEach((b) => b.addEventListener("click", () => {
            const i = Number(b.dataset.idx);
            const target = list[i];
            if (!target) return;
            openConfirmDialog({
                title: "Delete Media Item",
                message: "Delete '" + (target.caption || "this media item") + "' from your gallery?",
                onConfirm: () => {
                    list.splice(i, 1);
                    renderGalleryAdminGrid();
                    commitSave("Media item deleted");
                }
            });
        }));
    }

    function openMediaModal(idx) {
        const isEdit = idx !== null && idx !== undefined;
        $("mediaModalTitle").textContent = isEdit ? "Edit Gallery Media" : "Add Gallery Media";
        $("mediaEditIndex").value = isEdit ? String(idx) : "";
        if (isEdit) {
            const g = draftConfig.gallery[idx];
            $("mediaType").value = g.type || "photo";
            $("mediaActive").value = g.active !== false ? "true" : "false";
            $("mediaCaption").value = g.caption || "";
            $("mediaSrc").value = g.src || "";
        } else {
            $("mediaForm").reset();
            $("mediaType").value = "photo";
            $("mediaActive").value = "true";
        }
        $("mediaModal").classList.add("open");
    }

    /* =========================================================
       CLOUD SYNC & BACKUP
       ========================================================= */
    function updateCloudStatusUI() {
        const title = $("cloudStatusTitle");
        const sub = $("cloudStatusSub");
        const badge = $("cloudStatusBadge");
        if (window.CrystalCloudSync) {
            title.textContent = "Firebase Cloud SDK Connected (chemistry-5808b)";
            sub.textContent = "Changes auto-publish to Firestore & Firebase Storage for all visitors.";
            badge.className = "badge badge-emerald";
            badge.textContent = "Connected";
        } else {
            title.textContent = "Firebase Cloud REST Sync Ready (chemistry-5808b)";
            sub.textContent = "Auto-syncs via Firebase REST API (open over http(s):// for instant WebSocket updates).";
            badge.className = "badge badge-blue";
            badge.textContent = "REST Active";
        }
        updateGdriveStatusUI();
    }

    function formatBytes(bytes) {
        const b = Number(bytes || 0);
        if (!b) return "—";
        if (b < 1024) return b + " B";
        if (b < 1024 * 1024) return (b / 1024).toFixed(1) + " KB";
        return (b / (1024 * 1024)).toFixed(2) + " MB";
    }

    function updateGdriveStatusUI() {
        const title = $("gdriveStatusTitle");
        const sub = $("gdriveStatusSub");
        const badge = $("gdriveStatusBadge");
        const connectBtn = $("connectGdriveBtn");
        const disconnectBtn = $("disconnectGdriveBtn");
        if (!title || !badge) return;

        const gd = window.CrystalDriveStorage;
        const clientId = ($("gdriveClientId") && $("gdriveClientId").value.trim()) ||
            (draftConfig.googleDrive && draftConfig.googleDrive.clientId) || "";

        if (!gd) {
            title.textContent = "Google Drive Module Unavailable";
            sub.textContent = "Ensure google-drive.js is loaded.";
            badge.className = "badge badge-red";
            badge.textContent = "Unavailable";
            return;
        }

        if (!gd.isHttpOrigin()) {
            title.textContent = "Serve Over http:// or https:// for OAuth";
            sub.textContent = "You can still paste public Google Drive share links directly into media/APK inputs.";
            badge.className = "badge badge-amber";
            badge.textContent = "Local file://";
            if (connectBtn) connectBtn.style.display = "inline-flex";
            if (disconnectBtn) disconnectBtn.style.display = "none";
            return;
        }

        if (gd.isConnected()) {
            title.textContent = "Connected to Google Drive Storage";
            sub.textContent = "Uploads and JSON backups save to '" + ((draftConfig.googleDrive && draftConfig.googleDrive.folderName) || "Crystal Chemistry Classes Storage") + "'.";
            badge.className = "badge badge-emerald";
            badge.textContent = "Connected";
            if (connectBtn) connectBtn.innerHTML = '<i class="fa-solid fa-rotate"></i> Reconnect';
            if (disconnectBtn) disconnectBtn.style.display = "inline-flex";
        } else if (clientId) {
            title.textContent = "Ready to Connect Google Drive";
            sub.textContent = "Click 'Connect Google Drive' to authorize uploads and backups.";
            badge.className = "badge badge-amber";
            badge.textContent = "Disconnected";
            if (connectBtn) connectBtn.innerHTML = '<i class="fa-brands fa-google-drive"></i> Connect Google Drive';
            if (disconnectBtn) disconnectBtn.style.display = "none";
        } else {
            title.textContent = "Google Drive Not Configured";
            sub.textContent = "Paste your Google OAuth Client ID below and click Connect Google Drive.";
            badge.className = "badge badge-gray";
            badge.textContent = "Not Configured";
            if (connectBtn) connectBtn.innerHTML = '<i class="fa-brands fa-google-drive"></i> Connect Google Drive';
            if (disconnectBtn) disconnectBtn.style.display = "none";
        }
    }

    function renderGdriveFilesList(files) {
        const esc = window.CrystalCMS.escapeHTML;
        const tbody = $("gdriveFilesTableBody");
        if (!tbody) return;

        if (!files || !files.length) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:24px;color:var(--text-muted);">No files stored in this Google Drive folder yet.</td></tr>';
            return;
        }

        tbody.innerHTML = files.map((f) => {
            const dt = f.modifiedTime ? new Date(f.modifiedTime).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" }) : "—";
            const isJson = /\.json$/i.test(f.name) || f.mimeType === "application/json";
            const isApk = /\.apk$/i.test(f.name) || f.mimeType === "application/vnd.android.package-archive";
            const isImage = (f.mimeType || "").startsWith("image/");
            const isVideo = (f.mimeType || "").startsWith("video/");
            const copyTarget = isImage ? f.directImageUrl : isVideo ? f.directVideoUrl : f.directDownloadUrl;

            return `<tr>
                <td>
                    <strong>${esc(f.name)}</strong>
                    <div class="mono" style="font-size:11px;color:var(--text-muted);">${esc(f.id)}</div>
                </td>
                <td><small>${esc(f.mimeType || "file")}</small><br><small class="mono" style="color:var(--text-muted);">${esc(formatBytes(f.size))}</small></td>
                <td><small>${esc(dt)}</small></td>
                <td>
                    <div style="display:flex;gap:6px;flex-wrap:wrap;">
                        <button type="button" class="btn btn-secondary btn-sm copy-gdrive-url" data-url="${esc(copyTarget)}" title="Copy Direct URL">
                            <i class="fa-solid fa-copy"></i> Copy URL
                        </button>
                        ${isJson ? `<button type="button" class="btn btn-soft btn-sm restore-gdrive-json" data-id="${esc(f.id)}" data-name="${esc(f.name)}"><i class="fa-solid fa-clock-rotate-left"></i> Restore</button>` : ""}
                        ${isApk ? `<button type="button" class="btn btn-soft btn-sm use-gdrive-apk" data-url="${esc(f.directDownloadUrl)}"><i class="fa-brands fa-android"></i> Use APK</button>` : ""}
                        ${(isImage || isVideo) ? `<button type="button" class="btn btn-soft btn-sm add-gdrive-gallery" data-type="${isVideo ? "video" : "photo"}" data-url="${esc(isVideo ? f.directVideoUrl : f.directImageUrl)}" data-name="${esc(f.name)}"><i class="fa-solid fa-images"></i> Gallery</button>` : ""}
                        ${f.webViewLink ? `<a href="${esc(f.webViewLink)}" target="_blank" class="btn btn-secondary btn-icon" title="Open in Drive"><i class="fa-solid fa-arrow-up-right-from-square"></i></a>` : ""}
                        <button type="button" class="btn btn-danger-outline btn-icon del-gdrive-file" data-id="${esc(f.id)}" data-name="${esc(f.name)}" title="Delete from Drive"><i class="fa-solid fa-trash"></i></button>
                    </div>
                </td>
            </tr>`;
        }).join("");

        tbody.querySelectorAll(".copy-gdrive-url").forEach((btn) => {
            btn.addEventListener("click", async () => {
                try {
                    await navigator.clipboard.writeText(btn.dataset.url);
                    showToast("Direct Google Drive URL copied!");
                } catch (e) {
                    prompt("Copy Google Drive URL:", btn.dataset.url);
                }
            });
        });

        tbody.querySelectorAll(".use-gdrive-apk").forEach((btn) => {
            btn.addEventListener("click", () => {
                $("brandApkFile").value = btn.dataset.url;
                commitSave("Android APK link updated from Google Drive!");
            });
        });

        tbody.querySelectorAll(".add-gdrive-gallery").forEach((btn) => {
            btn.addEventListener("click", () => {
                draftConfig.gallery.unshift({
                    id: "gal-" + Date.now().toString(36),
                    type: btn.dataset.type,
                    active: true,
                    caption: btn.dataset.name.replace(/\.[^.]+$/, ""),
                    src: btn.dataset.url
                });
                renderGalleryAdminGrid();
                commitSave("Added Drive media item to Gallery!");
            });
        });

        tbody.querySelectorAll(".restore-gdrive-json").forEach((btn) => {
            btn.addEventListener("click", () => {
                openConfirmDialog({
                    title: "Restore Google Drive Backup",
                    message: "Restore site configuration and enquiries from '" + btn.dataset.name + "'?",
                    confirmLabel: "Restore",
                    icon: "fa-clock-rotate-left",
                    onConfirm: async () => {
                        try {
                            const parsed = await window.CrystalDriveStorage.downloadJsonFile(btn.dataset.id);
                            const cfg = parsed.config || parsed;
                            draftConfig = window.CrystalCMS.saveConfig(cfg);
                            if (Array.isArray(parsed.enquiries)) {
                                window.CrystalCMS.saveEnquiries(parsed.enquiries);
                            }
                            refreshAllUI();
                            showToast("Site restored from Google Drive backup!");
                        } catch (err) {
                            showToast("Restore failed: " + (err.message || err), "error");
                        }
                    }
                });
            });
        });

        tbody.querySelectorAll(".del-gdrive-file").forEach((btn) => {
            btn.addEventListener("click", () => {
                openConfirmDialog({
                    title: "Delete from Google Drive",
                    message: "Permanently delete '" + btn.dataset.name + "' from Google Drive?",
                    onConfirm: async () => {
                        try {
                            await window.CrystalDriveStorage.deleteFile(btn.dataset.id);
                            showToast("Deleted from Google Drive", "info");
                            await refreshGdriveFiles();
                        } catch (err) {
                            showToast("Delete failed: " + (err.message || err), "error");
                        }
                    }
                });
            });
        });
    }

    async function refreshGdriveFiles() {
        const opts = getDriveOptions();
        const res = await window.CrystalDriveStorage.listFiles({
            folderId: opts.folderId,
            folderName: opts.folderName
        });
        if (!opts.folderId && res.folderId) {
            $("gdriveFolderId").value = res.folderId;
            draftConfig.googleDrive.folderId = res.folderId;
            draftConfig = window.CrystalCMS.saveConfig(draftConfig);
        }
        renderGdriveFilesList(res.files);
        return res.files;
    }

    /* =========================================================
       REFRESH ALL UI & BIND EVENTS
       ========================================================= */
    function refreshAllUI() {
        populateFormFields();
        refreshKPIs();
        renderEnquiries();
        renderCoursesTable();
        renderAchieverCategories();
        renderAchieversGrid();
        renderGalleryAdminGrid();
        updateCloudStatusUI();
        markDirty(false);
    }

    function bindEvents() {
        // Office theme dots
        document.querySelectorAll(".theme-dot").forEach((dot) => {
            dot.addEventListener("click", () => {
                applyOfficePalette(dot.dataset.officePalette);
                showToast("Office palette: " + dot.title, "info");
            });
        });

        // Dirty tracking on inputs
        document.querySelector(".office-content").addEventListener("input", () => markDirty(true));
        document.querySelector(".office-content").addEventListener("change", (e) => {
            if (e.target.id === "quickNoticeToggle") {
                $("noticeEnabled").checked = e.target.checked;
                commitSave("Notice banner " + (e.target.checked ? "enabled" : "hidden"));
                return;
            }
            if (e.target.id === "quickMaintToggle") {
                $("metaMaintenanceMode").checked = e.target.checked;
                commitSave("Maintenance mode " + (e.target.checked ? "activated" : "disabled"));
                return;
            }
            if (e.target.id === "quickLoaderToggle") {
                $("metaShowLoader").checked = e.target.checked;
                commitSave("Loading screen preference updated");
                return;
            }
            markDirty(true);
        });

        // Master Save
        $("saveAllBtn").addEventListener("click", () => commitSave("All changes saved & published to website!"));

        // Quick Actions
        $("qaAddCourse").addEventListener("click", () => { switchView("courses"); openCourseModal(null); });
        $("qaAddAchiever").addEventListener("click", () => { switchView("achievers"); openAchieverModal(null); });
        $("qaAddMedia").addEventListener("click", () => { switchView("gallery"); openMediaModal(null); });

        // Enquiries controls
        $("enquirySearchInput").addEventListener("input", renderEnquiries);
        $("enquiryStatusFilter").addEventListener("change", renderEnquiries);
        $("exportEnquiriesCsvBtn").addEventListener("click", exportEnquiriesCSV);
        $("addManualEnquiryBtn").addEventListener("click", () => {
            const sel = $("manEnqCourse");
            sel.innerHTML = (draftConfig.courses || []).map((c) => {
                const label = c.formOption || c.title;
                return `<option value="${window.CrystalCMS.escapeHTML(label)}">${window.CrystalCMS.escapeHTML(label)}</option>`;
            }).join("") + '<option value="Other">Other</option>';
            $("manualEnquiryForm").reset();
            $("enquiryModal").classList.add("open");
        });
        $("manualEnquiryForm").addEventListener("submit", (e) => {
            e.preventDefault();
            window.CrystalCMS.addEnquiry({
                name: $("manEnqName").value.trim(),
                phone: $("manEnqPhone").value.trim(),
                studentClass: $("manEnqClass").value.trim() || "—",
                course: $("manEnqCourse").value,
                message: $("manEnqMsg").value.trim(),
                source: "Admin Manual Entry"
            });
            $("enquiryModal").classList.remove("open");
            refreshKPIs();
            renderEnquiries();
            showToast("Lead added to Enquiries CRM");
        });

        // Course Modal Submit
        $("addCourseBtn").addEventListener("click", () => openCourseModal(null));
        $("courseImage").addEventListener("input", () => { $("courseImgPreview").src = window.CrystalCMS.normalizeMediaUrl($("courseImage").value, "image"); });
        $("courseForm").addEventListener("submit", (e) => {
            e.preventDefault();
            const item = {
                id: "course-" + Date.now().toString(36),
                title: $("courseTitle").value.trim(),
                formOption: $("courseFormOption").value.trim(),
                category: $("courseCategory").value.trim(),
                badge: $("courseBadge").value.trim(),
                description: $("courseDesc").value.trim(),
                buttonText: $("courseBtnText").value.trim() || "Explore Course",
                active: $("courseActive").value === "true",
                image: $("courseImage").value.trim() || "8.png"
            };
            const idxStr = $("courseEditIndex").value;
            if (idxStr !== "") {
                item.id = draftConfig.courses[Number(idxStr)].id;
                draftConfig.courses[Number(idxStr)] = item;
            } else {
                draftConfig.courses.push(item);
            }
            $("courseModal").classList.remove("open");
            renderCoursesTable();
            commitSave(idxStr !== "" ? "Course updated" : "New course published");
        });

        // Confirm Dialog controls
        $("confirmModalCancelBtn").addEventListener("click", closeConfirmDialog);
        $("confirmModalCloseBtn").addEventListener("click", closeConfirmDialog);
        $("confirmModalConfirmBtn").addEventListener("click", () => {
            const action = pendingConfirmAction;
            closeConfirmDialog();
            if (typeof action === "function") action();
        });

        // Achiever Filter Categories controls
        const addAchCategoryHandler = () => {
            const inp = $("newAchCategoryInput");
            const val = (inp.value || "").trim();
            if (!val) {
                showToast("Enter a filter category name first", "info");
                return;
            }
            const cats = getAchieverCategories();
            if (cats.some((c) => c.toLowerCase() === val.toLowerCase())) {
                showToast("That filter category already exists", "info");
                return;
            }
            cats.push(val);
            inp.value = "";
            renderAchieverCategories();
            commitSave("Added achiever filter '" + val + "'");
        };
        $("addAchCategoryBtn").addEventListener("click", addAchCategoryHandler);
        $("newAchCategoryInput").addEventListener("keydown", (e) => {
            if (e.key === "Enter") {
                e.preventDefault();
                addAchCategoryHandler();
            }
        });
        $("adminAchieverFilter").addEventListener("change", renderAchieversGrid);

        // Achiever Modal Submit
        $("addAchieverBtn").addEventListener("click", () => openAchieverModal(null));
        $("achImage").addEventListener("input", () => { $("achImgPreview").src = window.CrystalCMS.normalizeMediaUrl($("achImage").value, "image"); });
        $("achieverForm").addEventListener("submit", (e) => {
            e.preventDefault();
            const item = {
                id: "ach-" + Date.now().toString(36),
                name: $("achName").value.trim(),
                category: $("achCategory").value,
                badge: $("achBadge").value.trim(),
                active: $("achActive").value === "true",
                achievement: $("achAchievement").value.trim(),
                image: $("achImage").value.trim() || "1 (2).jpeg"
            };
            const idxStr = $("achieverEditIndex").value;
            if (idxStr !== "") {
                item.id = draftConfig.achievers[Number(idxStr)].id;
                draftConfig.achievers[Number(idxStr)] = item;
            } else {
                draftConfig.achievers.push(item);
            }
            $("achieverModal").classList.remove("open");
            renderAchieversGrid();
            commitSave(idxStr !== "" ? "Achiever updated" : "Achiever added");
        });

        // Gallery Modal Submit
        $("adminGalleryFilter").addEventListener("change", renderGalleryAdminGrid);
        $("addMediaBtn").addEventListener("click", () => openMediaModal(null));
        $("mediaForm").addEventListener("submit", (e) => {
            e.preventDefault();
            const item = {
                id: "gal-" + Date.now().toString(36),
                type: $("mediaType").value,
                active: $("mediaActive").value === "true",
                caption: $("mediaCaption").value.trim(),
                src: $("mediaSrc").value.trim()
            };
            const idxStr = $("mediaEditIndex").value;
            if (idxStr !== "") {
                item.id = draftConfig.gallery[Number(idxStr)].id;
                draftConfig.gallery[Number(idxStr)] = item;
            } else {
                draftConfig.gallery.unshift(item);
            }
            $("mediaModal").classList.remove("open");
            renderGalleryAdminGrid();
            commitSave(idxStr !== "" ? "Media item updated" : "Media item added to gallery");
        });

        // Cloud Sync Buttons
        $("pushCloudBtn").addEventListener("click", async () => {
            try {
                collectFieldsIntoDraft();
                draftConfig = window.CrystalCMS.saveConfig(draftConfig);
                markDirty(false);
                const synced = await window.CrystalCMS.cloudPushConfig(draftConfig);
                if (synced) draftConfig = synced;
                refreshAllUI();
                if ($("syncStatusText")) $("syncStatusText").textContent = "Live on Firebase";
                showToast("Configuration & media synced to Firebase Cloud!");
            } catch (err) {
                showToast("Firestore push failed: " + (err.message || err), "error");
            }
        });

        $("pullCloudBtn").addEventListener("click", async () => {
            try {
                const cloudCfg = await window.CrystalCMS.cloudPullConfig();
                if (!cloudCfg) {
                    showToast("No saved configuration found in Firestore yet", "info");
                    return;
                }
                draftConfig = window.CrystalCMS.saveConfig(cloudCfg, { preserveTimestamp: true });
                refreshAllUI();
                showToast("Configuration pulled from Firestore!");
            } catch (err) {
                showToast("Firestore pull failed: " + (err.message || err), "error");
            }
        });

        $("pullCloudEnquiriesBtn").addEventListener("click", async () => {
            if (!window.CrystalCloudSync) {
                showToast("Run on http(s):// to sync cloud enquiries", "error");
                return;
            }
            try {
                const cloudList = await window.CrystalCloudSync.pullEnquiriesFromFirestore();
                const localList = window.CrystalCMS.getEnquiries();
                const existingIds = new Set(localList.map((x) => x.id));
                let added = 0;
                cloudList.forEach((item) => {
                    if (item.id && !existingIds.has(item.id)) {
                        localList.push(item);
                        added++;
                    }
                });
                window.CrystalCMS.saveEnquiries(localList);
                refreshKPIs();
                renderEnquiries();
                showToast("Synced cloud enquiries (" + added + " new)");
            } catch (err) {
                showToast("Could not sync enquiries: " + (err.message || err), "error");
            }
        });

        // JSON Export / Import / Reset
        $("exportJsonBtn").addEventListener("click", () => {
            collectFieldsIntoDraft();
            const payload = {
                exportedAt: new Date().toISOString(),
                config: draftConfig,
                enquiries: window.CrystalCMS.getEnquiries()
            };
            const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "crystal-chemistry-backup.json";
            a.click();
            URL.revokeObjectURL(url);
            showToast("Full backup JSON downloaded");
        });

        $("importJsonInput").addEventListener("change", function () {
            const file = this.files && this.files[0];
            if (!file) return;
            const reader = new FileReader();
            reader.onload = (ev) => {
                try {
                    const parsed = JSON.parse(ev.target.result);
                    const cfg = parsed.config || parsed;
                    draftConfig = window.CrystalCMS.saveConfig(cfg);
                    if (Array.isArray(parsed.enquiries)) {
                        window.CrystalCMS.saveEnquiries(parsed.enquiries);
                    }
                    refreshAllUI();
                    window.CrystalCMS.cloudPushConfig(draftConfig).catch(() => {});
                    showToast("Backup restored & synced!");
                } catch (err) {
                    showToast("Invalid JSON backup file", "error");
                }
            };
            reader.readAsText(file);
            this.value = "";
        });

        $("resetDefaultsBtn").addEventListener("click", () => {
            openConfirmDialog({
                title: "Reset to Factory Defaults",
                message: "Reset all website text, courses, achievers, and theme settings back to original defaults?",
                confirmLabel: "Reset",
                icon: "fa-rotate-left",
                onConfirm: () => {
                    draftConfig = window.CrystalCMS.resetConfig();
                    refreshAllUI();
                    window.CrystalCMS.cloudPushConfig(draftConfig).catch(() => {});
                    showToast("Restored factory defaults", "info");
                }
            });
        });

        $("updateAuthProfileBtn").addEventListener("click", () => {
            const name = $("adminProfileName").value.trim() || "Tutan Sir";
            const role = $("adminProfileRole").value.trim() || "Director & Principal";
            const newPass = $("adminNewPasscode").value.trim();
            const update = { adminName: name, role: role };
            if (newPass) {
                if (newPass.length < 4) {
                    showToast("Passcode must be at least 4 characters", "error");
                    return;
                }
                update.passcode = newPass;
            }
            window.CrystalCMS.setAuthConfig(update);
            $("adminNewPasscode").value = "";
            populateFormFields();
            showToast(newPass ? "Profile & executive passcode updated" : "Admin profile updated");
        });

        // Google Drive Storage Actions
        $("connectGdriveBtn").addEventListener("click", async () => {
            try {
                collectFieldsIntoDraft();
                draftConfig = window.CrystalCMS.saveConfig(draftConfig);
                markDirty(false);
                await window.CrystalDriveStorage.connect($("gdriveClientId").value.trim());
                updateGdriveStatusUI();
                showToast("Connected to Google Drive Storage!");
                await refreshGdriveFiles();
            } catch (err) {
                showToast(err.message || "Google Drive connection failed", "error");
            }
        });

        $("disconnectGdriveBtn").addEventListener("click", () => {
            if (window.CrystalDriveStorage) {
                window.CrystalDriveStorage.disconnect();
            }
            updateGdriveStatusUI();
            showToast("Disconnected from Google Drive", "info");
        });

        $("gdriveDirectFileInput").addEventListener("change", async function () {
            const file = this.files && this.files[0];
            if (!file) return;
            try {
                collectFieldsIntoDraft();
                await uploadFileUsingDrive(file, "File");
                await refreshGdriveFiles();
            } catch (err) {
                showToast(err.message || "Upload failed", "error");
            }
            this.value = "";
        });

        $("backupJsonGdriveBtn").addEventListener("click", async () => {
            try {
                if (!window.CrystalDriveStorage || !window.CrystalDriveStorage.isConnected()) {
                    showToast("Connect Google Drive first", "error");
                    return;
                }
                collectFieldsIntoDraft();
                draftConfig = window.CrystalCMS.saveConfig(draftConfig);
                markDirty(false);
                const opts = getDriveOptions();
                const payload = {
                    exportedAt: new Date().toISOString(),
                    config: draftConfig,
                    enquiries: window.CrystalCMS.getEnquiries()
                };
                await window.CrystalDriveStorage.uploadJsonBackup("crystal-chemistry-backup.json", payload, {
                    folderId: opts.folderId,
                    folderName: opts.folderName,
                    overwrite: true
                });
                showToast("Full site JSON backed up to Google Drive!");
                await refreshGdriveFiles();
            } catch (err) {
                showToast(err.message || "Google Drive backup failed", "error");
            }
        });

        $("refreshGdriveFilesBtn").addEventListener("click", async () => {
            try {
                if (!window.CrystalDriveStorage || !window.CrystalDriveStorage.isConnected()) {
                    showToast("Connect Google Drive first", "error");
                    return;
                }
                collectFieldsIntoDraft();
                const files = await refreshGdriveFiles();
                showToast("Loaded " + files.length + " file(s) from Google Drive", "info");
            } catch (err) {
                showToast(err.message || "Could not list Drive files", "error");
            }
        });

        // Live preview updates when pasting image URLs / Google Drive links
        [
            ["brandLogo", "brandLogoPreview"],
            ["heroImage", "heroImagePreview"],
            ["aboutImage", "aboutImagePreview"]
        ].forEach(([inputId, previewId]) => {
            const inp = $(inputId);
            const prev = $(previewId);
            if (inp && prev) {
                inp.addEventListener("input", () => {
                    prev.src = window.CrystalCMS.normalizeMediaUrl(inp.value, "image");
                });
            }
        });

        bindImageUploaders();
    }

    document.addEventListener("DOMContentLoaded", () => {
        applyOfficePalette();
        initNavigation();
        bindEvents();
        initAuth();
        // Re-check cloud bridge shortly after module script loads
        setTimeout(updateCloudStatusUI, 600);
    });
})();
