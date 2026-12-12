// giscus owns GitHub sign-in, reactions and comment storage. Load it near the
// bottom of a post, or immediately on an OAuth return or a discussion link.
(() => {
    "use strict";

    const section = document.querySelector(".blog-discussion");
    if (!section) return;
    const container = section.querySelector(".giscus");
    const status = section.querySelector(".discussion-status");
    const retry = status.querySelector("button");
    const origin = "https://giscus.app";
    const theme = () => document.body.classList.contains("dark") ? "transparent_dark" : "light";
    const frame = () => container.querySelector("iframe.giscus-frame");
    let timeout;

    function setState(state) {
        clearTimeout(timeout);
        status.hidden = state === "ready";
        status.querySelector("[data-loading]").hidden = state !== "loading";
        status.querySelector("[data-failed]").hidden = retry.hidden = state !== "failed";
        container.hidden = state === "failed";
        if (state === "loading") timeout = setTimeout(() => setState("failed"), 20000);
    }

    function syncTheme() {
        frame()?.contentWindow?.postMessage({ giscus: { setConfig: { theme: theme() } } }, origin);
    }

    window.addEventListener("message", event => {
        if (event.origin !== origin || event.source !== frame()?.contentWindow) return;
        const data = event.data?.giscus;
        if (!data) return;
        // A thread is created only when the first visitor reacts or comments.
        if (data.error && !/Discussion not found|Bad credentials|State has expired|Invalid state value/i.test(data.error)) {
            setState("failed");
        } else if (data.resizeHeight > 0 && !container.hidden && !status.hidden) {
            setState("ready");
        }
    });

    function load() {
        setState("loading");
        const iframe = frame();
        if (iframe) {
            // Reuse the official client's message listener on a network retry.
            iframe.src = iframe.src;
            return;
        }
        const script = document.createElement("script");
        script.src = origin + "/client.js";
        script.async = true;
        script.crossOrigin = "anonymous";
        Object.assign(script.dataset, container.dataset, { theme: theme() });
        script.onload = () => {
            const widget = frame();
            if (!widget) return setState("failed");
            widget.title = section.querySelector("h2").textContent;
            widget.addEventListener("load", syncTheme);
        };
        script.onerror = () => setState("failed");
        section.append(script);
    }

    new MutationObserver(syncTheme).observe(document.body, { attributes: true, attributeFilter: ["class"] });
    retry.addEventListener("click", load);
    if (!("IntersectionObserver" in window) || new URLSearchParams(location.search).has("giscus") ||
        ["#comments", "#post-discussion", "#comment"].includes(location.hash)) {
        load();
    } else {
        const observer = new IntersectionObserver(entries => {
            if (!entries.some(entry => entry.isIntersecting)) return;
            observer.disconnect();
            load();
        }, { rootMargin: "600px 0px" });
        observer.observe(section);
    }
})();
