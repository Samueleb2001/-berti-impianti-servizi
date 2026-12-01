/* =====================================================================
   INTRO "FULMINE" - BERTI | Impianti & Servizi
   Animazione di apertura della home: un fulmine colpisce la B del logo,
   lampo, il logo si accende e l'intro sparisce mostrando il sito.

   - E' tutta qui dentro: non modifica il resto del sito. Per toglierla
     basta cancellare la riga <script src="intro.js..."> in index.html.
   - Si vede una volta per visita (stessa scheda = non si ripete), solo dalle 8 alle 18.
   - Salta se: tocchi / scorri / premi un tasto, link con #sezione,
     "riduci movimento" attivo, sito in manutenzione o coming soon,
     motori di ricerca. Se qualcosa va storto non compare proprio.
   ===================================================================== */
(function () {
  "use strict";
  try {
    // ---- quando NON mostrarla ----
    if (typeof SITO_IN_MANUTENZIONE !== "undefined" && SITO_IN_MANUTENZIONE) return;
    if (typeof SITO_COMING_SOON !== "undefined" && SITO_COMING_SOON) return;
    // Solo di giorno (8:00-18:00, ora italiana): la sera chi apre il sito spesso ha un guasto e deve vedere subito "Chiama"
    var oraIt = Number(new Intl.DateTimeFormat("it-IT", { hour: "numeric", hour12: false, timeZone: "Europe/Rome" }).format(new Date()));
    if (!(oraIt >= 8 && oraIt < 18)) return;
    if (location.hash && location.hash.length > 1) return;
    if (/bot|crawl|spider|slurp|lighthouse|pagespeed|headless|preview/i.test(navigator.userAgent || "")) return;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!document.body || !document.body.animate || !window.requestAnimationFrame) return;
    try { if (sessionStorage.getItem("berti_intro") === "1") return; } catch (e) {}
  } catch (e) { return; }

  var LOGO = "images/logo-b-trasparente-v2.webp";   // 700x271, gia' usato dal sito
  // Punta alta del fulmine dentro la B, in proporzione al logo
  var BX = 104 / 700, BY = 88 / 271;
  var NS = "http://www.w3.org/2000/svg";

  // Lo stile e' in intro.css (collegato in index.html): il sito non permette stili scritti dentro le pagine
  var box = document.createElement("div");
  box.id = "bIntro";
  box.setAttribute("aria-hidden", "true");
  box.innerHTML =
    '<div class="bLuce"></div>' +
    '<div class="bLogo"><div class="bAlone"></div>' +
      '<img class="bSpento" src="' + LOGO + '" alt="" width="700" height="271">' +
      '<img class="bColore" src="' + LOGO + '" alt="" width="700" height="271">' +
    '</div>' +
    '<svg></svg><div class="bLampo"></div>' +
    '<button class="bSalta" type="button" tabindex="-1">Salta</button>';
  document.body.appendChild(box);
  // Se intro.css non e' arrivato, niente intro (meglio niente che una pagina in disordine)
  if (getComputedStyle(box).position !== "fixed") { box.parentNode.removeChild(box); return; }

  var logo = box.querySelector(".bLogo");
  var img = box.querySelector(".bSpento");
  var svg = box.querySelector("svg");
  var lampo = box.querySelector(".bLampo");
  var finito = false, timers = [];

  function dopo(ms, fn) { timers.push(setTimeout(fn, ms)); }

  function chiudi() {
    if (finito) return;
    finito = true;
    timers.forEach(clearTimeout);
    try { sessionStorage.setItem("berti_intro", "1"); } catch (e) {}
    box.classList.add("via");
    ["pointerdown", "wheel", "keydown", "touchmove"].forEach(function (ev) { removeEventListener(ev, chiudi, true); });
    setTimeout(function () {
      if (box.parentNode) box.parentNode.removeChild(box);
    }, 500);
  }

  // Qualsiasi interazione = salta subito
  ["pointerdown", "wheel", "keydown", "touchmove"].forEach(function (ev) { addEventListener(ev, chiudi, { capture: true, passive: true }); });

  function zigzag(x0, y0, x1, y1, passi, amp) {
    var p = [[x0, y0]];
    for (var i = 1; i < passi; i++) {
      var t = i / passi;
      p.push([x0 + (x1 - x0) * t + (Math.random() - .5) * amp * (1 - t * .6), y0 + (y1 - y0) * t + (Math.random() - .5) * amp * .25]);
    }
    p.push([x1, y1]);
    return p;
  }
  function linea(pts, colore, sp, alone) {
    var el = document.createElementNS(NS, "path");
    el.setAttribute("d", "M" + pts.map(function (q) { return q[0].toFixed(1) + " " + q[1].toFixed(1); }).join(" L"));
    el.setAttribute("stroke", colore);
    el.setAttribute("stroke-width", sp);
    el.setAttribute("pathLength", "1");
    el.style.strokeDasharray = "1";
    el.style.strokeDashoffset = "1";
    if (alone) el.style.filter = "drop-shadow(0 0 " + alone + "px #FFBE0B)";
    svg.appendChild(el);
    return el;
  }

  function colpo() {
    if (finito) return;
    var w = innerWidth, h = innerHeight, r = logo.getBoundingClientRect();
    var tx = r.left + r.width * BX, ty = r.top + r.height * BY;
    svg.setAttribute("viewBox", "0 0 " + w + " " + h);
    var sx = tx + (Math.random() * .3 + .1) * w * (Math.random() < .5 ? -1 : 1);
    var main = zigzag(sx, -20, tx, ty, 14, Math.min(w, 700) * .22);
    var tutte = [linea(main, "#FFBE0B", 9, 14), linea(main, "#fffbe8", 3)];
    [4, 8].forEach(function (k) {
      var o = main[k];
      var ramo = zigzag(o[0], o[1], o[0] + (Math.random() - .5) * w * .3, o[1] + h * .12 + Math.random() * h * .08, 5, 50);
      tutte.push(linea(ramo, "#FFBE0B", 3, 8), linea(ramo, "#fffbe8", 1.2));
    });
    tutte.forEach(function (el) { el.animate([{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 170, easing: "ease-in", fill: "forwards" }); });

    dopo(180, function () {
      lampo.animate([{ opacity: 0 }, { opacity: .85 }, { opacity: .15 }, { opacity: .6 }, { opacity: 0 }], { duration: 380, easing: "ease-out" });
      box.classList.add("colpito");
      logo.classList.add("bScossa");
      svg.animate([{ opacity: 1 }, { opacity: .2 }, { opacity: 1 }, { opacity: 0 }], { duration: 420, fill: "forwards" });
      dopo(420, function () { box.classList.add("acceso"); });
      dopo(1500, chiudi);   // logo acceso per un attimo, poi si vede il sito
    });
  }

  box.querySelector(".bSalta").addEventListener("click", chiudi);
  box.addEventListener("click", chiudi);

  // Parte solo quando il logo e' caricato; se tarda troppo, niente intro
  var partito = false;
  function parti() { if (partito || finito) return; partito = true; dopo(350, colpo); }
  if (img.complete && img.naturalWidth) parti();
  else { img.addEventListener("load", parti); img.addEventListener("error", chiudi); }
  dopo(1200, function () { if (!partito) chiudi(); });
  dopo(4000, chiudi);   // sicurezza: in ogni caso dopo 4 secondi si vede il sito
})();
