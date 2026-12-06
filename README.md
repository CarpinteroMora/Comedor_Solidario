# Comedor Solidario — Nuestra Señora del Monte Carmelo

App web para administrar el comedor solidario atendido por cuatro comunidades:

- Base Parroquial
- María de Nazareth
- Sagrada Familia
- San Pablo

## Qué permite

- Abrir el servicio de cada domingo con la comunidad a cargo
- Registrar hermanos por el **seudónimo** que ellos entregan
- Cargar el **aporte dignificador** (mínimo sugerido $300)
- Contabilizar **raciones**, **menú** e **insumos** usados
- Crear **fichas de movilidad** reducida o nula
- Ver reportes por comunidad, menús e insumos

## Cómo correrla

```bash
npm install
npm run dev
```

Abrí [http://localhost:4317](http://localhost:4317).

En desarrollo usa PGlite local. Al publicar, las migraciones de `migrations/` se aplican en el build y la app exige identidad de Cursor (pensada para visibilidad private o team).

## Flujo sugerido del domingo

1. En **Inicio**, abrí el servicio eligiendo comunidad y menú
2. Registrá cada hermano por seudónimo, aporte y raciones
3. Marcá movilidad si corresponde y completá la ficha
4. Cargá insumos usados
5. Revisá el resumen en **Reportes**
