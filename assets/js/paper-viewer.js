(() => {
    const viewer = document.querySelector(".paper-viewer");
    if (!viewer || typeof viewer.showModal !== "function") return;

    const figure = viewer.querySelector("img");
    const pane = viewer.querySelector(".figure-scroll");
    const size = viewer.querySelector(".figure-size");

    function updateControls() {
        // A small figure may already fit at native resolution on a large display.
        if (!viewer.open || viewer.classList.contains("actual-size")) return;
        size.hidden = figure.clientWidth >= figure.naturalWidth;
    }

    function setActualSize(actual) {
        viewer.classList.toggle("actual-size", actual);
        size.textContent = actual ? "Fit to screen" : "Actual size";
        pane.scrollLeft = pane.scrollTop = 0;
    }

    document.querySelectorAll("#publications .publication-image").forEach(link => {
        link.setAttribute("aria-haspopup", "dialog");
        link.addEventListener("click", event => {
            if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            figure.src = link.href;
            figure.alt = link.querySelector("img").alt;
            setActualSize(false);
            viewer.showModal();
            updateControls();
        });
    });

    figure.addEventListener("load", updateControls);
    window.addEventListener("resize", updateControls);
    size.addEventListener("click", () => {
        setActualSize(!viewer.classList.contains("actual-size"));
        updateControls();
    });
    viewer.querySelector(".figure-close").addEventListener("click", () => viewer.close());
    viewer.addEventListener("click", event => {
        if (event.target === viewer) viewer.close();
    });
})();
