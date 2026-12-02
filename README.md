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
| `js/site.js` | los vídeos se ponen al verse; la rueda mueve de lado la tira de un proyecto y «12 fotos →» lleva hasta ellas; un vídeo de YouTube se pone al darle; en dirección creativa, la flecha y las fotos de las estrellas; en tattoo, la foto en grande; sin ratón, la estrella que pasa por el medio se destapa |
| `.github/workflows/deploy.yml` | cada push a main publica `dist/` en Pages (sin indexar); si el build falla, un issue (`CLAUDE.md`) |
| `wrangler.jsonc` | para la copia de la clienta en Workers Builds |

Cada sección con su aspecto (sus colores y letras en `data/config.json`; lo demás, por la clase del `<body>` en `css/style.css`), sacado del
[Figma](https://www.figma.com/design/UzpXb67tEoMRwDicfpqLYy/sepulcrito), que es la idea de partida,
y de los mockups de la landing:

- **home**: intro y landing rosa con la foto de L0rna; el menú abajo; «Sepulcrito» lleva al about. Las tres estrellas son las puertas de obra, dirección creativa y tattoo (las tres primeras del menú con sección): al pasar por una se enciende su palabra del menú, y al revés.
- **obra**: rosa `#ff69b4`, Italianno. Cada obra, una estrella con su portada en mosaico (`js/astro.js`; al pasar se despixela): las 7 en una pantalla, cada una en su sitio (a partir de la octava, otra pantalla debajo); en el móvil, en dos columnas.
- **dirección creativa**: blanco, Instrument Serif. Los nombres, tan grandes como quepan todos en una pantalla; una flecha va pasando de uno a otro (o se queda en el que se señala) y, al lado, tres estrellas fijas con tres fotos suyas, sin mosaico: al cambiar de proyecto se pixelan un momento y cambian de foto; en el móvil, las estrellas debajo.
- **una obra o un proyecto** (manu, 2026-11-19): del color de su sección, de lado (en el
  móvil, hacia abajo) y en **cuatro partes**, sin nada entre ellas: 1. el inicio (de fondo, la portada teñida del color de la sección,
  la estrella grande a la derecha, con el logo encima o el título debajo, y `text` a la izquierda);
  2. las fotos con aire; 3. los vídeos (los `.webm` y los de YouTube a pantalla entera; si no
  hay, no sale); 4. el final, como el inicio, con `text2` (o `text` otra vez), los enlaces y
  el siguiente. El texto, en Helvetica, pequeña y en minúscula, arriba a la izquierda; en un proyecto por partes, delante, la lista de sus partes (él y ellas, en la letra de la sección y con la flecha en la que se está, como la lista de dirección creativa; en la segunda pantalla son estrellas). Debajo de la estrella, como en la lista de su sección, el título (o el logo encima) y, pequeño, el año y «12 fotos →», «2 vídeos →», que llevan hasta ellos. En el móvil, la primera pantalla es la portada (la foto teñida, la estrella y el título) y el texto va debajo, sobre el fondo liso. La estrella es un hueco en ese tinte, con la portada en sus colores y en mosaico, y su halo (`star` en `config.json`); al pasar, el mosaico se deshace.
- **tattoo**: rojo, Irish Grover. El título, las citas corriendo (como el lema de la home; llevan a instagram) y, debajo, las fotos en columnas, que ya asoman; al darle a una, se ve en grande sin salir de la página.
- **about**: negro, como un proyecto: el contacto y el texto, pequeños, a la izquierda, y su foto en una estrella con el nombre y el lema; la firma.

El menú es texto suelto, siempre abajo y en el centro, sin franja, y **cada palabra va en la letra de los títulos de su sección** (obra en Italianno, dirección creativa en Instrument Serif…): enseña que cada sección tiene su aspecto. Fuera de la home va sobre su trozo de fondo, para leerse sobre lo que pasa por debajo (en un proyecto en pantalla grande, solo la palabra de la sección en la que se está); la estrella lleva a la home.

Las letras (manu pidió repasarlas, 2026-12-02): **una sola para leer**, Helvetica a 13 px y en minúscula (los textos, los pies; `text_font` en `data/config.json`), y las demás son rótulos: Anton, el nombre; Pinyon Script, el lema y las citas; y **la de cada sección (`title_font`: Italianno, Instrument Serif, Irish Grover) para su título y para todos sus nombres**: su palabra del menú, los nombres de las obras bajo sus estrellas, las partes de un proyecto y el «siguiente». woff2 propias (OFL / Apache).

Lo que se mueve es siempre lo mismo, **la estrella y su mosaico**: se destapa al pasar (o, sin ratón, al pasar por el medio de la pantalla), se pixela para cambiar de foto y se entra por ella.

Los textos de la clienta (2026-11-19) están en los JSON; las dudas, a confirmar con ella.
Pendiente: el traspaso (`TRASPASO.md`).
