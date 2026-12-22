// One place for the Discord invite. Paste the link between the quotes and every
// Discord button on every page uses it; until then they lead to the Support page.
var DISCORD = "https://discord.gg/QUtsNJUvNV";

(function () {
  // Album Lists: light the step the share film is showing.
  var film = document.getElementById("lists-film");
  if (film) {
    var steps = document.querySelectorAll(".steps.live li");
    film.addEventListener("timeupdate", function () {
      var t = film.currentTime;
      steps.forEach(function (li) {
        li.classList.toggle("on", t >= +li.getAttribute("data-from") && t < +li.getAttribute("data-to"));
      });
    });
  }

  if (DISCORD) {
    document.querySelectorAll("[data-discord]").forEach(function (a) {
      a.href = DISCORD; a.target = "_blank"; a.rel = "noopener";
    });
  } else {
    document.querySelectorAll("[data-discord-soon]").forEach(function (el) { el.hidden = false; });
    document.querySelectorAll("[data-discord-live]").forEach(function (el) { el.hidden = true; });
  }

  // Videos with a light and a dark version, like the screenshots.
  var vids = document.querySelectorAll("video[data-themed]");
  if (vids.length && window.matchMedia) {
    var mq = window.matchMedia("(prefers-color-scheme: dark)");
    var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // A poster loads as its film comes near; the film when it is on screen, and it rests off screen.
    var pick = function () {
      vids.forEach(function (v) {
        if (!v._near) return;
        var base = "img/" + v.getAttribute("data-themed") + (mq.matches ? "-dark" : "");
        v.poster = base + "-poster.webp";
        if (!v._seen) return;
        if (v.currentSrc && v.currentSrc.indexOf(base + ".mp4") !== -1) return;
        v.muted = true; v.src = base + ".mp4"; v.load();
        if (still) { v.removeAttribute("autoplay"); v.controls = true; return; }
        if (v._held) { v.removeAttribute("autoplay"); return; }
        var p = v.play(); if (p && p.catch) p.catch(function () {});
      });
    };
    if ("IntersectionObserver" in window) {
      var near = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { if (e.isIntersecting) { e.target._near = true; near.unobserve(e.target); pick(); } });
      }, { rootMargin: "400px 0px" });
      var seen = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var v = e.target;
          if (e.isIntersecting) {
            if (!v._seen) { v._seen = v._near = true; pick(); }
            else if (!still && !v._held) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
          } else if (v._seen) { v.pause(); }
        });
      }, { threshold: 0.25 });
      vids.forEach(function (v) { near.observe(v); seen.observe(v); });
    } else { vids.forEach(function (v) { v._near = v._seen = true; }); pick(); }
    if (mq.addEventListener) mq.addEventListener("change", pick);
  }
})();

// Support email: fill in to show it on the Support page.
var SUPPORT_EMAIL = "support@cratemusicapp.com";
(function () {
  var row = document.querySelector("[data-email]");
  if (!row || !SUPPORT_EMAIL) return;
  row.hidden = false;
  document.getElementById("email").textContent = SUPPORT_EMAIL;
  document.getElementById("copy-email").addEventListener("click", function () {
    var b = this;
    var done = function () { b.textContent = "Copied"; setTimeout(function () { b.textContent = "Copy"; }, 1600); };
    if (navigator.clipboard) navigator.clipboard.writeText(SUPPORT_EMAIL).then(done, function () {});
  });
})();

// The Clerk's counter: a request slip shows the receipt for that request.
(function () {
  var slips = document.querySelectorAll(".slip[data-i]");
  if (!slips.length) return;
  var receipts = document.querySelectorAll(".receipt[data-i]");
  slips.forEach(function (s) {
    s.addEventListener("click", function () {
      slips.forEach(function (o) { o.setAttribute("aria-selected", o === s ? "true" : "false"); });
      receipts.forEach(function (r) { r.hidden = r.getAttribute("data-i") !== s.getAttribute("data-i"); });
      // On a phone the receipt sits under the slips: bring it into view.
      if (window.matchMedia("(max-width:900px)").matches) {
        var shown = document.querySelector('.receipt[data-i="' + s.getAttribute("data-i") + '"]');
        if (shown) shown.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  });
})();

// Every screenshot opens full size: click it, then click anywhere or press Esc.
// Pictures carry their dark copy, so the one shown is the one on the page.
(function () {
  var shots = [].filter.call(document.querySelectorAll("img"), function (img) {
    var w = parseInt(img.getAttribute("width") || "0", 10);
    return w >= 500 && !img.closest("#deck, .store-badge, .brand, a, button");
  });
  if (!shots.length) return;
  var box = document.createElement("div");
  box.className = "zoom"; box.hidden = true;
  box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("aria-label", "Screenshot, full size");
  var big = document.createElement("img"); big.alt = "";
  var close = document.createElement("button"); close.type = "button"; close.className = "zoom-close"; close.textContent = "Close";
  box.appendChild(big); box.appendChild(close); document.body.appendChild(box);
  var last = null;
  function open(img) {
    last = img; big.src = (img.currentSrc || img.src).replace(/small\/(.+)-\d+\.webp(\?.*)?$/, "$1." + (img.dataset.ext || "webp")); big.alt = img.alt || "";
    box.hidden = false; document.documentElement.classList.add("zoomed"); close.focus();
  }
  function shut() {
    box.hidden = true; document.documentElement.classList.remove("zoomed");
    if (last) { try { last.focus({ preventScroll: true }); } catch (e) {} }
  }
  shots.forEach(function (img) {
    img.classList.add("zoomable"); img.tabIndex = 0;
    img.setAttribute("role", "button");
    img.addEventListener("click", function () { open(img); });
    img.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(img); } });
  });
  box.addEventListener("click", shut);
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !box.hidden) shut(); });
})();

// Notes over the Crates film, and steps to click through it. Playing on its
// own, the film stops at each note long enough to read it; the last two notes
// come after it ends, while it rests on its final frame.
(function () {
  var v = document.getElementById("reel");
  if (!v) return;
  var notes = Array.prototype.slice.call(document.querySelectorAll(".reel-note"));
  var steps = Array.prototype.slice.call(document.querySelectorAll(".reel-step"));
  var play = document.querySelector(".reel-play");
  if (!notes.length) return;
  var timed = notes.filter(function (n) { return n.dataset.from != null; });
  var starts = timed.map(function (n) { return parseFloat(n.dataset.from); });
  var holdAt = timed.map(function (n) { return parseFloat(n.dataset.holdAt); });
  var holdFor = notes.map(function (n) { return (parseFloat(n.dataset.hold) || 6) * 1000; });
  var tail = 0, timer = null, holding = false, done = {};
  v.loop = false; v.removeAttribute("loop");
  var at = function () {
    if (tail) return timed.length + tail - 1;
    var t = v.currentTime || 0, i = 0;
    starts.forEach(function (s, k) { if (t >= s) i = k; });
    return i;
  };
  var going = function () { return !v._held && (!v.paused || holding || tail > 0); };
  var show = function () {
    var i = at();
    notes.forEach(function (n, k) { n.classList.toggle("on", k === i); });
    steps.forEach(function (b, k) { b.classList.toggle("on", k === i); b.setAttribute("aria-current", k === i ? "step" : "false"); });
    if (play) { var g = going(); play.textContent = g ? "\u275A\u275A" : "\u25B6"; play.setAttribute("aria-label", g ? "Pause" : "Play"); }
  };
  var resume = function () { var p = v.play(); if (p && p.catch) p.catch(function () {}); };
  var stopTimer = function () { clearTimeout(timer); timer = null; holding = false; };
  var restart = function () { tail = 0; done = {}; v.currentTime = 0; resume(); };
  var rest = function () {
    clearTimeout(timer);
    if (v._held) return;
    timer = setTimeout(function () {
      if (v._held) return;
      if (tail < notes.length - timed.length) { tail++; show(); rest(); } else restart();
    }, holdFor[timed.length + tail - 1]);
  };
  v.addEventListener("timeupdate", function () {
    if (v._held || holding || tail) return;
    var i = at();
    if (!done[i] && v.currentTime >= holdAt[i]) {
      done[i] = true; holding = true; v.pause(); show();
      timer = setTimeout(function () { holding = false; if (!v._held) resume(); show(); }, holdFor[i]);
    }
  });
  v.addEventListener("ended", function () { tail = 1; show(); rest(); });
  var go = function (i) {
    i = Math.max(0, Math.min(notes.length - 1, i));
    v._held = true; v.removeAttribute("autoplay"); stopTimer();
    v.pause();
    if (i >= timed.length) { tail = i - timed.length + 1; if (v.duration) v.currentTime = v.duration - 0.05; }
    else { tail = 0; v.currentTime = holdAt[i]; }
    show();
  };
  steps.forEach(function (b, k) { b.addEventListener("click", function () { go(k); }); });
  var prev = document.querySelector(".reel-prev"), next = document.querySelector(".reel-next");
  if (prev) prev.addEventListener("click", function () { go(at() - 1); });
  if (next) next.addEventListener("click", function () { go(at() + 1); });
  if (play) play.addEventListener("click", function () {
    if (going()) { v._held = true; stopTimer(); v.pause(); }
    else {
      v._held = false;
      if (tail) rest();
      else { done[at()] = true; resume(); }
    }
    show();
  });
  var box = v.closest("figure");
  if (box) box.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") { go(at() + 1); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { go(at() - 1); e.preventDefault(); }
  });
  ["seeked", "play", "pause"].forEach(function (ev) { v.addEventListener(ev, function () { if (ev === "play") tail = 0; show(); }); });
  v.addEventListener("timeupdate", show);
  show();
})();
