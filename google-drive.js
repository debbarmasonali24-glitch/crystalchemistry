/* =====================================================================
   CRYSTAL CHEMISTRY CLASSES — GOOGLE DRIVE STORAGE BRIDGE
   Connects Admin Panel & Site Media to Google Drive REST API v3
   using Google Identity Services (OAuth 2.0) in the browser.
   ===================================================================== */

(function (global) {
    "use strict";

    const GIS_SCRIPT_URL = "https://accounts.google.com/gsi/client";
    const DRIVE_API_BASE = "https://www.googleapis.com/drive/v3";
    const DRIVE_UPLOAD_BASE = "https://www.googleapis.com/upload/drive/v3";
    const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file";
    const TOKEN_STORAGE_KEY = "ccc_gdrive_token_v1";

    let gisLoadPromise = null;
    let tokenClient = null;
    let currentClientId = "";
    let tokenState = loadStoredToken();

    function loadStoredToken() {
        try {
            const raw = sessionStorage.getItem(TOKEN_STORAGE_KEY);
            if (!raw) return { accessToken: "", expiresAt: 0 };
            const parsed = JSON.parse(raw);
            if (parsed && parsed.accessToken && parsed.expiresAt > Date.now() + 15000) {
                return parsed;
            }
        } catch (err) {
            // Ignore malformed session token
        }
        return { accessToken: "", expiresAt: 0 };
    }

    function saveStoredToken(accessToken, expiresInSeconds) {
        const expiresAt = Date.now() + Math.max(60, Number(expiresInSeconds || 3600) - 60) * 1000;
        tokenState = { accessToken: accessToken, expiresAt: expiresAt };
        try {
            sessionStorage.setItem(TOKEN_STORAGE_KEY, JSON.stringify(tokenState));
        } catch (err) {
            // Ignore storage restrictions
        }
        return tokenState;
    }

    function clearStoredToken() {
        tokenState = { accessToken: "", expiresAt: 0 };
        try {
            sessionStorage.removeItem(TOKEN_STORAGE_KEY);
        } catch (err) {
            // Ignore
        }
    }

    function isHttpOrigin() {
        return global.location && /^https?:$/i.test(global.location.protocol);
    }

    function isConnected() {
        return Boolean(tokenState.accessToken && tokenState.expiresAt > Date.now() + 15000);
    }

    function getAccessToken() {
        if (!isConnected()) return "";
        return tokenState.accessToken;
    }

    function loadGISScript() {
        if (global.google && global.google.accounts && global.google.accounts.oauth2) {
            return Promise.resolve();
        }
        if (gisLoadPromise) return gisLoadPromise;

        gisLoadPromise = new Promise(function (resolve, reject) {
            const existing = document.querySelector('script[src="' + GIS_SCRIPT_URL + '"]');
            if (existing) {
                existing.addEventListener("load", resolve);
                existing.addEventListener("error", function () {
                    reject(new Error("Failed to load Google Identity Services script."));
                });
                return;
            }
            const script = document.createElement("script");
            script.src = GIS_SCRIPT_URL;
            script.async = true;
            script.defer = true;
            script.onload = function () { resolve(); };
            script.onerror = function () {
                gisLoadPromise = null;
                reject(new Error("Could not load Google Identity Services. Check your internet connection."));
            };
            document.head.appendChild(script);
        });

        return gisLoadPromise;
    }

    /* =========================================================
       GOOGLE DRIVE URL / ID HELPERS
       ========================================================= */
    function extractDriveId(input) {
        const val = String(input || "").trim();
        if (!val) return "";
        // Raw Drive ID (no slashes or spaces)
        if (/^[a-zA-Z0-9_-]{20,}$/.test(val)) return val;

        const patterns = [
            /\/file\/d\/([a-zA-Z0-9_-]+)/i,
            /\/folders\/([a-zA-Z0-9_-]+)/i,
            /[?&]id=([a-zA-Z0-9_-]+)/i,
            /lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/i
        ];
        for (let i = 0; i < patterns.length; i++) {
            const match = val.match(patterns[i]);
            if (match && match[1]) return match[1];
        }
        return "";
    }

    function buildDirectUrls(fileId) {
        return {
            directImageUrl: "https://drive.google.com/thumbnail?id=" + fileId + "&sz=w1600",
            directVideoUrl: "https://drive.google.com/uc?export=download&id=" + fileId,
            directDownloadUrl: "https://drive.google.com/uc?export=download&id=" + fileId,
            previewUrl: "https://drive.google.com/file/d/" + fileId + "/preview",
            viewUrl: "https://drive.google.com/file/d/" + fileId + "/view"
        };
    }

    function normalizeDriveUrl(url, kind) {
        const val = String(url || "").trim();
        if (!val) return val;
        if (!/drive\.google\.com|googleusercontent\.com/i.test(val)) return val;
        const id = extractDriveId(val);
        if (!id) return val;
        const urls = buildDirectUrls(id);
        if (kind === "video") return urls.directVideoUrl;
        if (kind === "download" || kind === "apk") return urls.directDownloadUrl;
        return urls.directImageUrl;
    }

    /* =========================================================
       AUTHENTICATION
       ========================================================= */
    async function connect(clientId, options) {
        const cleanId = String(clientId || "").trim();
        if (!cleanId) {
            throw new Error("Please enter your Google OAuth Client ID first.");
        }
        if (!isHttpOrigin()) {
            throw new Error("Google Drive OAuth requires serving the site over http:// or https:// (for example Live Server or Firebase Hosting).");
        }

        await loadGISScript();

        return new Promise(function (resolve, reject) {
            try {
                if (!tokenClient || currentClientId !== cleanId) {
                    currentClientId = cleanId;
                    tokenClient = global.google.accounts.oauth2.initTokenClient({
                        client_id: cleanId,
                        scope: DRIVE_SCOPE,
                        callback: function () {}
                    });
                }

                tokenClient.callback = function (resp) {
                    if (resp && resp.error) {
                        reject(new Error(resp.error_description || resp.error || "Google Drive sign-in failed."));
                        return;
                    }
                    if (!resp || !resp.access_token) {
                        reject(new Error("No access token returned by Google."));
                        return;
                    }
                    saveStoredToken(resp.access_token, resp.expires_in);
                    resolve(resp.access_token);
                };

                tokenClient.error_callback = function (err) {
                    reject(new Error((err && err.message) || "Google sign-in popup was closed or blocked."));
                };

                const promptMode = options && options.silent ? "" : "consent";
                tokenClient.requestAccessToken({ prompt: promptMode });
            } catch (err) {
                reject(err);
            }
        });
    }

    function disconnect() {
        const token = tokenState.accessToken;
        clearStoredToken();
        if (token && global.google && global.google.accounts && global.google.accounts.oauth2) {
            try {
                global.google.accounts.oauth2.revoke(token, function () {});
            } catch (err) {
                // Ignore revoke failure
            }
        }
    }

    /* =========================================================
       DRIVE API REQUEST HELPERS
       ========================================================= */
    async function driveFetch(url, options) {
        const token = getAccessToken();
        if (!token) {
            throw new Error("Google Drive is not connected. Click 'Connect Google Drive' first.");
        }
        const opts = Object.assign({}, options);
        const headers = new Headers(opts.headers || {});
        headers.set("Authorization", "Bearer " + token);
        opts.headers = headers;

        const res = await fetch(url, opts);
        if (res.status === 401) {
            clearStoredToken();
            throw new Error("Google Drive session expired. Please reconnect Google Drive.");
        }
        if (!res.ok) {
            let errMsg = "Google Drive API error (" + res.status + ")";
            try {
                const body = await res.json();
                if (body && body.error && body.error.message) {
                    errMsg = body.error.message;
                }
            } catch (e) {
                // Ignore parse error
            }
            throw new Error(errMsg);
        }
        if (res.status === 204) return null;
        const contentType = res.headers.get("content-type") || "";
        if (contentType.indexOf("application/json") !== -1) {
            return res.json();
        }
        return res.text();
    }

    async function ensureFolder(folderName, configuredFolderIdOrUrl) {
        const explicitId = extractDriveId(configuredFolderIdOrUrl);
        if (explicitId) {
            return explicitId;
        }

        const safeName = String(folderName || "Crystal Chemistry Classes Storage").trim();
        const q = "mimeType='application/vnd.google-apps.folder' and name='" +
            safeName.replace(/'/g, "\\'") + "' and trashed=false";

        const searchUrl = DRIVE_API_BASE + "/files?q=" + encodeURIComponent(q) + "&fields=files(id,name)&pageSize=1";
        const searchRes = await driveFetch(searchUrl, { method: "GET" });
        if (searchRes && Array.isArray(searchRes.files) && searchRes.files.length > 0) {
            return searchRes.files[0].id;
        }

        const created = await driveFetch(DRIVE_API_BASE + "/files?fields=id,name", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: safeName,
                mimeType: "application/vnd.google-apps.folder"
            })
        });
        return created.id;
    }

    async function makeFilePublic(fileId) {
        await driveFetch(DRIVE_API_BASE + "/files/" + encodeURIComponent(fileId) + "/permissions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                role: "reader",
                type: "anyone"
            })
        });
    }

    async function findFileByName(fileName, folderId) {
        const escaped = String(fileName || "").replace(/'/g, "\\'");
        let q = "name='" + escaped + "' and trashed=false";
        if (folderId) {
            q += " and '" + folderId + "' in parents";
        }
        const url = DRIVE_API_BASE + "/files?q=" + encodeURIComponent(q) + "&fields=files(id,name)&pageSize=1";
        const res = await driveFetch(url, { method: "GET" });
        return (res && res.files && res.files[0]) || null;
    }

    /* =========================================================
       FILE & BACKUP UPLOAD
       ========================================================= */
    function formatFileResult(fileMeta) {
        const urls = buildDirectUrls(fileMeta.id);
        return Object.assign({}, fileMeta, urls);
    }

    async function uploadMultipart(file, metadata, existingFileId) {
        const boundary = "-------cccDriveBoundary" + Date.now().toString(36);
        const metaPart = "--" + boundary + "\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n" +
            JSON.stringify(metadata) + "\r\n";
        const fileHeader = "--" + boundary + "\r\nContent-Type: " +
            (file.type || "application/octet-stream") + "\r\n\r\n";
        const endBoundary = "\r\n--" + boundary + "--";

        const bodyBlob = new Blob([metaPart, fileHeader, file, endBoundary]);

        const endpoint = existingFileId
            ? DRIVE_UPLOAD_BASE + "/files/" + encodeURIComponent(existingFileId) + "?uploadType=multipart&fields=id,name,mimeType,size,modifiedTime,webViewLink,webContentLink"
            : DRIVE_UPLOAD_BASE + "/files?uploadType=multipart&fields=id,name,mimeType,size,modifiedTime,webViewLink,webContentLink";

        return driveFetch(endpoint, {
            method: existingFileId ? "PATCH" : "POST",
            headers: {
                "Content-Type": "multipart/related; boundary=" + boundary
            },
            body: bodyBlob
        });
    }

    async function uploadResumable(file, metadata, onProgress) {
        const token = getAccessToken();
        if (!token) {
            throw new Error("Google Drive is not connected.");
        }

        const initRes = await fetch(
            DRIVE_UPLOAD_BASE + "/files?uploadType=resumable&fields=id,name,mimeType,size,modifiedTime,webViewLink,webContentLink",
            {
                method: "POST",
                headers: {
                    "Authorization": "Bearer " + token,
                    "Content-Type": "application/json; charset=UTF-8",
                    "X-Upload-Content-Type": file.type || "application/octet-stream",
                    "X-Upload-Content-Length": String(file.size)
                },
                body: JSON.stringify(metadata)
            }
        );

        if (initRes.status === 401) {
            clearStoredToken();
            throw new Error("Google Drive session expired. Please reconnect Google Drive.");
        }
        if (!initRes.ok) {
            throw new Error("Failed to start resumable upload (" + initRes.status + ").");
        }

        const uploadUrl = initRes.headers.get("Location");
        if (!uploadUrl) {
            throw new Error("Google Drive did not return an upload session URL.");
        }

        return new Promise(function (resolve, reject) {
            const xhr = new XMLHttpRequest();
            xhr.open("PUT", uploadUrl, true);
            xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");

            xhr.upload.onprogress = function (ev) {
                if (ev.lengthComputable && typeof onProgress === "function") {
                    onProgress(Math.round((ev.loaded / ev.total) * 100));
                }
            };

            xhr.onload = function () {
                if (xhr.status >= 200 && xhr.status < 300) {
                    try {
                        resolve(JSON.parse(xhr.responseText));
                    } catch (err) {
                        reject(new Error("Invalid response from Google Drive."));
                    }
                } else {
                    reject(new Error("Drive upload failed with status " + xhr.status));
                }
            };

            xhr.onerror = function () {
                reject(new Error("Network error while uploading to Google Drive."));
            };

            xhr.send(file);
        });
    }

    async function uploadFile(file, options) {
        const opts = options || {};
        if (!file) throw new Error("No file selected.");

        const folderId = await ensureFolder(opts.folderName, opts.folderId);
        const metadata = {
            name: opts.fileName || file.name,
            parents: [folderId]
        };

        let uploaded;
        // Use resumable upload for files over 4 MB (videos, APKs, large archives)
        if (file.size > 4 * 1024 * 1024) {
            uploaded = await uploadResumable(file, metadata, opts.onProgress);
        } else {
            uploaded = await uploadMultipart(file, metadata);
            if (typeof opts.onProgress === "function") opts.onProgress(100);
        }

        if (opts.makePublic !== false) {
            try {
                await makeFilePublic(uploaded.id);
            } catch (err) {
                // Non-fatal if organization policy blocks public sharing
                console.warn("CrystalDriveStorage: could not set public permission:", err);
            }
        }

        return formatFileResult(uploaded);
    }

    async function uploadJsonBackup(fileName, dataObj, options) {
        const opts = options || {};
        const name = fileName || "crystal-chemistry-backup.json";
        const folderId = await ensureFolder(opts.folderName, opts.folderId);
        const blob = new Blob([JSON.stringify(dataObj, null, 2)], { type: "application/json" });
        const fileObj = new File([blob], name, { type: "application/json" });

        let existing = null;
        if (opts.overwrite !== false) {
            existing = await findFileByName(name, folderId);
        }

        const metadata = existing
            ? { name: name }
            : { name: name, parents: [folderId] };

        const uploaded = await uploadMultipart(fileObj, metadata, existing ? existing.id : null);
        return formatFileResult(uploaded);
    }

    async function listFiles(options) {
        const opts = options || {};
        const folderId = await ensureFolder(opts.folderName, opts.folderId);
        const q = "'" + folderId + "' in parents and trashed=false";
        const url = DRIVE_API_BASE + "/files?q=" + encodeURIComponent(q) +
            "&orderBy=modifiedTime desc&pageSize=50&fields=files(id,name,mimeType,size,modifiedTime,webViewLink,webContentLink)";
        const res = await driveFetch(url, { method: "GET" });
        const files = (res && Array.isArray(res.files)) ? res.files : [];
        return {
            folderId: folderId,
            files: files.map(formatFileResult)
        };
    }

    async function downloadJsonFile(fileId) {
        const text = await driveFetch(DRIVE_API_BASE + "/files/" + encodeURIComponent(fileId) + "?alt=media", {
            method: "GET"
        });
        return typeof text === "string" ? JSON.parse(text) : text;
    }

    async function deleteFile(fileId) {
        await driveFetch(DRIVE_API_BASE + "/files/" + encodeURIComponent(fileId), {
            method: "DELETE"
        });
        return true;
    }

    global.CrystalDriveStorage = {
        DRIVE_SCOPE: DRIVE_SCOPE,
        isHttpOrigin: isHttpOrigin,
        isConnected: isConnected,
        getAccessToken: getAccessToken,
        connect: connect,
        disconnect: disconnect,
        extractDriveId: extractDriveId,
        normalizeDriveUrl: normalizeDriveUrl,
        ensureFolder: ensureFolder,
        makeFilePublic: makeFilePublic,
        uploadFile: uploadFile,
        uploadJsonBackup: uploadJsonBackup,
        listFiles: listFiles,
        downloadJsonFile: downloadJsonFile,
        deleteFile: deleteFile
    };
})(window);
