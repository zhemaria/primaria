/* Lumi · Caja de video («Watch the story»)
   José M. Fernández — CC BY-NC-SA 4.0
   Uso: <div class="video-lumi" data-en="ID" data-es="ID" data-titulo-en="…" data-titulo-es="…"> …texto… </div>
   - YouTube solo se carga cuando el niño pulsa el botón (sin cookies).
   - El inglés va primero; el botón en español sale con la ayuda en español.
   - Al salir de la pantalla, el video se cierra solo. */
(function(){
  "use strict";
  const css = `
.video-lumi{background:#fff;color:#14313A;border:4px solid #45A6AD;border-radius:20px;padding:14px 18px;margin:18px 0;max-width:760px}
.video-lumi .v-titulo{font-weight:700;font-size:1.12em;margin:0 0 6px}
.video-lumi p{margin:0 0 8px}
.video-lumi .v-nota{font-size:.88em}
.video-lumi .v-botones{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}
.video-lumi .v-marco{position:relative;width:100%;aspect-ratio:16/9;margin-top:12px;border-radius:12px;overflow:hidden;background:#14313A}
.video-lumi iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.video-lumi .v-enlace{margin:8px 0 0;font-size:.9em}
.video-lumi .v-enlace a{color:#0B4FA8}
@media print{.video-lumi{display:none!important}}`;
  const estilo = document.createElement("style");
  estilo.textContent = css;
  document.head.appendChild(estilo);

  // Ideas para el docente en la videoteca «Matemáticas con historia», según el video en inglés
  const FICHA = {"CxqL-3gUD6Y":"heron","ziXyPLEl3rg":"pitagoras","T58V5dJNxaA":"cero","rjm30fAl5kY":"pi","wdIWeWiIi1A":"eratostenes","RtgXBgbvffc":"criba","PRX8e-a5loU":"equis","-pPvkojsgpU":"prestamo","BypQBalXBdU":"mosca","F3-SYq-Sb-8":"florence","wXNwvUR0dCw":"panes","_BwRzi7lBoY":"partida","1R40RxuSClI":"calabaza","WsqCdkNHojs":"esther","RitYdznFl88":"reflejo","0-4hkKonl84":"canicas","t-EzUv07OU8":"bici","Cf-7D9keDk0":"regla","RBnabKRQ9KU":"silo","ltnrtGIHyxI":"patas","DzWrut6MQzc":"maquina"};

  function preparar(caja){
    const botones = document.createElement("div");
    botones.className = "v-botones";
    const visor = document.createElement("div");

    function cerrar(){
      visor.textContent = "";
      caja.querySelectorAll(".v-botones button").forEach(b=>b.setAttribute("aria-expanded","false"));
    }
    function abrir(lengua, boton){
      const abierto = boton.getAttribute("aria-expanded") === "true";
      cerrar();
      if(abierto) return;
      if(window.speechSynthesis) window.speechSynthesis.cancel();
      const id = caja.dataset[lengua];
      const marco = document.createElement("div");
      marco.className = "v-marco";
      const f = document.createElement("iframe");
      f.src = "https://www.youtube-nocookie.com/embed/" + id + "?rel=0&autoplay=1&cc_load_policy=1&cc_lang_pref=" + lengua + "&hl=" + lengua;
      f.title = lengua === "es" ? caja.dataset.tituloEs : caja.dataset.tituloEn;
      f.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      f.referrerPolicy = "strict-origin-when-cross-origin";
      f.allowFullscreen = true;
      marco.appendChild(f);
      const p = document.createElement("p");
      p.className = "v-enlace";
      p.lang = lengua;
      const a = document.createElement("a");
      a.href = "https://youtu.be/" + id;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = lengua === "es" ? "¿No se ve? Ábrelo en YouTube (pestaña nueva)" : "Can’t see it? Open it on YouTube (new tab)";
      p.appendChild(a);
      visor.append(marco, p);
      boton.setAttribute("aria-expanded","true");
    }
    function boton(lengua, texto, clase){
      const b = document.createElement("button");
      b.type = "button";
      b.className = clase;
      b.lang = lengua;
      b.textContent = texto;
      b.setAttribute("aria-expanded","false");
      b.addEventListener("click", ()=>abrir(lengua, b));
      return b;
    }
    botones.appendChild(boton("en", "▶ Watch the video", "boton fuerte"));
    if(caja.dataset.es) botones.appendChild(boton("es", "▶ Ver en español", "boton ayuda-es"));
    caja.append(botones, visor);
    const ficha = FICHA[(caja.dataset.en || "").slice(0, 11)];
    if(ficha){
      const p = document.createElement("p");
      p.className = "v-enlace";
      const a = document.createElement("a");
      a.href = "https://zhemaria.github.io/videoteca/en/#docente-" + ficha;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
      a.textContent = "For teachers: ideas for your class (new tab)";
      p.appendChild(a);
      caja.appendChild(p);
    }

    const pantalla = caja.closest("section");
    if(pantalla) new MutationObserver(()=>{ if(pantalla.classList.contains("oculto")) cerrar(); })
      .observe(pantalla, {attributes:true, attributeFilter:["class"]});
  }
  function iniciar(){ document.querySelectorAll(".video-lumi").forEach(preparar); }
  if(document.readyState === "loading") document.addEventListener("DOMContentLoaded", iniciar); else iniciar();
})();
