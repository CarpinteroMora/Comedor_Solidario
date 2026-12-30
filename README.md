# Comedor Solidario — Nuestra Señora del Monte Carmelo

App para administrar el comedor solidario atendido por cuatro comunidades:

- Base Parroquial
- María de Nazareth
- Sagrada Familia
- San Pablo

## Página para compartir

El HTML listo para publicar está en la carpeta [`docs/`](docs/index.html). Esa carpeta contiene `index.html` y el resto de la app.

Enlace público:

https://carpinteromora.github.io/Comedor_Solidario/

Para activarla en GitHub:

1. Entrá a **Settings → Pages**
2. En **Build and deployment**, en Source elegí **Deploy from a branch**
3. Branch: **main**, carpeta: **/docs**
4. Guardá con **Save**

Después de unos minutos, el enlace de arriba abre la app.

## Qué permite

- Abrir el servicio de cada domingo con la comunidad a cargo
- Registrar hermanos por el **seudónimo** que ellos entregan
- Cargar el **aporte dignificador** (mínimo sugerido $300)
- Contabilizar **raciones**, **menú** e **insumos** usados
- Crear **fichas de movilidad** reducida o nula
- Ver reportes por comunidad, menús e insumos
- Descargar e importar un respaldo para pasar los datos a otro dispositivo

## Cómo correrla en local

```bash
npm install
npm run dev
```

Abrí [http://localhost:4317](http://localhost:4317).

Para regenerar el HTML publicable:

```bash
npm run build:pages
rm -rf docs && cp -a out docs
```

## Flujo sugerido del domingo

1. En **Inicio**, abrí el servicio eligiendo comunidad y menú
2. Registrá cada hermano por seudónimo, aporte y raciones
3. Marcá movilidad si corresponde y completá la ficha
4. Cargá insumos usados
5. Revisá el resumen en **Reportes**
6. Si otra persona necesita los mismos datos, usá **Respaldo**
