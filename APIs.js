/* ==========================================================
   ParkWings - APIs.js  (the "Features" file)
   Browser-API helpers used by index.html through window.PW_API
   ========================================================== */
(function () {
  const API = {};

  /* ---- 1. Notification API: shows a notification from the browser ---- */
  API.notify = async function (title, body) {
    if (!("Notification" in window)) return false;                 // browser has no support
    if (Notification.permission === "default") await Notification.requestPermission();
    if (Notification.permission !== "granted") return false;       // user said no
    new Notification(title, { body: body, icon: "favicon-64.png" });
    return true;
  };

  /* ---- 2. Web Storage API ----
     localStorage keeps data after the browser closes,
     sessionStorage keeps it only until the tab closes. */
  API.store = {
    get: function (key, fallback, session) {
      let raw;
      try { raw = (session ? sessionStorage : localStorage).getItem(key); }
      catch (error) {
        console.error("Could not read browser storage for " + key + ".", error);
        return fallback;
      }
      if (raw === null) return fallback;
      try { return JSON.parse(raw); }
      catch (error) {
        console.error("Stored browser data for " + key + " is invalid.", error);
        return fallback;
      }
    },
    set: function (key, value, session) {
      try { (session ? sessionStorage : localStorage).setItem(key, JSON.stringify(value)); return true; }
      catch (error) {
        console.error("Could not save browser storage for " + key + ".", error);
        return false;
      }
    }
  };

  /* ---- 3. Fetch API: GET and POST helpers ---- */
  API.EMAIL_ENDPOINT = "/send-booking-confirmation";
  API.CONTACT_ENDPOINT = "/send-contact-message";
  API.http = {
    get: async function (url) {
      const res = await fetch(url);
      if (!res.ok) throw new Error("Request failed (" + res.status + ")");
      return res.json();
    },
    post: async function (url, data) {
      const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data)
      });
      if (!res.ok) {
        if ((res.headers.get("content-type") || "").includes("application/json")) {
          const error = await res.json();
          if (error && typeof error.error === "string") throw new Error(error.error);
        }
        throw new Error("Request failed (" + res.status + ")");
      }
      return res.json();
    }
  };

  /* ---- 4. Clipboard API: copy and read text ---- */
  API.clipboard = {
    copy: async function (text) {
      try { await navigator.clipboard.writeText(text); return true; } catch (e) { return false; }
    },
    read: async function () {
      try { return await navigator.clipboard.readText(); } catch (e) { return null; }
    }
  };

  /* ---- 5. Network API: online / offline status ---- */
  API.network = {
    isOnline: function () { return navigator.onLine; },
    watch: function (callback) {                                   // callback(true | false)
      const on = function () { callback(true); }, off = function () { callback(false); };
      window.addEventListener("online", on);
      window.addEventListener("offline", off);
      return function () { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
    }
  };

  window.PW_API = API;
})();
