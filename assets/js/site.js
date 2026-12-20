// Small scripts for the whole site, loaded as one external file so that the
// Content Security Policy (layouts/partials/head.html) needs no inline scripts.
// No cookies, no localStorage.

// Jump links on the same page: smooth scrolling unless the visitor prefers reduced motion.
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener("click", function (e) {
        const id = this.getAttribute("href").substr(1);
        const target = document.querySelector(`[id='${decodeURIComponent(id)}']`);
        if (!target) return;
        e.preventDefault();
        const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        target.scrollIntoView(reduce ? undefined : { behavior: "smooth" });
        // Move keyboard focus with the jump (e.g. "Skip to content"), except for "back to top".
        if (id !== "top") {
            if (!target.hasAttribute("tabindex")) target.setAttribute("tabindex", "-1");
            target.focus({ preventScroll: true });
        }
        if (id === "top") {
            history.replaceState(null, null, " ");
        } else {
            history.pushState(null, null, `#${id}`);
        }
    });
});

// "Back to top" button: shown after scrolling down a bit.
const topLink = document.getElementById("top-link");
if (topLink) {
    window.addEventListener("scroll", () => {
        const down = document.body.scrollTop > 800 || document.documentElement.scrollTop > 800;
        topLink.style.visibility = down ? "visible" : "hidden";
        topLink.style.opacity = down ? "1" : "0";
    }, { passive: true });
}

// Copy buttons for code blocks (only where a page has code blocks).
document.querySelectorAll("pre > code").forEach((codeblock) => {
    const container = codeblock.parentNode.parentNode;
    const button = document.createElement("button");
    button.classList.add("copy-code");
    button.textContent = "copy";
    const done = () => {
        button.textContent = "copied!";
        setTimeout(() => { button.textContent = "copy"; }, 2000);
    };
    button.addEventListener("click", () => {
        if ("clipboard" in navigator) {
            navigator.clipboard.writeText(codeblock.textContent);
            done();
            return;
        }
        const range = document.createRange();
        range.selectNodeContents(codeblock);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
        try { document.execCommand("copy"); done(); } catch (e) { }
        selection.removeRange(range);
    });
    if (container.classList.contains("highlight")) {
        container.appendChild(button);
    } else if (container.parentNode.firstChild == container) {
        // td containing line numbers
    } else if (codeblock.parentNode.parentNode.parentNode.parentNode.parentNode.nodeName == "TABLE") {
        codeblock.parentNode.parentNode.parentNode.parentNode.parentNode.appendChild(button);
    } else {
        codeblock.parentNode.appendChild(button);
    }
});
