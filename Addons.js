/* ==========================================================
   ParkWings - Addons.js  (the "Fixations / Add-ons" file)
   Small site-wide fixes, exposed through window.PW_ADDONS
   ========================================================== */
(function () {
  const ADD = {};

  /* ---- Popup message box: ADD.toast("success" | "error" | "info", "text") ---- */
  ADD.toast = function (type, message) {
    const box = document.createElement("div");
    box.className = "pw-toast " + type;
    box.setAttribute("role", type === "error" ? "alert" : "status");   // errors are announced at once
    box.textContent = message;
    document.body.appendChild(box);
    setTimeout(function () { box.remove(); }, 4500);
  };

  /* ---- Per-page title and meta description (called on every route change) ---- */
  ADD.setMeta = function (title, description) {
    document.title = title + " | ParkWings";
    let tag = document.querySelector('meta[name="description"]');
    if (!tag) { tag = document.createElement("meta"); tag.name = "description"; document.head.appendChild(tag); }
    tag.content = description;
  };

  /* ---- Simple cookie banner: choice is remembered in localStorage ---- */
  ADD.cookieBanner = function () {
    let choice;
    try { choice = localStorage.getItem("pw_cookies"); }
    catch (error) { console.warn("Local storage is unavailable; the notice preference cannot be loaded.", error); }
    if (choice) return;
    const bar = document.createElement("div");
    bar.className = "pw-cookie";
    bar.innerHTML = "<p>We use local storage to remember booking requests, feedback and your notice preference.</p>" +
                    '<button class="btn light" type="button">Got it</button>';
    bar.querySelector("button").addEventListener("click", function () {
      try { localStorage.setItem("pw_cookies", "accepted"); }
      catch (error) { console.warn("Local storage is unavailable; the notice preference cannot be saved.", error); }
      bar.remove();
    });
    document.body.appendChild(bar);
  };

  /* ---- Back-to-top button (appears after 400px of scrolling) ---- */
  ADD.backToTop = function () {
    const btn = document.createElement("button");
    btn.className = "pw-top"; btn.type = "button"; btn.setAttribute("aria-label", "Back to top"); btn.textContent = "\u2191";
    btn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    document.body.appendChild(btn);
    return btn;
  };

  /* ---- Scrolling side bar: thin rail on the right that fills as you scroll ---- */
  ADD.scrollRail = function () {
    const rail = document.createElement("div");
    rail.className = "pw-rail"; rail.setAttribute("aria-hidden", "true");
    rail.innerHTML = "<i></i>";
    document.body.appendChild(rail);
    return rail.firstChild;
  };

  /* ---- Lazy loading: any image missing the attribute is lazy by default ---- */
  ADD.lazyImages = function () {
    document.querySelectorAll("img:not([loading])").forEach(function (img) { img.loading = "lazy"; });
  };

  /* ---- Runs once: wires the scroll-driven pieces together ---- */
  ADD.init = function () {
    ADD.cookieBanner();
    const top = ADD.backToTop(), fill = ADD.scrollRail();
    function onScroll() {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      fill.style.height = (max > 0 ? (window.scrollY / max) * 100 : 0) + "%";
      top.classList.toggle("show", window.scrollY > 400);
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    new MutationObserver(ADD.lazyImages).observe(document.body, { childList: true, subtree: true });
  };

  window.PW_ADDONS = ADD;
})();
