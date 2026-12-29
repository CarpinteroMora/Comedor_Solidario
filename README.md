# Comedor Solidario — Nuestra Señora del Monte Carmelo

App para administrar el comedor solidario atendido por cuatro comunidades:

- Base Parroquial
- María de Nazareth
- Sagrada Familia
- San Pablo

## Página para compartir

La app se publica en GitHub Pages:

https://carpinteromora.github.io/Comedor_Solidario/

Cualquier persona de la comunidad puede abrir ese enlace desde el celular o la computadora.

Si el enlace todavía no abre, en el repositorio andá a **Settings → Pages** y en Source elegí **GitHub Actions** (o **Deploy from a branch**: `gh-pages` / `/`).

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

## Flujo sugerido del domingo

1. En **Inicio**, abrí el servicio eligiendo comunidad y menú
2. Registrá cada hermano por seudónimo, aporte y raciones
3. Marcá movilidad si corresponde y completá la ficha
4. Cargá insumos usados
5. Revisá el resumen en **Reportes**
6. Si otra persona necesita los mismos datos, usá **Respaldo**
