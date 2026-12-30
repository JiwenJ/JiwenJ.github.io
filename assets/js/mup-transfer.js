(() => {
    const panel = document.querySelector(".mup-transfer");
    if (!panel) return;
    const find = s => panel.querySelector(s);
    const svg = find("svg");
    const studyButtons = panel.querySelectorAll("[data-study]");
    const metric = find("[data-y]");
    const seed = find("select[data-seed]");
    const choices = find(".mt-buttons");
    const values = find(".mt-values");
    const source = find(".mt-source");
    let study, rates, series, selected;

    function load(name) {
        study = name;
        const width = study === "width";
        const table = find('table[data-values="' + name + '"]');
        const cells = row => Array.from(row.cells).slice(1).map(td => td.textContent);
        rates = cells(table.tHead.rows[0]);
        series = Array.from(table.tBodies[0].rows)
            .filter(row => width || row.dataset.seed === seed.value)
            .map(row => {
                const label = row.cells[0].textContent;
                const losses = cells(row).map(v => v === "–" ? null : Number(v));
                return {
                    label: width ? "宽度 " + label : label.split(" / ")[0] + "步",
                    losses,
                    best: Math.min(...losses.filter(v => v !== null))
                };
            });
        studyButtons.forEach(btn => btn.setAttribute("aria-pressed", btn.dataset.study === name));
        seed.hidden = width;
        find("[data-description]").textContent = width
            ? "GTGT · 16 层 · 2 万步 · 单个种子" : "MHMH · 宽度 2048";
        choices.replaceChildren(...rates.map((rate, i) => {
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = rate;
            button.setAttribute("aria-label", "基准学习率 " + rate);
            button.addEventListener("click", () => select(i));
            return button;
        }));
    }

    function select(i) {
        selected = i;
        Array.from(choices.children).forEach((btn, j) => btn.setAttribute("aria-pressed", j === i));
        const entries = series.map((s, j) => {
            const loss = s.losses[i];
            const box = document.createElement("div");
            box.style.setProperty("--series", "var(--mt-" + j + ")");
            const label = document.createElement("span");
            label.textContent = s.label;
            const value = document.createElement("strong");
            value.textContent = loss === null ? "未测" : loss.toFixed(3);
            const gap = document.createElement("small");
            gap.textContent = loss === null ? "–" : loss === s.best ? "网格最低" :
                "+" + (loss - s.best).toFixed(3) + " nat";
            box.append(label, value, gap);
            return box;
        });
        values.setAttribute("aria-label", "基准学习率 " + rates[i] + " 的验证损失及其与网格最低值的差");
        values.replaceChildren(...entries);
        draw();
    }

    function draw() {
        const w = svg.clientWidth;
        if (!w) return;
        const h = w < 440 ? 185 : 225;
        svg.setAttribute("viewBox", "0 0 " + w + " " + h);
        svg.replaceChildren();
        const element = (type, attrs) => {
            const el = document.createElementNS(svg.namespaceURI, type);
            for (const [key, value] of Object.entries(attrs)) el.setAttribute(key, value);
            svg.append(el);
            return el;
        };
        const shift = metric.value === "gap";
        const rows = series.map(s => s.losses.map(v => v === null ? null : v - (shift ? s.best : 0)));
        const points = rows.flat().filter(v => v !== null);
        const min = Math.min(...points), max = Math.max(...points);
        const step = [0.005, 0.01, 0.02, 0.025, 0.05, 0.1, 0.125, 0.2].find(d => 5 * d >= max - min);
        const low = Math.floor(min / step);
        const high = Math.ceil(max / step);
        const x = i => 45 + (w - 45) * (i + 0.5) / rates.length;
        const y = v => h - 12 - (h - 26) * (v / step - low) / (high - low);
        element("rect", {x: x(selected) - 15, y: 4, width: 30, height: h-5,
                         rx: 5, fill: "var(--mt-ink)", opacity: 0.09});
        for (let tick = low; tick <= high; tick++) {
            const at = y(tick * step);
            element("path", {d: "M45 " + at + "H" + w, stroke: "var(--mt-line)"});
            element("text", {x: 39, y: at + 4, "text-anchor": "end", fill: "currentColor"})
                .textContent = (tick * step).toFixed(step < 0.01 || step === 0.025 || step === 0.125 ? 3 : 2);
        }
        rows.forEach((row, j) => {
            const color = "var(--mt-" + j + ")";
            const path = row.map((v, i) => v === null ? "" :
                (i && row[i-1] !== null ? "L" : "M") + x(i) + "," + y(v)).join("");
            element("path", {d: path, stroke: color, "stroke-width": 2, fill: "none",
                             "stroke-dasharray": ["none", "6 3", "2 3"][j]});
            row.forEach((v, i) => {
                if (v === null) return;
                // Concentric rings keep coincident minima visible in the shifted plot.
                const ties = rows.slice(j + 1).filter(r => r[i] === v).length;
                element("circle", {cx: x(i), cy: y(v), r: (i === selected ? 5 : 3) + 3 * ties,
                    fill: i === selected ? color : "var(--mt-paper)", stroke: color, "stroke-width": 2});
            });
        });
    }

    source.open = false;
    find(".mt-controls").hidden = find(".mt-plot").hidden = false;
    studyButtons.forEach(btn => btn.addEventListener("click", () => {
        load(btn.dataset.study);
        select(rates.indexOf(study === "width" ? "1.0" : "1.5"));
    }));
    metric.addEventListener("change", draw);
    seed.addEventListener("change", () => { load(study); select(selected); });
    svg.addEventListener("click", event => {
        const bounds = svg.getBoundingClientRect();
        const fraction = (event.clientX - bounds.left - 45) / (bounds.width - 45);
        if (fraction >= 0 && fraction < 1) select(Math.floor(fraction * rates.length));
    });
    load("width");
    select(rates.indexOf("1.0"));
    if ("ResizeObserver" in window) new ResizeObserver(draw).observe(svg);
    else window.addEventListener("resize", draw);
})();
