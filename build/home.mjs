/* La home: la intro (blanco → la estrella → entras y se despixela) y la landing.
   Su CSS, css/home.css; la intro la mueve js/home.js (sin JS no hay intro).
   Va aparte del resto de plantillas (build/paginas.mjs), que la llama con lo que necesita y
   pone el <head>, el menú y el CSS. */

/** El cuerpo de la home. Las estrellas de la landing son enlaces: las puertas de las
    secciones (`puertas`: { href, text, fondo } de cada una; `hueco(foto, pixelada)`, la
    estrella de build/paginas.mjs). No toca el disco (la usa también la vista previa, en el navegador):
    `r` es la ruta a la raíz ("" en la home); `link(path)`, el enlace a una página (en la vista
    previa va a ?p=); `version(file)`, su ?v=; `pixel(src)`, la foto pixelada que hace el build. */
export function home({ site, esc, r, link, version, pixel, puertas, hueco }) {
  const lema = `${esc(site.lema)} `.repeat(4);
  return `<script>
  // la intro, solo si no vienes de otra página de la web
  if (!document.referrer.startsWith(location.origin)) document.documentElement.classList.add('intro');
</script>
<div id="intro" aria-hidden="true">
  <div class="intro-hueco"><canvas></canvas></div>
  <p class="intro-nombre">${esc(site.title)}</p>
  <p class="intro-lema">${esc(site.lema)}</p>
</div>
<main class="landing">
  <img class="foto" src="${r}assets/img/home.webp" alt="${esc(site.title)}">
  <div class="huecos">
${puertas.map((p) => `    <a class="hueco" href="${link(p.href)}" aria-label="${esc(p.text)}" data-fondo="${p.fondo}">${hueco(`${r}assets/img/home.webp`, `${r}${pixel('assets/img/home.webp')}`)}</a>`).join('\n')}
  </div>
  <h1><a href="${link('about/')}">${esc(site.title)}</a></h1>
  <p class="lema" aria-label="${esc(site.lema)}"><span aria-hidden="true">${lema}</span><span aria-hidden="true">${lema}</span></p>
</main>
<script src="${r}js/home.js${version('js/home.js')}" defer></script>`;
}
