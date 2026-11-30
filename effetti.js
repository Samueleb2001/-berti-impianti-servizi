/* =====================================================================
   EFFETTI HOME - BERTI | Impianti & Servizi
   1) Fascia ad arco: scritta gialla su curva che scorre mentre scorri la pagina
   2) Icone servizi: si accendono (sfarfallio + alone) quando entrano nello schermo,
      poi galleggiano piano e si inclinano in 3D seguendo lo scroll (e il mouse sul PC).
   Tutto qui dentro + effetti.css. Per toglierli: cancellare le righe di effetti.* in index.html.
   Se JavaScript non parte, il sito resta com'era (icone normali, fascia semplice).
   ===================================================================== */
(function () {
  "use strict";
  var ridotto = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var NS = "http://www.w3.org/2000/svg";

  /* ---------------- 1) FASCIA AD ARCO ---------------- */
  var TESTO = "IMPRESA ABILITATA D.M. 37/08 • PRONTO INTERVENTO SERALE • IMPIANTI ELETTRICI • CASTEL SAN PIETRO • IMOLA • BOLOGNA • ";
  var band = document.getElementById("arcoBand");
  var tp = null, unita = 0, svg = null;

  function disegnaArco() {
    if (!band) return;
    var W = band.clientWidth, H = band.clientHeight;
    if (!W || !H) return;
    svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 " + W + " " + H);
    svg.setAttribute("aria-hidden", "true");
    svg.setAttribute("focusable", "false");
    var fondo = document.createElementNS(NS, "path");
    fondo.setAttribute("class", "arcoFondo");
    fondo.setAttribute("d", "M0 0 H" + W + " V" + (H * .32) + " Q" + (W / 2) + " " + (H * 1.34) + " 0 " + (H * .32) + " Z");
    var guida = document.createElementNS(NS, "path");
    guida.setAttribute("id", "arcoGuida");
    guida.setAttribute("fill", "none");
    guida.setAttribute("d", "M" + (-W * .15) + " " + (H * .02) + " Q" + (W / 2) + " " + (H * 1.02) + " " + (W * 1.15) + " " + (H * .02));
    // [v2] Bordi sfumati: la scritta entra e esce dissolvendosi, invece di essere tagliata di netto
    var defs = document.createElementNS(NS, "defs");
    var grad = document.createElementNS(NS, "linearGradient");
    grad.setAttribute("id", "arcoSfumaG");
    [["0", "#000"], [W < 700 ? ".3" : ".12", "#fff"], [W < 700 ? ".7" : ".88", "#fff"], ["1", "#000"]].forEach(function (st) {
      var s = document.createElementNS(NS, "stop");
      s.setAttribute("offset", st[0]); s.setAttribute("stop-color", st[1]);
      grad.appendChild(s);
    });
    var maschera = document.createElementNS(NS, "mask");
    maschera.setAttribute("id", "arcoSfuma");
    maschera.setAttribute("maskUnits", "userSpaceOnUse");
    maschera.setAttribute("x", "0"); maschera.setAttribute("y", "0");
    maschera.setAttribute("width", String(W)); maschera.setAttribute("height", String(H));
    var rett = document.createElementNS(NS, "rect");
    rett.setAttribute("width", String(W)); rett.setAttribute("height", String(H));
    rett.setAttribute("fill", "url(#arcoSfumaG)");
    maschera.appendChild(rett);
    defs.appendChild(grad); defs.appendChild(maschera);
    var testo = document.createElementNS(NS, "text");
    testo.setAttribute("class", "arcoTesto");
    var fs = Math.max(11, Math.min(H * .15, 20));
    testo.setAttribute("font-size", String(fs));
    tp = document.createElementNS(NS, "textPath");
    tp.setAttribute("href", "#arcoGuida");
    testo.appendChild(tp);
    svg.appendChild(defs); svg.appendChild(fondo); svg.appendChild(guida); svg.appendChild(testo);
    band.innerHTML = "";
    band.appendChild(svg);
    band.classList.add("arcoPronto");
    fermaFrasi();
    if (W < 700) {
      // [v5] Telefono: una frase alla volta, intera e centrata sull'arco, che cambia ogni ~2 secondi
      modoFrasi = true; unita = 0;
      testo.setAttribute("text-anchor", "middle");
      tp.setAttribute("startOffset", "50%");
      testoArco = testo; maxLargh = W * .84; fontBase = fs;
      mostraFrase(0, false);
      avviaFrasi();
    } else {
      // PC: scritta lunga che scorre seguendo lo scroll, con i bordi sfumati
      modoFrasi = false;
      testo.setAttribute("mask", "url(#arcoSfuma)");
      var ripeti = 8;
      tp.textContent = new Array(ripeti + 1).join(TESTO);
      try { unita = testo.getComputedTextLength() / ripeti; } catch (e) { unita = 0; }
      arcoCur = null; arcoUltimo = "";
      muoviArco(1);
    }
  }

  /* ---- Telefono: frasi a rotazione ---- */
  var FRASI = ["PRONTO INTERVENTO SERALE", "IMPRESA ABILITATA D.M. 37/08", "IMPIANTI ELETTRICI", "CASTEL SAN PIETRO \u2022 IMOLA \u2022 BOLOGNA"];
  var modoFrasi = false, testoArco = null, maxLargh = 0, fontBase = 14, iFrase = 0, timerFrasi = null, ioArco = null, arcoVisibile = true;
  function mostraFrase(i, sfuma) {
    if (!tp || !testoArco) return;
    iFrase = i % FRASI.length;
    var metti = function () {
      tp.textContent = FRASI[iFrase];
      testoArco.setAttribute("font-size", String(fontBase));
      try {   // se la frase e' troppo lunga per lo schermo, rimpicciolisce un po' la scritta
        var l = testoArco.getComputedTextLength();
        if (l > maxLargh) testoArco.setAttribute("font-size", (fontBase * maxLargh / l).toFixed(1));
      } catch (e) {}
    };
    if (!sfuma || ridotto || !testoArco.animate) { metti(); return; }
    var a = testoArco.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160, fill: "forwards" });
    a.onfinish = function () {
      metti();
      testoArco.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, fill: "forwards" });
    };
  }
  function avviaFrasi() {
    if ("IntersectionObserver" in window && !ioArco) {
      ioArco = new IntersectionObserver(function (v) { arcoVisibile = v[0].isIntersecting; }, { threshold: 0 });
      ioArco.observe(band);
    }
    timerFrasi = setInterval(function () {
      if (arcoVisibile && !document.hidden) mostraFrase(iFrase + 1, true);
    }, 1800);
  }
  function fermaFrasi() { if (timerFrasi) { clearInterval(timerFrasi); timerFrasi = null; } }
  // [v4] Movimento morbido: la scritta "insegue" lo scroll con un leggero ritardo, cosi' scorre fluida
  var arcoCur = null, arcoUltimo = "";
  function muoviArco(f) {
    if (!tp || !unita || ridotto || modoFrasi) return false;
    var r = band.getBoundingClientRect();
    if (r.bottom < -50 || r.top > innerHeight + 50) return false;   // fuori schermo: non lavora
    var t = window.scrollY * .45;
    if (arcoCur === null) arcoCur = t;
    arcoCur += (t - arcoCur) * f;
    var off = (-(arcoCur % unita) - unita).toFixed(1);
    if (off !== arcoUltimo) { tp.setAttribute("startOffset", off); arcoUltimo = off; }
    return Math.abs(t - arcoCur) > .3;
  }

  /* ---------------- 2) ICONE SERVIZI ---------------- */
  var carte = [], visibili = [];
  function preparaIcone() {
    if (ridotto || !("IntersectionObserver" in window)) return;
    carte = Array.prototype.slice.call(document.querySelectorAll("#serviceGrid .card"));
    if (!carte.length) return;
    document.documentElement.classList.add("fxIcone");
    var io = new IntersectionObserver(function (voci) {
      voci.forEach(function (v) {
        var c = v.target;
        if (v.isIntersecting) {
          if (v.intersectionRatio >= .45) c.classList.add("fxAcceso");
          if (visibili.indexOf(c) < 0) visibili.push(c);
        } else {
          var i = visibili.indexOf(c);
          if (i >= 0) visibili.splice(i, 1);
        }
      });
      inclina();
    }, { threshold: [0, .45] });
    carte.forEach(function (c) {
      io.observe(c);
      // Sul PC: inclinazione che segue il mouse sopra la scheda
      c.addEventListener("pointermove", function (e) {
        if (e.pointerType !== "mouse") return;
        var r = c.getBoundingClientRect();
        var img = c.querySelector(".icon img"); if (!img) return;
        img.style.setProperty("--fxY", (((e.clientX - r.left) / r.width - .5) * 24).toFixed(1) + "deg");
        img.style.setProperty("--fxX", (((e.clientY - r.top) / r.height - .5) * -24).toFixed(1) + "deg");
        c.dataset.fxMouse = "1";
      });
      c.addEventListener("pointerleave", function () { delete c.dataset.fxMouse; inclina(); });
    });
  }
  // Mentre scorri: le icone visibili si inclinano un po' (piu' sono lontane dal centro, piu' si inclinano)
  function inclina(f) {
    if (f === undefined) f = 1;
    var vh = window.innerHeight || 1, ancora = false;
    visibili.forEach(function (c) {
      if (c.dataset.fxMouse) return;
      var img = c.querySelector(".icon img"); if (!img) return;
      var r = c.getBoundingClientRect();
      var k = ((r.top + r.height / 2) - vh / 2) / vh;   // -0.5 .. 0.5
      var tx = k * -22, ty = k * 10;
      var cx = c._fxX === undefined ? tx : c._fxX, cy = c._fxY === undefined ? ty : c._fxY;
      cx += (tx - cx) * f; cy += (ty - cy) * f;
      c._fxX = cx; c._fxY = cy;
      img.style.setProperty("--fxX", cx.toFixed(2) + "deg");
      img.style.setProperty("--fxY", cy.toFixed(2) + "deg");
      if (Math.abs(tx - cx) > .05 || Math.abs(ty - cy) > .05) ancora = true;
    });
    return ancora;
  }

  /* ---------------- avvio ---------------- */
  var inAttesa = false;
  // Un solo ciclo di animazione: gira a ogni fotogramma dello schermo (60 o 120 Hz, lo decide il telefono)
  // solo finche' qualcosa si sta ancora muovendo, poi si ferma da solo.
  var prima = 0;
  function fotogramma(ora) {
    var dt = prima ? Math.min(ora - prima, 64) : 16.7;
    prima = ora;
    var f = 1 - Math.pow(1 - .16, dt / 16.7);   // stessa morbidezza a 60 e a 120 Hz
    var a = muoviArco(f), b = inclina(f);
    if (a || b) requestAnimationFrame(fotogramma);
    else { inAttesa = false; prima = 0; }
  }
  function alScroll() {
    if (inAttesa) return;
    inAttesa = true;
    requestAnimationFrame(fotogramma);
  }
  function avvia() {
    try { disegnaArco(); } catch (e) {}
    try { preparaIcone(); } catch (e) {}
    addEventListener("scroll", alScroll, { passive: true });
    var w = innerWidth;
    addEventListener("resize", function () { if (Math.abs(innerWidth - w) > 40) { w = innerWidth; try { disegnaArco(); } catch (e) {} } });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", avvia);
  else avvia();
})();
