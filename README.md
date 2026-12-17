# sepulcrito

Web de Sepulcrito: [meowrhino.github.io/sepulcrito](https://meowrhino.github.io/sepulcrito/).
Lo que edita la clienta, en [GUIA.md](GUIA.md).

```
npm ci
npm run dev        # build a dist/ y la sirve en localhost:8765
```

La vista previa, sin build: `index.html` con Live Server (Go Live) → `index.html?p=/obra/sweet-wrecker/`.

| | |
|---|---|
| `data/site.json` | título, descripción, dominio (`url`), lema, instagram, email, `lists` (obra y dirección creativa: qué proyectos y en qué orden) y `menu` |
| `data/about.json` | `photo` y `text` del about |
| `data/config.json` | los colores y las letras de cada sección (obra, direccion-creativa, tattoo, about); el build los pone en un `<style>` de cada página como las variables de `css/style.css` |
| `projects/<slug>/project.json` + `img/N.webp` | cada obra o proyecto (imgToWeb); un vídeo, `img/N.webm` + `img/N.poster.webp` (videoToWeb). `groups`: un proyecto por partes, cada una con su página (Tattoox) |
| `tattoo/N.webp`, `about/1.webp` | las fotos de tattoo (sin JSON, por número) y la del about |
| `schema/` | un esquema por tipo; VS Code lo lee por el `$schema` de cada JSON, y el build y la vista previa validan con él |
| `build/paginas.mjs` | las plantillas (datos → HTML, sin tocar el disco), para el build y la vista previa |
| `build/home.mjs`, `css/home.css` | la home (intro y landing), aparte |
| `build/proyectos.mjs` | lee y valida los proyectos (de almarbra) |
| `build/build.mjs` | escribe `dist/`: miniaturas, og 1200×630 y la portada pixelada de cada estrella con sharp en `.cache/`, los fotogramas de YouTube, 404, sitemap |
| `js/transicion.js`, `css/transicion.css` | la transición de la casa, tal cual de almarbra |
| `js/astro.js` | la estrella: la foto en mosaico, que se deshace al pasar. Todas las estrellas de la web son esta (también las que son un hueco en una capa de toda la pantalla: la home, el inicio de un proyecto) |
| `js/dibujo.js` | su dibujo: se entra por las estrellas. La de una lista crece hasta tapar la pantalla con su foto, y la página nueva nace dentro de la foto y su estrella se cierra hasta su sitio; la de la home se abre hasta la foto entera y funde al color de la sección; lo demás, un fundido |
| `js/site.js` | los vídeos se ponen al verse; la rueda mueve de lado la tira de un proyecto; un vídeo de YouTube se pone al darle; en dirección creativa, la estrella que señala y las fotos de las estrellas; en tattoo, la foto en grande; sin ratón, la estrella que pasa por el medio se destapa |
| `.github/workflows/deploy.yml` | cada push a main publica `dist/` en Pages (sin indexar); si el build falla, un issue (`CLAUDE.md`) |
| `wrangler.jsonc` | para la copia de la clienta en Workers Builds |

Cada sección con su aspecto (sus colores y letras en `data/config.json`; lo demás, por la clase del `<body>` en `css/style.css`), sacado del
[Figma](https://www.figma.com/design/UzpXb67tEoMRwDicfpqLYy/sepulcrito), que es la idea de partida,
y de los mockups de la landing:

- **home**: intro en negro y landing rosa con la foto de L0rna; el menú abajo; «Sepulcrito» lleva al about. Las tres estrellas son las puertas de obra, dirección creativa y tattoo (las tres primeras del menú con sección): al pasar por una se enciende su palabra del menú, y al revés.
- **el índice de obra y de dirección creativa** (manu, 2026-12-17: obra, como dirección creativa): los nombres, tan grandes como quepan todos en una pantalla; una estrellita va pasando de uno a otro (o se queda en el que se señala; manu, 2026-12-02: antes una flecha) y, al lado, tres estrellas fijas con tres fotos suyas, sin mosaico: al cambiar se pixelan un momento y cambian de foto; en el móvil, las estrellas debajo.
- **obra**: rosa `#ff69b4`, Italianno. Cada obra, su página (abajo).
- **dirección creativa**: negro, Instrument Serif. **Una sola página, como mokakopa** (manu, 2026-12-17): debajo del índice, todos los proyectos (y las partes de Tattoox), cada uno una fila que va de lado (el logo o el título, el texto y los enlaces, y luego las fotos y los vídeos), con su ancla (`#tuttipari`, `#tattoox-riverland`), a la que bajan los nombres. Sin página propia, salvo uno escondido.
- **una obra** (manu, 2026-11-19): del color de su sección, de lado (en el
  móvil, hacia abajo) y en **cuatro partes**, sin nada entre ellas: 1. el inicio (la estrella
  grande a la derecha, con el logo encima o el título debajo, y `text` a la izquierda);
  2. las fotos con aire; 3. los vídeos (los `.webm` y los de YouTube a pantalla entera; si no
  hay, no sale); 4. el final, como el inicio, con `text2` (o `text` otra vez), los enlaces y
  el siguiente. **El fondo está quieto** (manu, 2026-12-02): la portada, teñida del color de la sección, fija en toda la página, y lo demás pasa por encima. La estrella es un hueco en ese tinte que se mueve con la página: por él se ve la misma foto, en sus colores y en mosaico, tan quieta como el fondo (`clip-path` en la capa que se mueve y la foto en `position: fixed` dentro; el halo, una estrella aparte debajo). El texto, arriba a la izquierda: si es largo (una obra), pequeño, para leer; si son líneas cortas (los créditos de un proyecto), grande y en la letra de la sección (lo decide la plantilla por lo que mide). En un proyecto por partes, arriba va la lista de sus partes (él y ellas, con la estrellita en la que se está, como la lista de dirección creativa; en la segunda pantalla son estrellas, con su nombre en la letra de la sección) y los créditos bajan a la esquina de abajo. Debajo de la estrella, el título (o el logo encima) y el año (manu, 2026-12-02: sin «12 fotos →» ni «2 vídeos →»). Los enlaces de fuera, como nombres: «→ Instagram», o «Instagram 1 2 3». En el móvil, la primera pantalla es la portada y el texto va debajo.
- **tattoo**: rojo, Irish Grover. El título, las citas corriendo (como el lema de la home; llevan a instagram) y, debajo, las fotos en columnas, que ya asoman; al darle a una, se ve en grande sin salir de la página.
- **about**: negro. Arriba a la izquierda el nombre (Anton, rosa) y el lema, y debajo el texto, pequeño y en una columna (manu, 2026-12-02: el nombre encima del texto, no bajo la foto; sin la puerta a instagram); a la derecha, su foto tal cual. Y la firma.

**El responsive**: hasta 700 px de ancho, y en una tableta de pie (hasta 1100 px), todo va hacia abajo (los proyectos, en columna; obra, en dos columnas; el about, la foto encima). En el móvil tumbado (poca altura), el cielo de obra guarda las proporciones de una pantalla grande y baja un poco, y el nombre de la home va arriba.

El menú es texto suelto, siempre abajo y en el centro, sin franja, y **cada palabra va en la letra de los títulos de su sección** (obra en Italianno, dirección creativa en Instrument Serif…): enseña que cada sección tiene su aspecto. Fuera de la home va sobre su trozo de fondo, para leerse sobre lo que pasa por debajo (en un proyecto en pantalla grande, solo la palabra de la sección en la que se está); la estrella lleva a la home.

Las letras (manu pidió repasarlas, 2026-12-02): **una sola para leer**, Helvetica a 13 px y en minúscula (los textos, los pies; `text_font` en `data/config.json`), y las demás son rótulos: Anton, el nombre; Pinyon Script, el lema y las citas; y **la de cada sección (`title_font`: Italianno, Instrument Serif, Irish Grover) para su título y para todos sus nombres**: su palabra del menú, los nombres de las obras bajo sus estrellas, las partes de un proyecto, sus créditos, los enlaces de fuera y el «siguiente». woff2 propias (OFL / Apache).

Lo que se mueve es siempre lo mismo, **la estrella y su mosaico**: se destapa al pasar (o, sin ratón, al pasar por el medio de la pantalla), se pixela para cambiar de foto y se entra por ella.

Los textos de la clienta (2026-11-19) están en los JSON; las dudas, a confirmar con ella.
Pendiente: el traspaso (`TRASPASO.md`).
