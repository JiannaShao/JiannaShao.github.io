/* Starts the 3D room. Phones and tablets are sent to Fine Art before this
   runs (see the top of art.html), and so is anything that cannot draw 3D. */
const loader = window.siteLoader;
const canDraw = (() => {
    try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); }
    catch (e) { return false; }
})();
if (loader) loader.wait("gallery");
if (canDraw) import("./art.js?v=19");
else location.replace("art-portfolio.html");
