/* La estrella: un hueco con la foto dentro, en color y censurada en mosaico (como en
   las referencias de la clienta). Al pasar, el mosaico se deshace hasta la foto. Es la
   única manera de destaparse que hay en la web: todas las estrellas son esta.

   <div class="astro" data-src="foto.webp" data-n="22" data-fotos="a.webp b.webp">
   data-n: cuántos bloques caben a lo ancho (por defecto 22); si el CSS pone --bloques,
     manda él (así cambia con la pantalla).
   data-fotos: si hay varias, va cambiando de una a otra.
   data-forma="rect": sin forma de estrella (la estrella que es un hueco en una capa de toda
     la pantalla: la recorta su padre con clip-path).
   data-limpia: sin mosaico; solo se pixela al cambiar de foto (dirección creativa).
   La foto encaja como object-fit: cover; dónde, --fx y --fy del CSS (de 0 a 1; si no, .5 y
   data-y o .35).

   el.astro, para quien la mueve (js/dibujo.js, js/site.js, js/home.js):
     ir(bloques, ms)   va hasta ahí (Infinity: la foto tal cual); una promesa
     cambiar(src)      se pixela, cambia de foto y vuelve; listo, la promesa del último cambio
     base()            sus bloques de reposo
     foto              la <img> que pinta */

const PATH = 'M261.065 0L322.694 189.675H522.13L360.783 306.9L422.412 496.575L261.065 379.35L99.718 496.575L161.347 306.9L0 189.675H199.436L261.065 0Z';
const MASK = `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 522.13 496.575'><path d='${PATH}'/></svg>`)}")`;
const LIMPIA = 400;   // bloques a partir de los que ya es la foto

/* la foto, ya descodificada: Safari, si se pinta solo cargada, a veces no pinta nada */
const cargar = (src) => { const i = new Image(); i.src = src; return i.decode().then(() => i, () => null); };

for (const el of document.querySelectorAll('.astro')) {
  const lienzo = document.createElement('canvas');
  lienzo.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;'
    + (el.dataset.forma === 'rect' ? '' : `-webkit-mask:${MASK} center/contain no-repeat;mask:${MASK} center/contain no-repeat`);
  el.prepend(lienzo);
  const ctx = lienzo.getContext('2d');
  const poco = document.createElement('canvas');
  const pctx = poco.getContext('2d');
  const css = getComputedStyle(el);
  const num = (v, d) => { const x = parseFloat(css.getPropertyValue(v)); return isFinite(x) ? x : d; };
  const base = () => ('limpia' in el.dataset ? Infinity : num('--bloques', +el.dataset.n || 22));
  const fotos = (el.dataset.fotos || el.dataset.src || '').split(/\s+/).filter(Boolean);
  let foto = null;
  let n = base();   // bloques a lo ancho; Infinity = la foto tal cual

  function pintar() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const W = Math.round(el.clientWidth * dpr), H = Math.round(el.clientHeight * dpr);
    if (!W || !H) return;
    if (lienzo.width !== W || lienzo.height !== H) { lienzo.width = W; lienzo.height = H; }
    ctx.clearRect(0, 0, W, H);
    if (!foto) return;
    const k = Math.max(W / foto.naturalWidth, H / foto.naturalHeight);
    const w = foto.naturalWidth * k, h = foto.naturalHeight * k;
    const x = (W - w) * num('--fx', 0.5), y = (H - h) * num('--fy', +el.dataset.y || 0.35);
    if (!isFinite(n) || W / n <= 1.2) { ctx.imageSmoothingEnabled = true; ctx.drawImage(foto, x, y, w, h); return; }
    // la foto, a n bloques del ancho, y otra vez grande sin suavizar
    poco.width = Math.max(1, Math.round((w / W) * n));
    poco.height = Math.max(1, Math.round((h / W) * n));
    pctx.drawImage(foto, 0, 0, poco.width, poco.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(poco, x, y, w, h);
  }

  let anim = 0;
  let fin = null;   // la promesa del viaje en curso: si sale otro, se da por acabado
  function ir(destino, ms) {
    cancelAnimationFrame(anim);
    fin?.();
    fin = null;
    if (!ms || n === destino) { n = destino; pintar(); return Promise.resolve(); }   // ya, sin esperar al fotograma
    return new Promise((ok) => {
      fin = ok;
      const desde = isFinite(n) ? n : LIMPIA, hasta = isFinite(destino) ? destino : LIMPIA, t0 = performance.now();
      const paso = (t) => {
        const e = Math.min(1, Math.max(0, t - t0) / ms);
        const s = e < 0.5 ? 4 * e ** 3 : 1 - (-2 * e + 2) ** 3 / 2;
        n = desde * (hasta / desde) ** s;   // a ritmo de zoom
        if (e === 1) n = destino;
        pintar();
        if (e < 1) anim = requestAnimationFrame(paso); else { fin = null; ok(); }
      };
      anim = requestAnimationFrame(paso);
    });
  }

  // otra foto: el mosaico se cierra, cambia y se vuelve a abrir (si mientras llega otra, gana la última)
  let vez = 0;
  let listo = Promise.resolve();   // el último cambio, acabado
  const cambiar = (src) => (listo = (async () => {
    const turno = ++vez;
    const [img] = await Promise.all([src ? cargar(src) : null, ir(6, 240)]);
    if (turno !== vez) return;
    foto = img;
    await ir(base(), 520);
  })());

  el.astro = { ir, cambiar, base, get foto() { return foto; }, get listo() { return listo; } };
  el.addEventListener('pointerenter', () => ir(Infinity, 700));
  // con el dedo no hay «salir»: lo que se toca se queda destapado
  el.addEventListener('pointerleave', (e) => { if (e.pointerType !== 'touch') ir(base(), 500); });
  // al cambiar de tamaño (o de --bloques, con la pantalla), si está quieta
  new ResizeObserver(() => { if (!fin) { if (isFinite(n)) n = base(); pintar(); } }).observe(el);

  (async () => {
    const imgs = (await Promise.all(fotos.map(cargar))).filter(Boolean);
    let i = 0;
    if (!foto) { foto = imgs[0] || null; pintar(); }
    if (imgs.length > 1) setInterval(() => { i = (i + 1) % imgs.length; foto = imgs[i]; pintar(); }, +el.dataset.cada || 1400);
  })();
}
