/* ==================================================================
   Juegos de Lumi · piezas comunes de «El salto de la rana»,
   «Enciende a Lumi» y «Palabras revueltas» (prekínder a 8.º)
   ------------------------------------------------------------------
   Dirección:  rana.html?grado=3            (inglés, como todo Lumi)
               rana.html?grado=3&lang=es    (español: hasta 4.º grado)
               rana.html?grado=6&ayuda=es   (5.º a 8.º: inglés con la
                                              ayuda en español encendida)
               …&sinayuda                   (5.º a 8.º: sin el botón de ayuda)
   Sin ?grado, el juego pregunta el grado al empezar.
   Filosofía de Lumi: ante un error, una pista para que el niño
   trabaje la respuesta, no la respuesta; al final se elogia la
   estrategia; nada se guarda ni se envía.
   José M. Fernández · Licencia CC BY-NC-SA 4.0
   ================================================================== */
(function () {
  "use strict";
  var GRADOS = ["prek", "k", "1", "2", "3", "4", "5", "6", "7", "8"];
  var NOMBRE = {
    es: { prek: "Prekínder", k: "Kínder", "1": "1.er grado", "2": "2.º grado", "3": "3.er grado", "4": "4.º grado", "5": "5.º grado", "6": "6.º grado", "7": "7.º grado", "8": "8.º grado" },
    en: { prek: "Pre-K", k: "Kindergarten", "1": "Grade 1", "2": "Grade 2", "3": "Grade 3", "4": "Grade 4", "5": "Grade 5", "6": "Grade 6", "7": "Grade 7", "8": "Grade 8" }
  };
  var q = {}; try { q = Object.fromEntries(new URLSearchParams(location.search)); } catch (e) {}
  var grado = GRADOS.indexOf(q.grado) >= 0 ? q.grado : null;
  function nivel(g) { return GRADOS.indexOf(g || grado); }              // 0 = prekínder … 9 = 8.º
  function grandes(g) { return nivel(g) >= 6; }                          // 5.º a 8.º: inglés con ayuda opcional
  var lang = q.lang === "es" ? "es" : "en";
  if (grado && grandes()) lang = "en";
  var ayuda = q.ayuda === "es";
  var sinAyuda = "sinayuda" in q;
  document.documentElement.lang = lang;

  var $ = function (id) { return document.getElementById(id); };
  function tx(o) { var v = o[lang]; var a = Array.prototype.slice.call(arguments, 1); return typeof v === "function" ? v.apply(null, a) : v; }
  function es(o) { var v = o.es; var a = Array.prototype.slice.call(arguments, 1); return typeof v === "function" ? v.apply(null, a) : v; }
  function sinMovimiento() { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function barajar(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function azar(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function elegir(a) { return a[Math.floor(Math.random() * a.length)]; }
  // Mayúsculas sin tildes (la Ñ se queda): las tildes no cuentan como error
  function base(s) { return String(s).toUpperCase().replace(/Ñ/g, "\u0001").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\u0001/g, "Ñ"); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  /* ---------- Voz (voz-lumi.js decide si suena) ---------- */
  var voces = [];
  function cargar() { voces = window.speechSynthesis ? speechSynthesis.getVoices() : []; }
  if (window.speechSynthesis) { cargar(); speechSynthesis.onvoiceschanged = cargar; }
  function hablar(texto, idioma, despues) {
    idioma = idioma || lang;
    if (!window.speechSynthesis || !texto) { if (despues) setTimeout(despues, 300); return; }
    try {
      speechSynthesis.cancel();
      var u = new SpeechSynthesisUtterance(String(texto).replace(/[✨⭐🎉👇]/gu, ""));
      u.lang = idioma === "es" ? "es-US" : "en-US";
      var v = voces.filter(function (x) { return x.lang && x.lang.toLowerCase().indexOf(idioma) === 0; })[0]; if (v) u.voice = v;
      u.rate = nivel() <= 2 ? 0.85 : 0.95; u.pitch = 1.1;
      if (despues) u.onend = despues;
      speechSynthesis.speak(u);
    } catch (e) { if (despues) setTimeout(despues, 300); }
  }

  /* ---------- Sonidos ---------- */
  var ctx = null;
  function tono(frecs, dur) {
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      var t = ctx.currentTime;
      frecs.forEach(function (f) {
        var o = ctx.createOscillator(), g = ctx.createGain(); o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.14, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
        o.connect(g); g.connect(ctx.destination); o.start(t); o.stop(t + dur); t += dur * 0.72;
      });
    } catch (e) {}
  }
  var SON = { toca: function () { tono([659], 0.08); }, pista: function () { tono([523, 659], 0.12); },
    bien: function () { tono([523, 659, 784], 0.12); }, tada: function () { tono([523, 659, 784, 1047], 0.16); },
    cae: function () { tono([392, 330], 0.18); } };
  function confeti(simbolos) {
    if (sinMovimiento()) return;
    for (var i = 0; i < 14; i++) {
      var p = document.createElement("span"); p.className = "confeti"; p.setAttribute("aria-hidden", "true");
      p.textContent = (simbolos || ["🎉", "⭐", "✨"])[i % (simbolos || [1, 2, 3]).length];
      p.style.left = (4 + Math.random() * 90) + "vw"; p.style.animationDelay = (Math.random() * 0.4).toFixed(2) + "s";
      document.body.appendChild(p); setTimeout(function (x) { return function () { x.remove(); }; }(p), 2300);
    }
  }

  /* ---------- Enlaces que conservan grado, idioma y ayuda ---------- */
  function consulta(cambios) {
    var p = new URLSearchParams();
    var g = cambios && "grado" in cambios ? cambios.grado : grado;
    if (g) p.set("grado", g);
    var l = cambios && cambios.lang ? cambios.lang : lang;
    if (l === "es" && !(g && grandes(g))) p.set("lang", "es");
    if (ayuda && !(cambios && cambios.ayuda === false)) p.set("ayuda", "es");
    var s = p.toString().replace(/=$/, "");
    if (sinAyuda) s += (s ? "&" : "") + "sinayuda";
    return s ? "?" + s : "";
  }
  function lumiDelGrado(g) { return "https://www.lumi-educa.com/lumi-grado-" + (g || grado || "2") + ".png"; }

  /* ---------- Barra: volver, título, idioma o ayuda en español ---------- */
  function montarBarra(titulo, volver) {
    document.title = tx(titulo) + " · Lumi";
    $("titulo").textContent = tx(titulo);
    var v = $("btn-volver");
    if (v) { v.href = (volver || "./") + consulta(); v.textContent = lang === "es" ? "◀ Juegos de Lumi" : "◀ Lumi's Games"; }
    var chip = $("chip-idioma");
    if (!chip) return;
    if (grado && grandes()) {
      if (sinAyuda) { chip.remove(); return; }
      chip.innerHTML = '<button type="button" id="btn-ayuda" aria-pressed="' + ayuda + '" lang="es">🇪🇸 Ayuda en español</button>';
      document.body.classList.toggle("con-ayuda", ayuda);
      $("btn-ayuda").onclick = function () {
        ayuda = !ayuda; document.body.classList.toggle("con-ayuda", ayuda); this.setAttribute("aria-pressed", String(ayuda));
        try { history.replaceState(null, "", location.pathname + consulta()); } catch (e) {}
        if (v) v.href = (volver || "./") + consulta();
      };
    } else {
      chip.innerHTML = '<span aria-hidden="true">🌐</span><a id="btn-en" lang="en" href="' + location.pathname + consulta({ lang: "en" }) + '"' + (lang === "en" ? ' aria-current="true"' : "") + ">English</a>" +
        '<a id="btn-es" lang="es" href="' + location.pathname + consulta({ lang: "es" }) + '"' + (lang === "es" ? ' aria-current="true"' : "") + ">Español</a>";
    }
  }
  function ponNav() {
    if (!grado) return;
    var s = document.createElement("script"); s.src = "../nav-lumi.js"; s.setAttribute("data-grado", grado); document.body.appendChild(s);
  }
  /* Selector de grado (cuando no viene en la dirección) */
  function selectorGrado(cont, alElegir) {
    cont.innerHTML = GRADOS.map(function (g) {
      return '<button type="button" class="opcion grado-op" data-g="' + g + '"><img src="' + lumiDelGrado(g) + '" alt="" width="64" height="64" onerror="this.remove()"><span>' + NOMBRE[lang][g] + "</span></button>";
    }).join("");
    cont.addEventListener("click", function (e) { var b = e.target.closest("[data-g]"); if (b) alElegir(b.dataset.g); });
  }
  function irAGrado(g) { location.href = location.pathname + consulta({ grado: g }); }

  /* ---------- Diálogos dentro de la página ---------- */
  function mostrar(id) { ["p-portada", "p-juego", "p-final"].forEach(function (x) { var e = $(x); if (e) e.classList.toggle("oculto", x !== id); }); window.scrollTo(0, 0); }

  window.LJ = { GRADOS: GRADOS, NOMBRE: NOMBRE, q: q, get grado() { return grado; }, nivel: nivel, grandes: grandes, lang: lang,
    get ayuda() { return ayuda; }, sinAyuda: sinAyuda, $: $, tx: tx, es: es, barajar: barajar, azar: azar, elegir: elegir, base: base, esc: esc,
    hablar: hablar, SON: SON, confeti: confeti, consulta: consulta, lumiDelGrado: lumiDelGrado, montarBarra: montarBarra,
    ponNav: ponNav, selectorGrado: selectorGrado, irAGrado: irAGrado, mostrar: mostrar, sinMovimiento: sinMovimiento };
})();
