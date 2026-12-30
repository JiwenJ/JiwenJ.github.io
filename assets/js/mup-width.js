(() => {
    // Exact powers of two, including the half powers in the hidden-layer standard deviation.
    function factor(power) {
        const integer = 2 ** Math.floor(Math.abs(power));
        const magnitude = Number.isInteger(power) ? String(integer) : (integer === 1 ? "√2" : integer + "√2");
        if (power >= 0) return magnitude;
        return Number.isInteger(power) || integer === 1 ? "1/" + magnitude : "1/(" + magnitude + ")";
    }

    for (const figure of document.querySelectorAll(".mup-width")) {
        const options = figure.querySelector(".mw-options");
        if (!options.hidden) continue;
        const slider = figure.querySelector("input");
        const buttons = options.querySelectorAll("button");
        const cells = figure.querySelectorAll("td");
        let optimizer = "SGD";

        function render() {
            const width = 2 ** Number(slider.value);
            const shift = Math.log2(width / 64);
            slider.setAttribute("aria-valuetext", String(width));
            figure.querySelector("[data-width]").textContent = width;
            figure.querySelector("[data-ratio]").textContent = factor(shift);
            figure.querySelector("[data-optimizer]").textContent = optimizer;
            for (const button of buttons) {
                button.setAttribute("aria-pressed", String(button.textContent === optimizer));
            }
            for (const cell of cells) {
                const exponent = cell.dataset.init ?? cell.dataset[optimizer.toLowerCase()];
                const power = shift * Number(exponent);
                cell.style.setProperty("--power", power);
                cell.textContent = factor(power) + "×";
            }
            const message = optimizer === "SGD"
                ? "输入层学习率随宽度同比变化，隐藏层不变，读出层乘以宽度倍率的倒数。"
                : "输入层学习率不变，隐藏层和读出层都乘以宽度倍率的倒数。";
            figure.querySelector(".mw-summary").textContent = shift === 0
                ? "目标宽度与基准宽度相同，各层的初始化标准差和学习率都不变。"
                : message;
        }

        for (const button of buttons) {
            button.addEventListener("click", () => {
                optimizer = button.textContent;
                render();
            });
        }
        slider.addEventListener("input", render);
        render();
        options.hidden = slider.parentElement.hidden = false;
    }
})();
