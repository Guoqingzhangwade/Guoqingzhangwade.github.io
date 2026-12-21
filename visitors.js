(() => {
    "use strict";
    const endpoint = "https://guoqing-portfolio-views.musicalhost.chatgpt.site";
    const live = location.origin === "https://guoqingzhangwade.github.io";
    const panel = document.querySelector("#visitors");
    if (!live) return;
    const count = !navigator.globalPrivacyControl && navigator.doNotTrack !== "1"
        && !navigator.webdriver;
    if (!panel && !count) return;

    const common = { credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store" };
    const number = new Intl.NumberFormat("en-US");
    const date = new Intl.DateTimeFormat("en-US", {
        timeZone: "UTC", month: "short", day: "numeric", year: "numeric"
    });
    const names = typeof Intl.DisplayNames === "function"
        ? new Intl.DisplayNames(["en"], { type: "region" }) : null;
    const label = code => code === "ZZ" ? "Unknown region" : names?.of(code) || code;

    async function loadMap() {
        const response = await fetch("images/visitor-world.svg", { signal: AbortSignal.timeout?.(10000) });
        if (!response.ok) throw new Error("Map unavailable");
        const svg = new DOMParser().parseFromString(await response.text(), "image/svg+xml").documentElement;
        if (svg.localName !== "svg") throw new Error("Invalid map");
        return document.importNode(svg, true);
    }

    function showStats(data, svg) {
        const geo = panel.querySelector(".visitor-geo");
        const caption = panel.querySelector(".map-caption");
        const list = panel.querySelector(".view-counts");
        const range = panel.querySelector(".view-range");
        const paths = new Map();
        if (svg) {
            svg.querySelectorAll("path").forEach(path => paths.set(path.id, path));
            geo.querySelector(".visitor-map").replaceChildren(svg);
        } else {
            geo.hidden = true;
        }

        if (data.since) {
            const history = panel.querySelector(".view-history");
            const today = Date.parse(data.today);
            const start = Math.max(Date.parse(data.since), today - 29 * 86400000);
            const peak = Math.max(1, ...Object.values(data.daily));
            for (let day = today; day >= start; day -= 86400000) {
                const iso = new Date(day).toISOString().slice(0, 10);
                const views = data.daily[iso] || 0;
                const row = document.createElement("li");
                const bar = document.createElement("span");
                bar.style.setProperty("--share", (100 * views / peak) + "%");
                row.append(date.format(day), bar, number.format(views));
                history.querySelector("ol").append(row);
            }
            history.hidden = false;
        }

        function draw(period) {
            range.querySelectorAll("button").forEach(button => {
                button.setAttribute("aria-pressed", String(button.dataset.period === period));
            });
            const entries = Object.entries(data[period])
                .filter(([code, n]) => /^[A-Z]{2}$/.test(code) && Number.isSafeInteger(n) && n > 0)
                .sort((a, b) => b[1] - a[1] || label(a[0]).localeCompare(label(b[0])));
            const total = entries.reduce((n, [, views]) => n + views, 0);
            const known = entries.filter(([code]) => code !== "ZZ");
            panel.querySelector("dt").textContent = period === "all" ? "Total page views" : "Page views";
            panel.querySelector("#view-total").textContent = number.format(total);
            panel.querySelector("#view-places").textContent = number.format(known.length);
            panel.querySelector("#view-dates").textContent = period === "all" && data.since
                ? "Since " + date.format(new Date(data.since)) : "Through " + date.format(new Date(data.today));
            list.replaceChildren();
            list.scrollTop = 0;
            svg?.querySelectorAll("circle").forEach(node => node.remove());
            paths.forEach(path => {
                path.removeAttribute("fill");
                path.classList.remove("selected");
                path.onclick = path.onmouseenter = null;
            });
            const hint = known.length ? "Select a region to see its page views."
                : total ? "No location data for these views." : "No page views in this period.";
            caption.textContent = hint;
            let active = null;

            function select(code, row, views) {
                if (active) {
                    active.row.removeAttribute("aria-current");
                    paths.get(active.code)?.classList.remove("selected");
                }
                active = { code, row };
                row.setAttribute("aria-current", "true");
                paths.get(code)?.classList.add("selected");
                caption.textContent = label(code) + " · " + number.format(views)
                    + (views === 1 ? " page view" : " page views");
            }

            for (const [code, views] of entries) {
                const item = document.createElement("li");
                const row = document.createElement("button");
                row.type = "button";
                const value = document.createElement("strong");
                value.textContent = number.format(views);
                row.append(label(code), value);
                item.append(row);
                list.append(item);
                const highlight = () => select(code, row, views);
                row.onclick = row.onmouseenter = row.onfocus = highlight;
                const path = paths.get(code);
                if (!path) continue;
                const weight = Math.log1p(views) / Math.log1p(known[0][1]);
                path.setAttribute("fill", "hsl(193 49% " + (64 - weight * 32) + "%)");
                const dot = document.createElementNS(svg.namespaceURI, "circle");
                dot.setAttribute("cx", path.dataset.x);
                dot.setAttribute("cy", path.dataset.y);
                dot.setAttribute("r", 5 + weight * 3);
                svg.append(dot);
                for (const shape of [path, dot]) {
                    shape.onclick = shape.onmouseenter = () => {
                        highlight();
                        list.scrollTop = item.offsetTop - (list.clientHeight - item.offsetHeight) / 2;
                    };
                }
            }
        }

        range.addEventListener("click", event => {
            const period = event.target.dataset.period;
            if (period === "recent" || period === "all") {
                draw(period);
            }
        });
        draw("all");
        panel.querySelector(".view-status").hidden = true;
        range.hidden = false;
        panel.querySelector(".visitor-content").hidden = false;

        // Resolve a direct link again once the map has expanded the document.
        if (location.hash === "#visitors" && panel.getBoundingClientRect().top > 84) {
            panel.scrollIntoView({ block: "start", behavior: "instant" });
        }
    }

    async function start() {
        if (panel) panel.hidden = false;
        const map = panel && loadMap().catch(() => null);
        try {
            const path = count ? (panel ? "/view?summary=1" : "/view") : "/stats";
            const response = await fetch(endpoint + path, {
                ...common, method: count ? "POST" : "GET", keepalive: true,
                signal: AbortSignal.timeout?.(10000)
            });
            if (!panel) return;
            if (!response.ok) throw new Error("Statistics unavailable");
            showStats(await response.json(), await map);
        } catch {
            if (panel) {
                panel.querySelector(".view-status").textContent = "Visitor statistics are temporarily unavailable.";
            }
        }
    }

    if (document.visibilityState === "visible") {
        start();
    } else {
        document.addEventListener("visibilitychange", function ready() {
            if (document.visibilityState !== "visible") return;
            document.removeEventListener("visibilitychange", ready);
            start();
        });
    }
})();
