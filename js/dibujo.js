/* El dibujo de la transición de la casa (js/transicion.js, que va detrás): en esta web se
   entra por las estrellas.

   - Por la estrella de una lista (una obra, un proyecto, una parte): la estrella crece hasta
     tapar la pantalla, y la foto de dentro con ella hasta quedar a toda pantalla. La página
     nueva nace dentro de esa foto y su estrella se cierra hasta su sitio (css/style.css,
     .inundada y .cerrando).
   - Por una estrella de la home (o por su palabra del menú): la estrella se abre hasta
     enseñar la foto entera, que funde al color de la sección.
   - Lo demás, un fundido al color del fondo. */
{
  const html = document.documentElement;
  const velo = document.createElement('div');
  velo.className = 'veil';
  velo.style.cssText = 'background:var(--bg,#fff);opacity:0';
  document.body.append(velo);
  const fundir = (de, a, ms = 400) => velo.animate({ opacity: [de, a] }, { duration: ms, fill: 'forwards' }).finished;
  const espera = (ms) => new Promise((ok) => setTimeout(ok, ms));
  const anima = (ms, paso) => new Promise((ok) => {
    const t0 = performance.now();
    const f = (t) => { const e = Math.min(1, Math.max(0, t - t0) / ms); paso(e); if (e < 1) requestAnimationFrame(f); else ok(); };
    requestAnimationFrame(f);
  });

  /* la estrella del Figma, con la esquina en (x, y) y de ancho w (como el clip-path del CSS) */
  const PUNTAS = [[.5, 0], [.618, .3633], [1, .3633], [.691, .5878], [.809, .9511], [.5, .7265], [.191, .9511], [.309, .5878], [0, .3633], [.382, .3633]];
  const forma = (x, y, w) => `polygon(${PUNTAS.map(([a, b]) => `${x + a * w}px ${y + b * w}px`).join(',')})`;

  let estrella = null;   // la .astro del enlace pulsado
  let puerta = null;     // o la estrella de la home por la que se entra
  let capa = null;       // la que crece

  // al volver con atrás a una página guardada tal cual: fuera lo que la tapaba
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    velo.getAnimations().forEach((a) => a.cancel());
    capa?.remove();
    document.querySelector('.hueco.entra')?.classList.remove('entra');
    html.classList.remove('entrando-puerta');
    window.dibujo.ocupado = false;
  });

  /* La estrella crece (a ritmo de zoom, alrededor de un punto que deja su centro en el de la
     pantalla: a 3,3 veces la diagonal, el pentágono de dentro la tapa entera) y la foto crece
     con ella hasta encajar a toda pantalla (cover, centrada), que es como espera la página
     nueva. Una .astro sin forma (data-forma="rect"), como un rectángulo. */
  async function inundar(el) {
    await el.astro.listo;
    const foto = el.astro.foto;
    if (!foto) return fundir(0, 1);
    await el.astro.ir(Infinity, 260);
    const r = el.getBoundingClientRect();
    capa = document.createElement('div');
    capa.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;height:100lvh;z-index:10;overflow:hidden;pointer-events:none;visibility:hidden';
    document.body.append(capa);
    // la foto acaba como el fondo quieto de la página nueva: a toda la pantalla grande (100lvh)
    const W = capa.clientWidth, H = capa.clientHeight, iw = foto.naturalWidth, ih = foto.naturalHeight;
    const css = getComputedStyle(el);
    const num = (v, d) => { const x = parseFloat(css.getPropertyValue(v)); return isFinite(x) ? x : d; };
    const k0 = Math.max(r.width / iw, r.height / ih), k1 = Math.max(k0, W / iw, H / ih);
    const x0 = r.left + (r.width - iw * k0) * num('--fx', 0.5), y0 = r.top + (r.height - ih * k0) * num('--fy', +el.dataset.y || 0.35);
    const x1 = (W - iw * k1) / 2, y1 = (H - ih * k1) / 2;
    const rect = el.dataset.forma === 'rect';
    const K = (3.3 * Math.hypot(W, H)) / r.width;
    const cx0 = r.left + r.width / 2, cy0 = r.top + r.width * 0.5257;
    const fx = (W / 2 - cx0 * K) / (1 - K), fy = (H / 2 - cy0 * K) / (1 - K);

    const img = new Image();
    img.src = foto.currentSrc || foto.src;
    img.style.cssText = `position:absolute;left:0;top:0;width:${iw}px;height:${ih}px;max-width:none;transform-origin:0 0`;
    capa.append(img);
    try { await img.decode(); } catch { /* se pinta cuando pueda */ }
    const pinta = (e) => {
      const k = K ** (e ** 1.6), t = rect ? e * e : (k1 > k0 ? Math.min(1, Math.log(k) / Math.log(k1 / k0)) : 1);
      const w = r.width * k;
      capa.style.clipPath = rect
        ? `inset(${r.top * (1 - t)}px ${(W - r.right) * (1 - t)}px ${(H - r.bottom) * (1 - t)}px ${r.left * (1 - t)}px)`
        : forma(fx + (cx0 - fx) * k - w / 2, fy + (cy0 - fy) * k - w * 0.5257, w);
      img.style.transform = `translate(${x0 + (x1 - x0) * t}px, ${y0 + (y1 - y0) * t}px) scale(${k0 * (k1 / k0) ** t})`;
    };
    pinta(0);
    capa.style.visibility = '';
    return anima(850, pinta);
  }

  /* Una estrella de la home: su hueco se abre hasta tapar la pantalla (clip-path, en
     css/home.css) mientras se despixela, y la foto entera funde al color de la sección. */
  async function abrir(a) {
    html.classList.add('entrando-puerta');
    a.classList.add('entra');
    a.querySelector('.astro')?.astro?.ir(Infinity, 500);
    await espera(900);
    if (a.dataset.fondo) velo.style.background = a.dataset.fondo;
    return fundir(0, 1, 300);
  }

  window.dibujo = {
    ocupado: false,   // tapando: quien mueva algo (js/site.js) lo deja quieto
    datos(de, a, enlace) {
      puerta = (enlace && [...document.querySelectorAll('a.hueco')].find((h) => h.href === enlace.href)) || null;
      // en dirección creativa los nombres no llevan estrella: la suya es la grande de al lado
      estrella = puerta ? null : enlace?.querySelector('.astro') || (enlace?.matches('.proyectos .proyecto') && document.querySelector('.luceros .astro')) || null;
      if (!estrella?.astro) estrella = null;
      return { estrella: !!estrella };
    },
    tapar() {
      this.ocupado = true;
      if (puerta) return abrir(puerta);
      if (estrella) return inundar(estrella);
      return fundir(0, 1);
    },
    destapar(datos) {
      const inicio = datos?.estrella ? document.querySelector('.inicio:not(.final)') : null;
      const astro = inicio?.querySelector('.marca-hueco .astro')?.astro;
      if (!astro?.foto) return fundir(1, 0);
      // dentro de la foto, y la estrella se cierra hasta su sitio
      inicio.classList.add('inundada');
      astro.ir(Infinity, 0);
      inicio.offsetWidth;   // que el navegador se entere de dónde empieza
      inicio.classList.add('cerrando');
      inicio.classList.remove('inundada');
      astro.ir(astro.base(), 1300);
      return espera(1300).then(() => inicio.classList.remove('cerrando'));
    },
  };
}
