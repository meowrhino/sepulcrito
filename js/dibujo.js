/* El dibujo de la transición de la casa (js/transicion.js, que va detrás): al entrar por un
   enlace con estrella (una obra, un proyecto, una parte), la estrella crece hasta tapar la
   pantalla: se entra por ella. Lo demás, un fundido al color del fondo. */
{
  const velo = document.createElement('div');
  velo.className = 'veil';
  velo.style.cssText = 'background:var(--bg,#fff);opacity:0';
  document.body.append(velo);
  const fundir = (de, a) => velo.animate({ opacity: [de, a] }, { duration: 400, fill: 'forwards' }).finished;

  let estrella = null;   // la del enlace pulsado
  let copia = null;      // la que crece

  // al volver con atrás a una página guardada tal cual: fuera lo que la tapaba
  addEventListener('pageshow', (e) => {
    if (!e.persisted) return;
    velo.getAnimations().forEach((a) => a.cancel());
    copia?.remove();
  });

  window.dibujo = {
    datos(de, a, enlace) { estrella = enlace?.querySelector('.astro canvas, .lucero') || null; return {}; },
    tapar() {
      if (!estrella) return fundir(0, 1);
      const r = estrella.getBoundingClientRect();
      copia = estrella.cloneNode();
      if (copia.getContext) copia.getContext('2d').drawImage(estrella, 0, 0);
      // el centro de la estrella (el del círculo de sus puntas), al centro de la pantalla;
      // a 3,3 veces la diagonal, el pentágono de dentro la tapa entera (como en js/home.js)
      copia.style.cssText += `;position:fixed;z-index:10;inset:auto;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;transform-origin:50% 55.3%;pointer-events:none`;
      document.body.append(copia);
      const k = (3.3 * Math.hypot(innerWidth, innerHeight)) / r.width;
      const x = innerWidth / 2 - (r.left + r.width / 2);
      const y = innerHeight / 2 - (r.top + r.height * 0.553);
      return copia.animate({ transform: ['none', `translate(${x}px, ${y}px) scale(${k})`] }, { duration: 900, easing: 'cubic-bezier(.7, 0, .9, .3)', fill: 'forwards' }).finished;
    },
    destapar: () => fundir(1, 0),
  };
}
