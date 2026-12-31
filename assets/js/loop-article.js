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

    const reader = document.querySelector("[data-loop-reader]");
    if (!reader) return;

    // Resolve the first occurrence in the article, even if the numbering changes.
    for (const link of reader.querySelectorAll(".lr-back")) {
        const ref = document.querySelector('a.citation[data-reference="' + link.dataset.ref + '"]');
        if (!ref) continue;
        link.setAttribute("href", "#" + ref.id);
        link.addEventListener("click", (event) => {
            // Let native fragment navigation handle history, :target and modified clicks.
            // The theme's general anchor handler otherwise scrolls before the note opens.
            event.stopImmediatePropagation();
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            const note = ref.closest("details");
            if (note) note.open = true;
        }, true);
    }

    const tools = reader.querySelector(".lr-tools");
    const search = tools.querySelector("input");
    const buttons = tools.querySelectorAll("button");
    const status = tools.querySelector("[role=status]");
    const normalize = (s) => s.toLowerCase().normalize("NFKC").replace(/[\s.·_–—-]+/g, "");
    const groups = Array.from(reader.querySelectorAll("details"), (topic) => {
        const title = topic.querySelector("strong").textContent;
        const entries = Array.from(topic.querySelectorAll("li"), (row) => {
            const source = row.querySelector(".lr-source");
            const text = normalize([title, source.textContent, source.title,
                row.querySelector(".lr-question").textContent, source.pathname].join(" "));
            return { row, text, guide: row.hasAttribute("data-guide"), extra: !!row.querySelector(".lr-extra") };
        });
        return { topic, entries, count: topic.querySelector(".lr-count") };
    });
    let scope = "all";
    let searching = false;
    function filter() {
        const terms = search.value.trim().split(/\s+/).map(normalize).filter(Boolean);
        let total = 0;
        for (const group of groups) {
            let n = 0;
            for (const item of group.entries) {
                item.row.hidden = (scope !== "all" && !item[scope]) ||
                    !terms.every((term) => item.text.includes(term));
                if (!item.row.hidden) n++;
            }
            group.topic.hidden = n === 0;
            group.count.textContent = n + " 项";
            if (!searching) group.expanded = group.topic.open;
            if (terms.length) group.topic.open = n > 0;
            else if (searching) group.topic.open = group.expanded;
            total += n;
        }
        searching = terms.length > 0;
        status.textContent = !total ? "没有匹配项。试试更短的关键词，或切换到「全部」。"
            : searching || scope !== "all" ? "找到 " + total + " 项" : "";
    }
    for (const button of buttons) {
        button.addEventListener("click", () => {
            scope = button.dataset.scope;
            for (const other of buttons) other.setAttribute("aria-pressed", String(other === button));
            filter();
        });
    }
    search.addEventListener("input", filter);
    tools.hidden = false;
    filter();
})();
