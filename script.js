/* ==========================================================================
   Curicataheri · «La Escalera de los 33 grados»
   Un solo archivo, sin librerías externas (no depende de ninguna CDN).
   ========================================================================== */
(function () {
  "use strict";

  /* ---------- Configuración (único lugar del número) ---------- */
  const WHATSAPP = "525515334777";
  const MOODLE_URL = ""; // Cuando exista el aula Moodle, pegar aquí su enlace.

  const html = document.documentElement;
  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const rm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mqHover = window.matchMedia("(hover: hover) and (pointer: fine)");
  const mqDesk = window.matchMedia("(min-width: 1024px)");
  if (rm) html.classList.add("rm");
  else html.classList.add("pin-on");

  /* ---------- WhatsApp ---------- */
  const waUrl = (t) => "https://wa.me/" + WHATSAPP + "?text=" + encodeURIComponent(t);
  if (!WHATSAPP) {
    html.classList.add("sin-wa");
  } else {
    $$("[data-wa]").forEach((a) => {
      let href = waUrl(a.dataset.wa);
      if (a.dataset.moodle && MOODLE_URL) href = MOODLE_URL;
      a.href = href;
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    });
  }

  /* ---------- Cargador (≤ 2.4 s) ---------- */
  (function cargador() {
    const cg = $("#cargador");
    if (!cg) return;
    const num = $(".cg-num", cg);
    const t0 = performance.now();
    const MIN = rm ? 300 : 1250, MAX = rm ? 500 : 1500, DUR = rm ? 300 : 1350;
    let cerrado = false, cargada = document.readyState === "complete";
    function cuenta(now) {
      const t = clamp((now - t0) / DUR, 0, 1);
      if (num) num.textContent = String(1 + Math.round(t * 32)).padStart(2, "0");
      if (t < 1 && !cerrado) requestAnimationFrame(cuenta);
    }
    requestAnimationFrame(cuenta);
    function cerrar() {
      if (cerrado) return;
      cerrado = true;
      if (num) num.textContent = "33";
      cg.classList.add("listo");
      setTimeout(() => { cg.style.display = "none"; document.body.classList.add("cargado"); }, rm ? 50 : 650);
    }
    window.addEventListener("load", () => { cargada = true; const el = performance.now() - t0; setTimeout(cerrar, Math.max(0, MIN - el)); });
    if (cargada) setTimeout(cerrar, MIN);
    setTimeout(cerrar, MAX);
  })();

  /* ---------- Reveal con IntersectionObserver + respaldo por geometría ---------- */
  const revelables = $$(".rv, .col");
  revelables.forEach((el) => { if (el.dataset.d) el.style.setProperty("--dl", el.dataset.d); });
  function revelar(el) {
    if (el.classList.contains("in")) return;
    el.classList.add("in");
    if (el.classList.contains("cif")) contar(el);
  }
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) { revelar(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -8% 0px" });
    revelables.forEach((el) => io.observe(el));
  }
  function revelarGeometria() {
    const vh = window.innerHeight, vw = window.innerWidth;
    revelables.forEach((el) => {
      if (el.classList.contains("in")) return;
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0 && r.left < vw && r.right > 0) revelar(el);
    });
  }

  /* ---------- Contador de cifras ---------- */
  function contar(el) {
    const n = $(".cif-n", el);
    if (!n) return;
    const meta = parseInt(n.dataset.n, 10), suf = n.dataset.suf || "";
    const s = $("span", n);
    if (rm) { s.textContent = meta + suf; return; }
    const t0 = performance.now(), D = 1600;
    (function paso(now) {
      const t = clamp((now - t0) / D, 0, 1);
      const e = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      s.textContent = Math.round(meta * e) + suf;
      s.style.setProperty("--f", Math.round(e * 100) + "%");
      if (t < 1) requestAnimationFrame(paso);
    })(t0);
  }

  /* ---------- Header y menú ---------- */
  const hd = $("#hd"), burger = $("#burger"), menu = $("#menu");
  let lastY = window.scrollY;
  function cabecera() {
    const y = window.scrollY;
    hd.classList.toggle("sol", y > 40);
    const abierto = menu.classList.contains("abierto");
    hd.classList.toggle("fuera", !abierto && y > lastY + 4 && y > 240);
    if (y < lastY - 4) hd.classList.remove("fuera");
    lastY = y;
  }
  function menuToggle(abrir) {
    menu.classList.toggle("abierto", abrir);
    menu.setAttribute("aria-hidden", String(!abrir));
    burger.setAttribute("aria-expanded", String(abrir));
    burger.setAttribute("aria-label", abrir ? "Cerrar menú" : "Abrir menú");
    document.body.style.overflow = abrir ? "hidden" : "";
    if (abrir) { const a = $("a", menu); a && a.focus(); } else burger.focus();
  }
  burger.addEventListener("click", () => menuToggle(!menu.classList.contains("abierto")));
  $$("a", menu).forEach((a) => a.addEventListener("click", () => menuToggle(false)));
  document.addEventListener("keydown", (e) => {
    if (!menu.classList.contains("abierto")) return;
    if (e.key === "Escape") menuToggle(false);
    if (e.key === "Tab") {
      const f = [burger].concat($$("a", menu));
      const i = f.indexOf(document.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------- Manifiesto: palabras ---------- */
  const manP = $("#manP");
  let palabras = [];
  if (manP) {
    (function dividir(nodo) {
      Array.from(nodo.childNodes).forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((tk) => {
            if (!tk) return;
            if (/^\s+$/.test(tk)) frag.appendChild(document.createTextNode(tk));
            else { const s = document.createElement("span"); s.className = "w"; s.textContent = tk; frag.appendChild(s); }
          });
          nodo.replaceChild(frag, n);
        } else if (n.nodeType === 1) dividir(n);
      });
    })(manP);
    palabras = $$(".w", manP);
  }

  /* ---------- Escalera: construcción ---------- */
  const escPel = $("#escPel"), escPil = $("#escPil"), escPico = $("#escPico");
  const NS = "http://www.w3.org/2000/svg";
  const pelds = [];
  if (escPel) {
    for (let i = 0; i < 33; i++) {
      const y = 490 - i * 13.6;
      const r = document.createElementNS(NS, "rect");
      r.setAttribute("x", (20 + i * 18.8).toFixed(1));
      r.setAttribute("y", y.toFixed(1));
      r.setAttribute("width", "17");
      r.setAttribute("height", (500 - y).toFixed(1));
      r.setAttribute("rx", "1.5");
      escPel.appendChild(r);
      pelds.push(r);
    }
    if (escPil) {
      const tr = [[-8, 6], [-16, 12], [-24, 18]];
      ["e1", "e2", "e3"].forEach((c, k) => { const e = $("." + c, escPil); if (e) { e.setAttribute("cx", tr[k][0]); e.setAttribute("cy", tr[k][1]); } });
    }
  }
  const dc1 = $("#dig1 .dc"), dc2 = $("#dig2 .dc");
  [dc1, dc2].forEach((dc) => { if (dc) for (let d = 0; d < 10; d++) { const b = document.createElement("b"); b.textContent = d; dc.appendChild(b); } });
  const etapasEl = $$(".etapa");
  let gradoPrev = -1;
  function setGrado(g, forzar) {
    if (g === gradoPrev && !forzar) return;
    gradoPrev = g;
    pelds.forEach((r, i) => r.classList.toggle("on", i < g));
    if (dc1) dc1.style.setProperty("--dv", Math.floor(g / 10));
    if (dc2) dc2.style.setProperty("--dv", g % 10);
    const et = g === 1 ? 0 : g === 2 ? 1 : g === 3 ? 2 : g === 33 ? 4 : 3;
    etapasEl.forEach((a, i) => a.classList.toggle("on", i === et));
    if (escPil) {
      const i = g - 1;
      escPil.style.transform = "translate(" + (20 + i * 18.8 + 8.5).toFixed(1) + "px," + (490 - i * 13.6 - 9).toFixed(1) + "px)";
    }
    if (escPico) escPico.classList.toggle("lit", g === 33);
  }
  if (rm) { pelds.forEach((r) => r.classList.add("on")); if (escPico) escPico.classList.add("lit"); }
  else setGrado(1, true);

  /* ---------- Ritos: carril horizontal (escritorio con hover) ---------- */
  const ritosSec = $("#ritos"), carril = $("#carril");
  let railMax = 0, railOn = false;
  function railMedir() {
    const quiere = !rm && mqDesk.matches && mqHover.matches;
    html.classList.toggle("rail-on", quiere);
    railOn = quiere;
    if (!ritosSec) return;
    if (quiere) {
      railMax = Math.max(0, carril.scrollWidth - window.innerWidth);
      ritosSec.style.height = (railMax + window.innerHeight) + "px";
    } else { ritosSec.style.height = ""; carril.style.removeProperty("--rx"); }
  }

  /* ---------- Símbolos ---------- */
  const simSec = $("#simbolos"), simSvg = $("#simSvg"), simCards = $$(".sc"), simT1 = $("#sT1"), simT2 = $("#sT2");
  const trazos = simSvg ? $$(".d2", simSvg) : [];
  trazos.forEach((p) => { p.style.strokeDasharray = "1"; p.style.strokeDashoffset = rm ? "0" : "1"; });

  /* ---------- Camino ---------- */
  const tl = $("#tl"), nodos = $$(".nodo");

  /* ---------- Bucle de scroll ---------- */
  const hero = $("#inicio"), man = $("#manifiesto"), iris = $(".iris"), manCta = $("#manCta"), manMarca = $(".man-marca");
  const esc = $("#escalera"), vent = $("#vent"), cont = $("#contacto"), puertas = $("#puertas"), fCard = $("#fCard"), contSt = $(".cont-st");
  const ritCnt = $(".rit-cnt"), arrP = $("#arrP");
  let ticking = false;

  function pin(sec) {
    const r = sec.getBoundingClientRect();
    const d = r.height - window.innerHeight;
    return d <= 0 ? 0 : clamp(-r.top / d, 0, 1);
  }

  function actualizar() {
    ticking = false;
    const vh = window.innerHeight, vw = window.innerWidth, y = window.scrollY;
    const total = Math.max(1, document.documentElement.scrollHeight - vh);
    html.style.setProperty("--gp", clamp(y / total, 0, 1).toFixed(4));
    cabecera();
    revelarGeometria();

    if (!rm) {
      // Hero
      if (hero) { const r = hero.getBoundingClientRect(); hero.style.setProperty("--hp", clamp(-r.top / r.height, 0, 1).toFixed(3)); }

      // Manifiesto
      if (man && iris) {
        const p = pin(man);
        iris.style.setProperty("--r", (clamp(p / 0.28, 0, 1) * 150).toFixed(1) + "%");
        const t = clamp((p - 0.22) / 0.7, 0, 1), n = palabras.length;
        palabras.forEach((w, i) => w.style.setProperty("--wa", clamp((t * (n + 2) - i) / 3, 0, 1).toFixed(3)));
        if (manMarca) manMarca.style.setProperty("--mp", p.toFixed(3));
        manCta && manCta.classList.toggle("on", p > 0.9);
      }

      // Escalera
      if (esc) { const p = pin(esc); setGrado(Math.round(1 + p * 32)); }

      // Ritos (carril)
      if (railOn && ritosSec) {
        const p = pin(ritosSec);
        carril.style.setProperty("--rx", (-p * railMax).toFixed(1) + "px");
        ritosSec.style.setProperty("--rp", p.toFixed(3));
        if (ritCnt) ritCnt.textContent = String(clamp(Math.round(p * 5) + 1, 1, 6)).padStart(2, "0") + " / 06";
      }

      // Aula: la ventana se endereza
      if (vent) {
        if (mqDesk.matches) {
          const r = vent.getBoundingClientRect();
          vent.style.setProperty("--vt", (1 - clamp((vh - r.top) / (vh * 0.65), 0, 1)).toFixed(3));
        } else vent.style.setProperty("--vt", "0");
      }

      // Símbolos: dibujo + textos + tarjeta activa
      if (simSec && simSvg) {
        const rs = simSvg.getBoundingClientRect();
        const dp = clamp((vh * 0.95 - rs.top) / (vh * 0.6), 0, 1);
        trazos.forEach((p, i) => { p.style.strokeDashoffset = (1 - clamp(dp * 1.5 - i * 0.18, 0, 1)).toFixed(3); });
        const r = simSec.getBoundingClientRect();
        const sp = clamp((vh - r.top) / (r.height + vh), 0, 1);
        if (simT1) simT1.style.transform = "translateX(" + (-sp * 0.3 * vw).toFixed(1) + "px)";
        if (simT2) simT2.style.transform = "translateX(" + ((sp - 1) * 0.3 * vw).toFixed(1) + "px)";
        let mejor = 0, dmin = 1e9;
        simCards.forEach((c, i) => { const cr = c.getBoundingClientRect(); const d = Math.abs(cr.top + cr.height / 2 - vh / 2); if (d < dmin) { dmin = d; mejor = i; } });
        simSvg.dataset.act = mejor;
        simCards.forEach((c, i) => c.classList.toggle("act", i === mejor));
      }

      // Camino
      if (tl) {
        const r = tl.getBoundingClientRect();
        tl.style.setProperty("--tp", clamp((vh * 0.65 - r.top) / r.height, 0, 1).toFixed(3));
        nodos.forEach((n) => n.classList.toggle("on", n.getBoundingClientRect().top < vh * 0.65));
      }

      // Contacto: puertas
      if (cont && puertas) {
        const p = pin(cont);
        const abre = clamp(p / 0.55, 0, 1);
        puertas.style.setProperty("--op", abre.toFixed(3));
        contSt.style.setProperty("--rj", Math.sin(abre * Math.PI).toFixed(3));
        fCard.style.setProperty("--cp", clamp((p - 0.35) / 0.35, 0, 1).toFixed(3));
      }
    }
    if (arrP) { /* anillo del botón "volver arriba" usa --gp */ }
  }
  function pedir() { if (!ticking) { ticking = true; requestAnimationFrame(actualizar); } }
  window.addEventListener("scroll", pedir, { passive: true });
  window.addEventListener("resize", () => { railMedir(); pedir(); });

  // Los enlaces a #contacto deben aterrizar con las puertas ya abiertas.
  function irContacto() {
    if (!cont) return;
    const top = cont.getBoundingClientRect().top + window.scrollY;
    const extra = html.classList.contains("pin-on") ? (cont.offsetHeight - window.innerHeight) * 0.8 : 0;
    window.scrollTo({ top: top + extra, behavior: rm ? "auto" : "smooth" });
  }
  $$('a[href="#contacto"]').forEach((a) => a.addEventListener("click", (e) => { if (a.target === "_blank") return; e.preventDefault(); irContacto(); }));
  if (location.hash === "#contacto") window.addEventListener("load", () => setTimeout(irContacto, 300));

  $("#arriba").addEventListener("click", () => window.scrollTo({ top: 0, behavior: rm ? "auto" : "smooth" }));

  /* ---------- Formulario → WhatsApp ---------- */
  const form = $("#form");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nombre = form.nombre.value.trim();
      const err = $("#f-err");
      if (!nombre) {
        err.textContent = "Por favor escribe tu nombre para poder responderte.";
        form.nombre.setAttribute("aria-invalid", "true");
        form.nombre.focus();
        return;
      }
      form.nombre.removeAttribute("aria-invalid");
      err.textContent = "";
      if (!WHATSAPP) return;
      const msg = "Hola, soy " + nombre + ". Quiero iniciar mi camino en el Supremo Consejo Ecuménico Mixto Curicataheri de Mesoamérica. Rito de interés: " +
        form.rito.value + ". Punto de partida: " + form.punto.value + "." + (form.mensaje.value.trim() ? " " + form.mensaje.value.trim() : "");
      const w = window.open(waUrl(msg), "_blank", "noopener");
      if (!w) window.location.href = waUrl(msg);
    });
    form.nombre.addEventListener("input", () => { if (form.nombre.value.trim()) { form.nombre.removeAttribute("aria-invalid"); $("#f-err").textContent = ""; } });
  }

  /* ---------- Flotante WhatsApp ---------- */
  (function flotante() {
    const b = $("#flotB"), x = $("#flotX");
    if (!b || !WHATSAPP) return;
    let visto = false;
    try { visto = sessionStorage.getItem("burbujaWa") === "1"; } catch (e) { /* sin storage */ }
    if (!visto) setTimeout(() => b.classList.add("ver"), 6000);
    x.addEventListener("click", () => { b.classList.remove("ver"); try { sessionStorage.setItem("burbujaWa", "1"); } catch (e) { /* nada */ } });
  })();

  /* ---------- Efectos de puntero (solo ratón) ---------- */
  if (mqHover.matches && !rm) {
    // Aura de cursor
    let ax = -999, ay = -999, tx = -999, ty = -999, auraOn = false;
    window.addEventListener("pointermove", (e) => {
      tx = e.clientX; ty = e.clientY;
      if (!auraOn) { auraOn = true; ax = tx; ay = ty; requestAnimationFrame(auraLoop); }
    }, { passive: true });
    function auraLoop() {
      ax = lerp(ax, tx, 0.12); ay = lerp(ay, ty, 0.12);
      html.style.setProperty("--ax", ax.toFixed(1) + "px");
      html.style.setProperty("--ay", ay.toFixed(1) + "px");
      requestAnimationFrame(auraLoop);
    }

    // Botones magnéticos
    $$(".btn").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.setProperty("--tx", clamp((e.clientX - r.left - r.width / 2) * 0.12, -6, 6).toFixed(1) + "px");
        b.style.setProperty("--ty", clamp((e.clientY - r.top - r.height / 2) * 0.2, -6, 6).toFixed(1) + "px");
      });
      b.addEventListener("pointerleave", () => { b.style.setProperty("--tx", "0px"); b.style.setProperty("--ty", "0px"); });
    });

    // Foco de luz + borde en tarjetas del bento y los ritos; tilt 3D en ritos
    $$(".bc").forEach((c) => c.addEventListener("pointermove", (e) => {
      const r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left) + "px");
      c.style.setProperty("--my", (e.clientY - r.top) + "px");
    }));
    $$(".rito article").forEach((c) => {
      c.addEventListener("pointermove", (e) => {
        const r = c.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        c.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        c.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        c.style.setProperty("--ry2", ((px - 0.5) * 12).toFixed(2) + "deg");
        c.style.setProperty("--rx2", ((0.5 - py) * 10).toFixed(2) + "deg");
      });
      c.addEventListener("pointerleave", () => { c.style.setProperty("--ry2", "0deg"); c.style.setProperty("--rx2", "0deg"); });
    });

    // Tilt del medallón
    const tilt = $("#tilt");
    if (tilt && hero) {
      let rx = 0, ry = 0, trx = 0, try_ = 0, corriendo = false;
      hero.addEventListener("pointermove", (e) => {
        if (!mqDesk.matches) return;
        const r = hero.getBoundingClientRect();
        try_ = ((e.clientX - r.left) / r.width - 0.5) * 18;
        trx = -((e.clientY - r.top) / r.height - 0.5) * 18;
        if (!corriendo) { corriendo = true; requestAnimationFrame(bucle); }
      });
      hero.addEventListener("pointerleave", () => { trx = 0; try_ = 0; });
      function bucle() {
        rx = lerp(rx, trx, 0.08); ry = lerp(ry, try_, 0.08);
        tilt.style.transform = "rotateX(" + clamp(rx, -9, 9).toFixed(2) + "deg) rotateY(" + clamp(ry, -9, 9).toFixed(2) + "deg)";
        if (Math.abs(rx - trx) > 0.02 || Math.abs(ry - try_) > 0.02) requestAnimationFrame(bucle);
        else corriendo = false;
      }
    }
  }

  /* ---------- Bento B: contador en bucle ---------- */
  (function bentoB() {
    const el = $("#bNum");
    if (!el) return;
    el.textContent = "33"; // cifra fija: nunca muestra valores intermedios
    if (rm || !("IntersectionObserver" in window)) return;
    let hecho = false;
    const io = new IntersectionObserver((es) => {
      if (hecho || !es.some((e) => e.isIntersecting)) return;
      hecho = true; io.disconnect();
      const t0 = performance.now();
      (function paso(now) {
        const p = Math.min((now - t0) / 1400, 1);
        el.textContent = String(Math.max(1, Math.round(33 * p)));
        if (p < 1) requestAnimationFrame(paso); else el.textContent = "33";
      })(t0);
    }, { threshold: 0.4 });
    io.observe(el);
  })();

  /* ---------- Constelación (canvas) ---------- */
  (function constelacion() {
    const cv = $("#constelacion");
    if (!cv || !hero) return;
    const ctx = cv.getContext("2d");
    if (!ctx) return;
    const med = $(".hero-med");
    let w = 0, h = 0, dpr = 1, ps = [], visible = true, raf = 0, t0 = performance.now(), pulso0 = t0 + 2200;
    const pt = { x: -999, y: -999 };
    function medir() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      const r = cv.getBoundingClientRect();
      w = r.width; h = r.height;
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = Math.round(clamp(w / 14, 45, 110));
      ps = Array.from({ length: n }, () => ({
        x: Math.random() * w, y: Math.random() * h,
        vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3,
        r: 0.6 + Math.random() * 1.2, oro: Math.random() < 0.3, g: 0
      }));
      if (rm) dibujar(performance.now(), true);
    }
    function dibujar(now, estatico) {
      ctx.clearRect(0, 0, w, h);
      const D = w < 640 ? 90 : 110;
      let cx = w / 2, cy = h / 2;
      if (med) { const a = med.getBoundingClientRect(), b = cv.getBoundingClientRect(); cx = a.left - b.left + a.width / 2; cy = a.top - b.top + a.height / 2; }
      const maxR = Math.max(w, h) * 0.8;
      const ciclo = (now - pulso0) % 7000;
      const pr = !estatico && now > pulso0 && ciclo < 2800 ? (ciclo / 2800) * maxR : -1;
      for (let i = 0; i < ps.length; i++) {
        const p = ps[i];
        if (!estatico) {
          p.x += p.vx; p.y += p.vy;
          if (p.x < -10) p.x = w + 10; else if (p.x > w + 10) p.x = -10;
          if (p.y < -10) p.y = h + 10; else if (p.y > h + 10) p.y = -10;
          const dx = p.x - pt.x, dy = p.y - pt.y, d2 = dx * dx + dy * dy;
          if (d2 < 160 * 160 && d2 > 1) { const d = Math.sqrt(d2), f = (1 - d / 160) * 0.9; p.x += (dx / d) * f; p.y += (dy / d) * f; }
          if (pr > 0) { const dm = Math.hypot(p.x - cx, p.y - cy); if (Math.abs(dm - pr) < 28) p.g = 1; }
          p.g *= 0.965;
        }
        for (let j = i + 1; j < ps.length; j++) {
          const q = ps[j], dx = p.x - q.x, dy = p.y - q.y, d2 = dx * dx + dy * dy;
          if (d2 < D * D) {
            const a = (1 - Math.sqrt(d2) / D) * 0.28;
            ctx.strokeStyle = "rgba(199,203,212," + a.toFixed(3) + ")";
            ctx.lineWidth = 0.7;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r + p.g * 1.6, 0, 6.2832);
        ctx.fillStyle = p.g > 0.05 ? "rgba(242,201,76," + (0.7 + p.g * 0.3).toFixed(2) + ")" : p.oro ? "rgba(242,201,76,.75)" : "rgba(199,203,212,.7)";
        if (p.g > 0.05) { ctx.shadowColor = "#F2C94C"; ctx.shadowBlur = 10 * p.g; }
        ctx.fill();
        ctx.shadowBlur = 0;
      }
      if (pr > 0) {
        ctx.beginPath(); ctx.arc(cx, cy, pr, 0, 6.2832);
        ctx.strokeStyle = "rgba(242,201,76," + (0.32 * (1 - pr / maxR)).toFixed(3) + ")";
        ctx.lineWidth = 1.5; ctx.stroke();
      }
    }
    function bucle(now) {
      if (!visible || document.hidden) { raf = 0; return; }
      dibujar(now, false);
      raf = requestAnimationFrame(bucle);
    }
    function arrancar() { if (!raf && !rm && visible && !document.hidden) raf = requestAnimationFrame(bucle); }
    medir();
    window.addEventListener("resize", medir);
    if (!rm) {
      hero.addEventListener("pointermove", (e) => { const r = cv.getBoundingClientRect(); pt.x = e.clientX - r.left; pt.y = e.clientY - r.top; });
      hero.addEventListener("pointerleave", () => { pt.x = -999; pt.y = -999; });
      document.addEventListener("visibilitychange", arrancar);
      if ("IntersectionObserver" in window) {
        new IntersectionObserver((es) => { visible = es[0].isIntersecting; if (visible) arrancar(); }).observe(hero);
      }
      arrancar();
    }
  })();

  /* ---------- Pie: año ---------- */
  const anio = $("#anio");
  if (anio) anio.textContent = new Date().getFullYear();

  /* ---------- Arranque y respaldos ---------- */
  railMedir();
  actualizar();
  window.addEventListener("load", () => { railMedir(); pedir(); setTimeout(() => { railMedir(); revelarGeometria(); pedir(); }, 600); });
  setTimeout(revelarGeometria, 2000);
  setTimeout(() => { revelarGeometria(); pedir(); }, 4000);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { railMedir(); pedir(); });
})();
