(async () => {
    "use strict";
    const panel = document.querySelector("#visitors");
    const status = panel.querySelector(".view-status");
    status.textContent = "Loading visitor statistics…";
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
        const groups = panel.querySelector(".view-group");
        const controls = panel.querySelector(".map-zoom");
        const paths = new Map();
        let map;
        if (svg) {
            svg.querySelectorAll("path").forEach(path => paths.set(path.id, path));
            geo.querySelector(".visitor-map").replaceChildren(svg);
            if (typeof makeCityMap === "function") {
                map = makeCityMap(svg, controls);
                controls.hidden = false;
            }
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
            const countries = entries.map(([code, views]) => ({ code, name: label(code), views }));
            const cities = (data.cities || []).map(c => ({
                name: [c.city, c.region !== c.city && c.region].filter(Boolean).join(", ") + " · " + c.country,
                code: c.country, lat: c.lat, lon: c.lon, views: period === "all" ? c.total : c.recent
            })).filter(p => p.views > 0).sort((a, b) => b.views - a.views || a.name.localeCompare(b.name));
            const cityButton = groups.querySelector('[data-group="cities"]');
            cityButton.textContent = "Cities (" + number.format(cities.length) + ")";
            cityButton.disabled = !cities.length;
            const hint = cities.length ? "Select a city to see its views and zoom in."
                : total ? "City estimates are unavailable for these views." : "No page views in this period.";
            const rows = new Map();
            let currentGroup;
            let active;
            function select(point, fromMap = false) {
                const group = point.lat == null ? "countries" : "cities";
                if (currentGroup !== group) showList(group);
                rows.get(active)?.removeAttribute("aria-current");
                paths.get(active?.code)?.classList.remove("selected");
                active = point;
                const row = rows.get(point);
                row.setAttribute("aria-current", "true");
                paths.get(point.code)?.classList.add("selected");
                map?.mark(group === "cities" ? point : null);
                caption.textContent = point.name + " · " + number.format(point.views)
                    + (point.views === 1 ? " page view" : " page views");
                if (fromMap) list.scrollTop = row.offsetTop - (list.clientHeight - row.offsetHeight) / 2;
            }

            function showList(group) {
                currentGroup = group;
                groups.querySelectorAll("button").forEach(button => {
                    button.setAttribute("aria-pressed", String(button.dataset.group === group));
                });
                rows.clear();
                list.replaceChildren();
                list.scrollTop = 0;
                for (const point of group === "cities" ? cities : countries) {
                    const item = document.createElement("li");
                    const row = document.createElement("button");
                    row.type = "button";
                    const value = document.createElement("strong");
                    value.textContent = number.format(point.views);
                    row.append(point.name, value);
                    item.append(row);
                    list.append(item);
                    rows.set(point, row);
                    row.onmouseenter = row.onfocus = () => select(point);
                    row.onclick = () => {
                        select(point);
                        if (group === "cities") map?.focus(point);
                    };
                }
            }

            groups.onclick = event => {
                const group = event.target.dataset.group;
                if (!group || group === currentGroup) return;
                paths.get(active?.code)?.classList.remove("selected");
                active = null;
                map?.mark(null);
                map?.reset();
                caption.textContent = hint;
                showList(group);
            };
            paths.forEach(path => {
                path.removeAttribute("fill");
                path.classList.remove("selected");
                path.onclick = path.onmouseenter = null;
            });
            for (const country of countries) {
                const path = paths.get(country.code);
                if (!path) continue;
                const weight = Math.log1p(country.views) / Math.log1p(known[0][1]);
                path.setAttribute("fill", "hsl(193 49% " + (64 - weight * 32) + "%)");
                path.onclick = () => select(country, true);
                path.onmouseenter = () => {
                    if (currentGroup === "countries") select(country, true);
                };
            }
            map?.draw(cities, point => select(point, true));
            caption.textContent = hint;
            showList(cities.length ? "cities" : "countries");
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
    }

    try {
        const map = loadMap().catch(() => null);
        const response = await fetch("https://guoqing-portfolio-views.musicalhost.chatgpt.site/stats", {
            credentials: "omit", referrerPolicy: "no-referrer", cache: "no-store",
            signal: AbortSignal.timeout?.(10000)
        });
        if (!response.ok) throw new Error("Statistics unavailable");
        showStats(await response.json(), await map);
    } catch {
        status.textContent = "Visitor statistics are temporarily unavailable.";
    }
})();
