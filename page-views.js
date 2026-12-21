(() => {
    "use strict";

    // Preserve bookmarks to the former homepage section without counting the redirect.
    if (location.pathname === "/" || location.pathname === "/index.html") {
        function openReport() {
            if (location.hash !== "#visitors") return false;
            location.replace("visitors.html");
            return true;
        }
        if (openReport()) return;
        window.addEventListener("hashchange", openReport);
    }

    const preference = "portfolio.disableViews";
    const privateMode = navigator.globalPrivacyControl || navigator.doNotTrack === "1" || window.doNotTrack === "1";
    const choice = document.querySelector("#privacy-choice");
    function excluded() {
        return privateMode || localStorage.getItem(preference) === "yes";
    }

    if (choice) {
        const status = document.querySelector("#privacy-status");
        function unavailable() {
            choice.hidden = true;
            status.textContent = "This browser cannot save a preference. Use Do Not Track or Global Privacy Control to opt out.";
        }
        function describe() {
            try {
                const off = excluded();
                status.textContent = privateMode ? "Your browser’s privacy settings block page counting and city estimates."
                    : off ? "Page counting and city estimates are off for this browser."
                    : "Page counting and city estimates are on for this browser.";
                choice.hidden = Boolean(privateMode);
                choice.textContent = off ? "Allow future views from this browser"
                    : "Exclude future views from this browser";
            } catch {
                unavailable();
            }
        }
        choice.onclick = () => {
            try {
                if (excluded()) localStorage.removeItem(preference);
                else localStorage.setItem(preference, "yes");
                describe();
            } catch {
                unavailable();
            }
        };
        window.addEventListener("pageshow", describe);
        window.addEventListener("storage", describe);
        describe();
        return;
    }

    if (!document.currentScript.hasAttribute("data-count") || navigator.webdriver ||
        location.origin !== "https://guoqingzhangwade.github.io") return;

    const common = { credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store" };
    async function approximateCity() {
        const controller = new AbortController();
        const stop = () => controller.abort();
        const timer = setTimeout(stop, 1800);
        window.addEventListener("pagehide", stop, { once: true });
        try {
            const result = await fetch("https://get.geojs.io/v1/ip/geo.json", {
                ...common, signal: controller.signal
            });
            if (!result.ok) return;
            const { city, region, country_code, latitude, longitude, accuracy } = await result.json();
            if (!city || !/^[A-Z]{2}$/.test(country_code) || Number(accuracy) > 100) return;
            if ([latitude, longitude].some(n => n == null || !String(n).trim() || !Number.isFinite(Number(n)))) return;
            // Whitelist only the place name and a coarse grid point, never the raw response.
            return JSON.stringify({ country: country_code, city, region: region || "",
                lat10: Math.round(Number(latitude) * 10), lon10: Math.round(Number(longitude) * 10) });
        } catch {
            return; // A blocked or slow lookup still counts as a country-level view.
        } finally {
            clearTimeout(timer);
            window.removeEventListener("pagehide", stop);
        }
    }

    async function countView() {
        try {
            if (excluded()) return;
            const body = await approximateCity();
            if (excluded()) return;
            await fetch("https://guoqing-portfolio-views.musicalhost.chatgpt.site/view", {
                ...common, method: "POST", body, keepalive: true,
                signal: AbortSignal.timeout?.(10000)
            });
        } catch {
            // Skip counting when privacy settings or the counter are unavailable.
        }
    }

    if (document.visibilityState === "visible") {
        countView();
    } else {
        document.addEventListener("visibilitychange", function ready() {
            if (document.visibilityState !== "visible") return;
            document.removeEventListener("visibilitychange", ready);
            countView();
        });
    }
})();
