// Both figures are fully readable without JavaScript. Only switch published panels.
(() => {
    for (const figure of document.querySelectorAll("[data-loop-switch]")) {
        const controls = figure.querySelector(".lf-options");
        const buttons = Array.from(controls.querySelectorAll("button"));
        const panels = Array.from(figure.querySelectorAll("[data-loop-panel]"));
        if (!buttons.length || buttons.length !== panels.length) continue;

        function show(selected) {
            for (const button of buttons) {
                button.setAttribute("aria-pressed", String(button === selected));
            }
            for (const panel of panels) {
                panel.hidden = selected.getAttribute("aria-controls") !== panel.id;
            }
        }

        for (const button of buttons) button.addEventListener("click", () => show(button));
        show(buttons[0]);
        controls.hidden = false;
    }
})();
