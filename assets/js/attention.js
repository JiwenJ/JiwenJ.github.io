(() => {
    "use strict";

    const select = (root, query) => root.querySelector(query);
    const all = (root, query) => Array.from(root.querySelectorAll(query));
    const number = (n, digits = 2) => n.toLocaleString("en-US", {maximumFractionDigits: digits});
    const size = bytes => number(bytes / (1024 * 1024), 3) + " MiB";

    function setupCache(figure) {
        const length = select(figure, "[name=length]");
        const width = select(figure, "[name=width]");
        const rows = all(figure, ".at-bar-row");
        function render() {
            const t = Number(length.value);
            const k = Math.min(2048, t);
            const stored = t * Number(width.value);
            const read = k * Number(width.value);
            const index = t * 132;
            const scale = 100 / (stored + index);
            for (const [i, main] of [stored, read].entries()) {
                const bars = all(rows[i], "i");
                bars[0].style.width = main * scale + "%";
                bars[1].style.width = index * scale + "%";
                select(rows[i], "strong").textContent = size(main + index);
                select(rows[i], ".at-detail").textContent = size(main) + " 主 KV ＋ " + size(index) + " 索引";
            }
            select(figure, ".at-result").textContent = t / 1024 + "K 下，主分支选中 " +
                number(100 * k / t) + "% 的位置，索引占单步读取量的 " + number(100 * index / (index + read), 1) + "%。";
        }
        figure.addEventListener("change", render);
        render();
    }

    function setupSelection(figure) {
        const start = select(figure, "[name=start]");
        const stride = select(figure, "[name=stride]");
        const rows = all(figure, ".at-selection-row");
        const weights = [64, 48, 32, 16];
        const positions = Array.from({length: 32}, (_, i) => i);
        function render() {
            const first = Number(start.value) - 1;
            const important = weights.map((_, i) => first + i * Number(stride.value));
            const scores = positions.map(i => weights[important.indexOf(i)] || 1);
            const sum = ids => ids.reduce((total, i) => total + scores[i], 0);
            const total = sum(positions);
            const tokens = positions.slice().sort((a, b) => scores[b] - scores[a] || b - a).slice(0, 8);
            // Reserve the last block, then take the best of the other seven.
            const blocks = Array.from({length: 7}, (_, i) => positions.slice(i * 4, i * 4 + 4));
            const peak = block => Math.max(...block.map(i => scores[i]));
            const best = blocks.reduce((a, b) => peak(b) >= peak(a) ? b : a);
            const grouped = best.concat(positions.slice(-4));
            const selections = [tokens, grouped, positions.slice(-8)];
            for (const [i, selected] of selections.entries()) {
                const kept = sum(selected);
                select(rows[i], "strong").textContent = kept + " / " + total + " · " +
                    (100 * kept / total).toFixed(1) + "%";
                all(rows[i], "i").forEach((cell, j) => {
                    cell.classList.toggle("at-read", selected.includes(j));
                    cell.toggleAttribute("data-important", important.includes(j));
                });
            }
            const hits = important.filter(j => grouped.includes(j)).length;
            select(figure, "output").textContent = first + 1;
            select(figure, ".at-result").textContent = "重要位置在第 " + important.map(i => i + 1).join("、") +
                " 格。按块读取命中其中 " + hits + " 格。";
        }
        figure.addEventListener("input", render);
        render();
    }

    function setupYoco(figure) {
        const buttons = all(figure, "[data-task]");
        for (const button of buttons) {
            button.addEventListener("click", () => {
                const full = button.dataset.task === "all";
                for (const item of buttons) item.setAttribute("aria-pressed", String(item === button));
                figure.classList.toggle("at-all", full);
                select(figure, ".at-result").textContent = full
                    ? "逐位置打分时，每一列都要输出。下半段和上半段各算 32 格，共 64 格。"
                    : "只预测下一词时，下半段算 32 格，上半段只算末列 4 格，共 36 格。";
            });
        }
    }

    function setupLayers(figure) {
        const layers = all(figure, "[data-mode]");
        const values = all(figure, ".at-sources b");
        let writer = 0, indexer = 0;
        // Follow the owners in depth order. Reindex changes only the index owner.
        const sources = layers.map((item, i) => {
            const mode = item.dataset.mode;
            if (mode === "Full") writer = i + 1;
            if (mode === "Full" || mode === "Reindex") indexer = i + 1;
            return {mode, writer, indexer};
        });
        function render() {
            const layer = Number(select(figure, "input:checked").value);
            const info = sources[layer - 1];
            const label = source => source ? "第 " + source + " 层" : "无";
            values[0].textContent = layer + " · " + info.mode;
            values[1].textContent = label(info.writer);
            values[2].textContent = label(info.indexer);
            const descriptions = {
                SWA: "这一层只读本层的局部窗口，不写全局 KV，也不做全局检索。",
                Full: layer <= 20
                    ? "每两个位置压成一条全局 KV。本层为 65,536 条记录打分，选出 512 条。"
                    : "从编码器末端写入全局 KV，扫描 131,072 个位置。选出 512 条，并为后续重选建立候选池。",
                Reindex: "沿用第 " + info.writer + " 层的全局 KV，用自己的索引 query 从 16,384 个候选位置中重选 512 个。",
                Reuse: "直接使用第 " + info.indexer + " 层的 512 个位置。本层用自己的主 query 重新计算注意力。"
            };
            select(figure, ".at-result").textContent = descriptions[info.mode];
        }
        for (const input of all(figure, "input")) input.disabled = false;
        figure.addEventListener("change", render);
        render();
    }

    for (const [id, setup] of Object.entries({
        cache: setupCache, selection: setupSelection, yoco: setupYoco, layers: setupLayers
    })) {
        const figure = document.getElementById("attn-" + id);
        if (figure) {
            setup(figure);
            figure.classList.add("at-ready");
        }
    }
})();
