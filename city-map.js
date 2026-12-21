// WGS84 degrees → Equal Earth (EPSG:8857) on world.svg's 1000 × 460 viewBox.
function projectCity(latitude, longitude) {
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude) ||
        Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
    const rad = Math.PI / 180, e = 0.08181919084262149;
    const q = s => (1 - e * e) * (s / (1 - e * e * s * s) + Math.atanh(e * s) / e);
    const qp = q(1), m = Math.sqrt(3) / 2;
    const scale = 6378137 * Math.sqrt(qp / 2) * 490 / 17243959;
    const t = Math.asin(m * q(Math.sin(latitude * rad)) / qp);
    const t2 = t * t, t6 = t2 * t2 * t2;
    const a = 1.340264, b = -0.081106, c = 0.000893, d = 0.003796;
    const x = longitude * rad * Math.cos(t) / (m * (a + 3*b*t2 + t6*(7*c + 9*d*t2)));
    const y = t * (a + b*t2 + t6*(c + d*t2));
    return [500 + scale * x, 248 - scale * y];
}

// points are already aggregated by city. Keep the same objects when calling mark/focus.
function makeCityMap(svg, controls) {
    const clamp = (n, min, max) => Math.min(max, Math.max(min, n));
    const project = p => projectCity(p.lat, p.lon);
    const element = (tag, parent, cls) => {
        const node = document.createElementNS(svg.namespaceURI, tag);
        node.setAttribute("class", cls);
        parent.append(node);
        return node;
    };
    const lines = element("g", svg, "city-lines");
    const dots = element("g", svg, "city-dots");
    const button = action => controls.querySelector('[data-zoom="' + action + '"]');
    const markers = new Map();
    let zoom = 1, cx = 500, cy = 230, active = null, drag = null;

    // Try the true position first, then the nearest free spot in concentric rings.
    // Distances are CSS pixels so pins stay legible on phones and at every zoom.
    function layout() {
        const width = svg.getBoundingClientRect().width;
        if (!width) return; // ResizeObserver runs when the hidden panel opens.
        const px = width * zoom / 1000, height = width * .46;
        const left = cx - 500 / zoom, top = cy - 230 / zoom;
        const used = [], gap = 12;
        for (const { x, y, dot, line } of markers.values()) {
            const u = (x - left) * px, v = (y - top) * px;
            const visible = u >= 0 && u <= width && v >= 0 && v <= height;
            dot.style.display = visible ? "" : "none";
            line.style.display = "none";
            if (!visible) continue;
            let a = clamp(u, 6, width - 6), b = clamp(v, 6, height - 6);
            const near = used.find(([i,j]) => Math.hypot(a-i, b-j) < gap);
            if (near) {
                const bearing = Math.atan2(b - near[1], a - near[0]);
                search: for (let ring = 1; ring <= 12; ring++) {
                    for (let k = 0; k < 6 * ring; k++) {
                        const angle = bearing + k * Math.PI / (3 * ring);
                        const i = u + 13 * ring * Math.cos(angle);
                        const j = v + 13 * ring * Math.sin(angle);
                        if (i < 6 || i > width - 6 || j < 6 || j > height - 6) continue;
                        if (used.some(([s,t]) => (i-s)**2 + (j-t)**2 < gap**2)) continue;
                        a = i; b = j;
                        break search;
                    }
                }
            }
            used.push([a,b]);
            const dx = left + a / px, dy = top + b / px;
            dot.setAttribute("cx", dx);
            dot.setAttribute("cy", dy);
            dot.setAttribute("r", 4.6 / px);
            if (Math.hypot(a-u, b-v) > 5) {
                line.style.display = "";
                line.setAttribute("x2", dx);
                line.setAttribute("y2", dy);
            }
        }
    }

    function view(level, x = cx, y = cy) {
        zoom = clamp(level, 1, 16);
        cx = clamp(x, 500 / zoom, 1000 - 500 / zoom);
        cy = clamp(y, 230 / zoom, 460 - 230 / zoom);
        svg.setAttribute("viewBox", [cx-500/zoom, cy-230/zoom, 1000/zoom, 460/zoom].join(" "));
        svg.classList.toggle("zoomed", zoom > 1);
        button("in").disabled = zoom === 16;
        button("out").disabled = button("reset").disabled = zoom === 1;
        layout();
    }
    function mark(point) {
        markers.get(active)?.dot.classList.remove("selected");
        markers.get(point)?.dot.classList.add("selected");
        active = point;
    }
    function focus(point) {
        const pin = markers.get(point);
        if (pin) view(Math.max(zoom, 8), pin.x, pin.y);
    }
    function reset() { view(1); }
    function draw(points, onSelect) {
        dots.replaceChildren();
        lines.replaceChildren();
        markers.clear();
        active = null;
        for (const point of points) {
            const location = project(point);
            if (!location) continue;
            const [x,y] = location;
            const line = element("line", lines, "city-leader");
            line.setAttribute("x1", x);
            line.setAttribute("y1", y);
            const dot = element("circle", dots, "city-dot");
            const label = point.name + " · " + point.views.toLocaleString("en-US") +
                (point.views === 1 ? " page view" : " page views");
            dot.setAttribute("aria-label", label);
            element("title", dot, "city-title").textContent = label;
            dot.onmouseenter = () => { if (!drag) onSelect(point); };
            dot.onclick = () => { onSelect(point); focus(point); };
            markers.set(point, { x, y, dot, line });
        }
        reset();
    }
    button("in").onclick = () => view(zoom * 2);
    button("out").onclick = () => view(zoom / 2);
    button("reset").onclick = reset;
    svg.addEventListener("pointerdown", e => {
        if (zoom > 1 && e.isPrimary && e.button === 0) {
            drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cx, cy };
        }
    });
    svg.addEventListener("pointermove", e => {
        if (!drag || e.pointerId !== drag.id) return;
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) < 4) return;
        if (!drag.moved) svg.setPointerCapture(e.pointerId);
        drag.moved = true;
        const units = 1000 / (zoom * svg.getBoundingClientRect().width);
        view(zoom, drag.cx - dx * units, drag.cy - dy * units);
    });
    const end = e => { if (drag?.id === e.pointerId) drag = null; };
    window.addEventListener("pointerup", end);
    window.addEventListener("pointercancel", end);
    new ResizeObserver(layout).observe(svg);
    return { draw, focus, reset, mark };
}
