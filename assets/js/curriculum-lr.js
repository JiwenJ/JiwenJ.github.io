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
