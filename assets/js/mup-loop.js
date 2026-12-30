(() => {
    for (const figure of document.querySelectorAll(".mup-loop")) {
        const find = key => figure.querySelector("[data-" + key + "]");
        const controls = figure.querySelector(".ml-controls");
        if (!controls.hidden) continue;
        const [depth, rounds] = controls.querySelectorAll("input");
        const presets = controls.querySelectorAll("button");
        const format = n => String(Number(n.toFixed(4)));

        function render() {
            const L = Number(depth.value);
            const R = Number(rounds.value);
            const total = L * R;
            const shape = L + " × " + R;
            const ratio = L / 12;
            const layerLR = 1 / Math.sqrt(ratio);
            find("depth").value = L;
            find("rounds-count").value = R;
            find("heading").textContent = find("shape").textContent = shape;
            find("total").textContent = total + " 层";
            find("residual").textContent = format(layerLR / R) + "×";
            find("lr").textContent = format(layerLR) + "×";
            find("structured").textContent = format(1 / (ratio * R)) + "×";
            for (const button of presets) {
                button.setAttribute("aria-pressed", String(total === 48 && R === Number(button.dataset.rounds)));
            }

            // A repeated gradient is one visit. Both strips use the same scale.
            const longest = Math.max(total, 48);
            const current = find("current");
            current.style.setProperty("--layers", L);
            current.style.width = 100 * total / longest + "%";
            find("fixed").style.width = 100 * 48 / longest + "%";
            for (const strip of [current, find("fixed")]) {
                strip.classList.toggle("ml-dense", longest > 64);
            }
            while (current.childElementCount < R) current.append(document.createElement("i"));
            while (current.childElementCount > R) current.lastElementChild.remove();

            if (total === 48) {
                find("summary").textContent = R === 1 ? "两列结构完全相同，倍率也相同。" :
                    "两种结构都执行 48 层。Loop-μP 的隐藏层学习率相差 " + format(Math.sqrt(R)) +
                    " 倍，Loo-P 的两项倍率均相同。";
            } else {
                find("summary").textContent = "右列执行 " + total + " 层。" +
                    (R === 1 ? "每层只用一次。" : "每层的权重用 " + R + " 次。") +
                    "固定独立层数再增加轮次，两种配方都会减小残差倍率，隐藏层学习率保持不变。";
            }
        }

        for (const button of presets) {
            button.addEventListener("click", () => {
                rounds.value = button.dataset.rounds;
                depth.value = 48 / Number(rounds.value);
                render();
            });
        }
        controls.addEventListener("input", render);
        render();
        controls.hidden = false;
    }
})();
