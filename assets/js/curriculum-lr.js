(() => {
    const figure = document.querySelector(".curriculum-lr");
    if (!figure) return;
    const find = selector => figure.querySelector(selector);
    const order = find("[data-order]");
    const schedule = find("[data-schedule]");
    const slider = find("input");
    const percent = x => (100 * x).toFixed(1) + "%";
    const mixes = {
        uniform: { path: "M52 161H512", fraction: () => 0.1 },
        ramp: { path: "M52 177H420L512 17", fraction: t => Math.max(0, 5 * t - 4) },
        late: { path: "M52 177H466V17H512", fraction: t => t >= 0.9 ? 1 : 0 },
    };

    function draw() {
        const mix = mixes[order.value];
        const constant = schedule.value === "constant";
        const start = Number(slider.value) / 100;
        const rate = t => {
            if (constant || t <= start) return 1;
            const u = (t - start) / (1 - start);
            return 0.02 + 0.98 * (schedule.value === "linear" ? 1 - u : (1 + Math.cos(Math.PI * u)) / 2);
        };
        find(".cl-slider").hidden = constant;
        find("output").textContent = slider.value + "%";
        slider.setAttribute("aria-valuetext", slider.value + "%");
        find("[data-mix]").setAttribute("d", mix.path + "V177H52Z");
        find("[data-mix-line]").setAttribute("d", mix.path);
        let path = "M52 17";
        for (let i = 1; i <= 500; i++) {
            const t = i / 500;
            path += "L" + (52 + 460 * t).toFixed(2) + " " + (177 - 160 * rate(t)).toFixed(2);
        }
        find("[data-rate]").setAttribute("d", path);

        // Integrate over equal token intervals, independent of the SVG resolution.
        const n = 10000;
        let total = 0, target = 0, count = 0;
        for (let i = 0; i < n; i++) {
            const t = (i + 0.5) / n;
            const p = mix.fraction(t);
            const lr = rate(t);
            total += lr;
            target += lr * p;
            count += p;
        }
        find("[data-target]").textContent = percent(target / count);
        find("[data-all]").textContent = percent(total / n);
        const startText = constant ? "" : "，从 " + slider.value + "% 开始衰减";
        find("svg").setAttribute("aria-label", "随续训进度变化的目标数据占比与学习率。" +
            order.selectedOptions[0].text + "，" + schedule.selectedOptions[0].text + startText + "。");
    }

    find(".cl-controls").addEventListener("input", draw);
    draw();
    find(".cl-controls").hidden = false;
})();

(() => {
    const figure = document.querySelector(".joint-lr");
    if (!figure) return;
    const find = selector => figure.querySelector(selector);
    const grid = find(".joint-grid");
    const cells = [];
    const label = text => {
        const span = document.createElement("span");
        span.textContent = text;
        grid.append(span);
    };
    label("占比 ╲ LR");
    for (const rate of ["0.3 · B", "0.4", "0.5 · A"]) label(rate);
    for (let k = 2; k <= 5; k++) {
        label(k * 10 + "%");
        for (let j = 3; j <= 5; j++) {
            const counts = [2, k, 10 - k, 8];
            const rates = [5, j, 6 - j, 1];
            let x = 0;
            rates.forEach((lr, t) => { x += (lr / 10) * (counts[t] / 10 - x); });
            const loss = (1 - x) ** 2 / 2;
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = loss.toFixed(5);
            button.setAttribute("aria-label", "第二步目标占比 " + k * 10 + "%，LR " + j / 10 + "，损失 " + button.textContent);
            const cell = { k, j, counts, rates, loss, button };
            cells.push(cell);
            grid.append(button);
            button.addEventListener("click", () => select(cell));
        }
    }
    const initial = cells.find(c => c.k === 5 && c.j === 5);
    const best = values => values.reduce((a, b) => a.loss <= b.loss ? a : b);
    const low = best(cells).loss;
    const high = Math.max(...cells.map(c => c.loss));
    for (const c of cells) {
        const shade = 5 + 25 * (high - c.loss) / (high - low);
        c.button.style.setProperty("--shade", shade + "%");
    }
    let current;
    function select(cell, message) {
        current = cell;
        cells.forEach(c => c.button.setAttribute("aria-pressed", String(cell === c)));
        find("[data-data-path]").textContent = cell.counts.map(n => n * 10 + "%").join("  ·  ");
        find("[data-lr-path]").textContent = cell.rates.map(n => n / 10).join("  ·  ");
        find("[data-loss]").textContent = cell.loss.toFixed(9);
        find(".joint-feedback").textContent = message || "选中一个组合后，可以只改一个变量，或同时优化两者。";
    }
    for (const button of figure.querySelectorAll("[data-action]")) {
        button.addEventListener("click", () => {
            const action = button.dataset.action;
            if (action === "reset") return select(initial);
            const candidates = cells.filter(c => action === "both" ||
                (action === "data" ? c.j === current.j : c.k === current.k));
            const next = best(candidates);
            const scope = action === "both" ? "全部 12 个组合" : action === "data" ? "同一列" : "同一行";
            const result = current === next ? "里，当前组合已是最优。" :
                "里，最低损失比上次低 " + (current.loss - next.loss).toFixed(6) + "。";
            select(next, scope + result);
        });
    }
    select(initial);
    figure.hidden = false;
})();
