/* Lo poco que añade el JS (sin él, todo se ve igual y los vídeos tienen sus mandos):
   - los vídeos se ponen solos, sin sonido, cuando se ven, y se paran cuando no;
   - en la tira de un proyecto, la rueda del ratón mueve de lado;
   - un vídeo de YouTube es su fotograma hasta que se le da: entonces se pone el reproductor
     (youtube-nocookie, de oriol-colomer). Con cmd/ctrl/shift el enlace abre aparte;
   - en dirección creativa, la flecha va pasando de proyecto en proyecto y las estrellas
     cambian de fotos;
   - en un proyecto, «12 fotos →» lleva hasta ellas; en tattoo, una foto se ve en grande;
   - sin ratón, la estrella que pasa por el medio de la pantalla se destapa. */

const videos = document.querySelectorAll('video');
if (videos.length && 'IntersectionObserver' in window) {
  const ojo = new IntersectionObserver((entradas) => {
    for (const { target, intersectionRatio } of entradas) {
      if (intersectionRatio >= 0.5) target.play().catch(() => {});
      else target.pause();
    }
  }, { threshold: [0, 0.5] });
  videos.forEach((v) => ojo.observe(v));
}

const tira = document.querySelector('.tira');
if (tira) {
  tira.addEventListener('wheel', (e) => {
    // solo si la tira va de lado (en el móvil va hacia abajo) y el gesto es vertical
    if (tira.scrollWidth <= tira.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
    tira.scrollLeft += e.deltaY;
    e.preventDefault();
  }, { passive: false });
}

for (const a of document.querySelectorAll('a.yt[data-yt]')) {
  a.addEventListener('click', (e) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    a.replaceWith(Object.assign(document.createElement('iframe'), {
      title: a.getAttribute('aria-label') || '', allowFullscreen: true, allow: 'autoplay; encrypted-media; picture-in-picture; fullscreen',
      src: `https://www.youtube-nocookie.com/embed/${a.dataset.yt}?autoplay=1&rel=0&playsinline=1${a.dataset.t ? `&start=${a.dataset.t}` : ''}`,
    }));
  });
}

// dirección creativa: la flecha va pasando de un proyecto a otro; al señalar uno, se queda en
// él. Las tres estrellas de al lado (que llevan al mismo sitio) cambian a sus fotos, una
// detrás de otra
const proyectos = document.querySelector('.proyectos');
const luceros = document.querySelector('.luceros');
if (proyectos && luceros) {
  const astros = [...luceros.querySelectorAll('.astro')];
  const turno = (a) => {
    if (a.classList.contains('turno')) return;
    proyectos.querySelector('.turno')?.classList.remove('turno');
    a.classList.add('turno');
    luceros.href = a.href;
    const fotos = a.dataset.fotos.split(' ');
    astros.forEach((s, i) => (i ? setTimeout(() => s.astro?.cambiar(fotos[i]), i * 90) : s.astro?.cambiar(fotos[0])));
  };
  for (const a of proyectos.children) for (const t of ['pointerenter', 'focus']) a.addEventListener(t, () => turno(a));
  setInterval(() => {
    if (window.dibujo?.ocupado || proyectos.matches(':hover, :focus-within') || luceros.matches(':hover')) return;
    turno(proyectos.querySelector('.turno').nextElementSibling || proyectos.firstElementChild);
  }, 2800);
  // las fotos de todos, ya en la caché para cuando les toque
  addEventListener('load', () => { for (const a of proyectos.children) for (const f of a.dataset.fotos.split(' ')) new Image().src = f; });
}

// en la tira de un proyecto, «12 fotos →» lleva hasta ellas, despacio
for (const a of document.querySelectorAll('.saltos a')) {
  a.addEventListener('click', (e) => {
    e.preventDefault();
    document.querySelector(a.hash)?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'start' });
  });
}

// tattoo: una foto, en grande y sin salir de la página (sin esto, el enlace abre la foto)
const tatuajes = document.querySelector('.tatuajes');
if (tatuajes && window.HTMLDialogElement) {
  const grande = document.body.appendChild(Object.assign(document.createElement('dialog'), { className: 'tatuaje-grande' }));
  grande.addEventListener('click', () => grande.close());
  tatuajes.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    grande.replaceChildren(Object.assign(new Image(), { src: a.href, alt: a.querySelector('img')?.alt || '' }));
    grande.showModal();
  });
}

// sin ratón, la estrella que pasa por el medio de la pantalla se destapa sola (las versiones
// de prueba del diseño, estilos/, tienen cada una lo suyo)
if (!document.body.className.includes('estilo-') && matchMedia('(hover: none)').matches && 'IntersectionObserver' in window) {
  const ojo = new IntersectionObserver((entradas) => {
    for (const { target, isIntersecting } of entradas) target.astro?.ir(isIntersecting ? Infinity : target.astro.base(), isIntersecting ? 700 : 500);
  }, { rootMargin: '-38% 0px -38% 0px' });
  // al empezar a bajar: al llegar, todo se ve censurado
  addEventListener('scroll', () => document.querySelectorAll('.astro:not([data-limpia], [data-forma])').forEach((a) => ojo.observe(a)), { once: true, passive: true });
}
