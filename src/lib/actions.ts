"use server";

import { revalidatePath } from "next/cache";
import { assertViewer } from "@/lib/auth";
import { sql } from "@/lib/db";
import { APORTE_MINIMO } from "@/lib/types";

function revalidateAll(servicioId?: number, hermanoId?: number) {
  revalidatePath("/");
  revalidatePath("/servicios");
  revalidatePath("/hermanos");
  revalidatePath("/movilidad");
  revalidatePath("/reportes");
  if (servicioId) revalidatePath(`/servicios/${servicioId}`);
  if (hermanoId) revalidatePath(`/hermanos/${hermanoId}`);
}

export async function abrirServicio(formData: FormData) {
  const auth = await assertViewer();
  if (!auth.ok) return { error: auth.error };

  const fecha = String(formData.get("fecha") ?? "").trim();
  const comunidadId = Number(formData.get("comunidad_id"));
  const menu = String(formData.get("menu") ?? "").trim();
  const notas = String(formData.get("notas") ?? "").trim();

  if (!fecha || !comunidadId) {
    return { error: "Fecha y comunidad son obligatorias." };
  }

  const existing = await sql<{ id: number }>(
    "select id from servicios where fecha = $1",
    [fecha],
  );
  if (existing[0]) {
    return { error: "Ya hay un servicio cargado para esa fecha.", id: existing[0].id };
  }

  const rows = await sql<{ id: number }>(
    `insert into servicios (fecha, comunidad_id, menu, notas)
     values ($1, $2, $3, $4) returning id`,
    [fecha, comunidadId, menu, notas],
  );
  revalidateAll(rows[0].id);
  return { id: rows[0].id };
}

export async function actualizarServicio(formData: FormData) {
  const auth = await assertViewer();
  if (!auth.ok) return { error: auth.error };

  const id = Number(formData.get("id"));
  const comunidadId = Number(formData.get("comunidad_id"));
  const menu = String(formData.get("menu") ?? "").trim();
  const notas = String(formData.get("notas") ?? "").trim();
  const cerrado = String(formData.get("cerrado") ?? "") === "on";

  await sql(
    `update servicios set comunidad_id = $1, menu = $2, notas = $3, cerrado = $4 where id = $5`,
    [comunidadId, menu, notas, cerrado, id],
  );
  revalidateAll(id);
  return { ok: true };
}

export async function registrarAtencion(formData: FormData) {
  const auth = await assertViewer();
  if (!auth.ok) return { error: auth.error };

  const servicioId = Number(formData.get("servicio_id"));
  const seudonimo = String(formData.get("seudonimo") ?? "").trim();
  const aporteRaw = String(formData.get("aporte") ?? "").trim();
  const aporte = aporteRaw === "" ? APORTE_MINIMO : Number(aporteRaw);
  const raciones = Number(formData.get("raciones") ?? 1);
  const observaciones = String(formData.get("observaciones") ?? "").trim();
  const movilidad = String(formData.get("movilidad_reducida") ?? "") === "on";
  const tipoMovilidad = String(formData.get("tipo_movilidad") ?? "reducida") as
    | "reducida"
    | "nula";

  if (!servicioId || !seudonimo) {
    return { error: "Seudónimo obligatorio." };
  }
  if (Number.isNaN(aporte) || aporte < 0) {
    return { error: "El aporte no es válido." };
  }
  if (!Number.isInteger(raciones) || raciones < 1) {
    return { error: "Las raciones deben ser al menos 1." };
  }

  let hermano = await sql<{ id: number }>(
    "select id from hermanos where lower(seudonimo) = lower($1) limit 1",
    [seudonimo],
  );

  if (!hermano[0]) {
    hermano = await sql<{ id: number }>(
      `insert into hermanos (seudonimo, movilidad_reducida)
       values ($1, $2) returning id`,
      [seudonimo, movilidad],
    );
  } else if (movilidad) {
    await sql(`update hermanos set movilidad_reducida = true where id = $1`, [
      hermano[0].id,
    ]);
  }

  const hermanoId = hermano[0].id;

  if (movilidad) {
    await sql(
      `insert into fichas_movilidad (hermano_id, tipo)
       values ($1, $2)
       on conflict (hermano_id) do update set tipo = excluded.tipo, updated_at = now()`,
      [hermanoId, tipoMovilidad],
    );
  }

  const dup = await sql<{ id: number }>(
    "select id from atenciones where servicio_id = $1 and hermano_id = $2",
    [servicioId, hermanoId],
  );
  if (dup[0]) {
    return {
      error: `«${seudonimo}» ya está registrado en este servicio.`,
    };
  }

  await sql(
    `insert into atenciones (servicio_id, hermano_id, aporte, raciones, observaciones)
     values ($1, $2, $3, $4, $5)`,
    [servicioId, hermanoId, aporte, raciones, observaciones],
  );

  revalidateAll(servicioId, hermanoId);
  return { ok: true, hermanoId, aporteBajo: aporte > 0 && aporte < APORTE_MINIMO };
}

export async function eliminarAtencion(formData: FormData) {
  const auth = await assertViewer();
  if (!auth.ok) return { error: auth.error };

  const id = Number(formData.get("id"));
  const servicioId = Number(formData.get("servicio_id"));
  await sql("delete from atenciones where id = $1", [id]);
  revalidateAll(servicioId);
  return { ok: true };
}

export async function agregarInsumo(formData: FormData) {
  const auth = await assertViewer();
  if (!auth.ok) return { error: auth.error };

  const servicioId = Number(formData.get("servicio_id"));
  const nombre = String(formData.get("nombre") ?? "").trim();
  const cantidad = Number(formData.get("cantidad") ?? 0);
  const unidad = String(formData.get("unidad") ?? "u").trim() || "u";
  const notas = String(formData.get("notas") ?? "").trim();

  if (!servicioId || !nombre) {
    return { error: "Nombre del insumo obligatorio." };
  }

  await sql(
    `insert into insumos_usados (servicio_id, nombre, cantidad, unidad, notas)
     values ($1, $2, $3, $4, $5)`,
    [servicioId, nombre, cantidad, unidad, notas],
  );
  revalidateAll(servicioId);
  return { ok: true };
}

export async function eliminarInsumo(formData: FormData) {
  const auth = await assertViewer();
  if (!auth.ok) return { error: auth.error };

  const id = Number(formData.get("id"));
  const servicioId = Number(formData.get("servicio_id"));
  await sql("delete from insumos_usados where id = $1", [id]);
  revalidateAll(servicioId);
  return { ok: true };
}

export async function actualizarHermano(formData: FormData) {
  const auth = await assertViewer();
  if (!auth.ok) return { error: auth.error };

  const id = Number(formData.get("id"));
  const seudonimo = String(formData.get("seudonimo") ?? "").trim();
  const notas = String(formData.get("notas") ?? "").trim();
  const movilidad = String(formData.get("movilidad_reducida") ?? "") === "on";

  if (!id || !seudonimo) {
    return { error: "Seudónimo obligatorio." };
  }

  const clash = await sql<{ id: number }>(
    "select id from hermanos where lower(seudonimo) = lower($1) and id <> $2",
    [seudonimo, id],
  );
  if (clash[0]) {
    return { error: "Ese seudónimo ya está en uso." };
  }

  await sql(
    `update hermanos set seudonimo = $1, notas = $2, movilidad_reducida = $3 where id = $4`,
    [seudonimo, notas, movilidad, id],
  );

  if (!movilidad) {
    await sql("delete from fichas_movilidad where hermano_id = $1", [id]);
  }

  revalidateAll(undefined, id);
  return { ok: true };
}

export async function guardarFichaMovilidad(formData: FormData) {
  const auth = await assertViewer();
  if (!auth.ok) return { error: auth.error };

  const hermanoId = Number(formData.get("hermano_id"));
  const tipo = String(formData.get("tipo") ?? "reducida") as "reducida" | "nula";
  const ayudas = String(formData.get("ayudas") ?? "").trim();
  const cuidados = String(formData.get("cuidados") ?? "").trim();
  const contacto = String(formData.get("contacto_emergencia") ?? "").trim();
  const notas = String(formData.get("notas") ?? "").trim();

  if (!hermanoId) return { error: "Hermano inválido." };

  await sql(`update hermanos set movilidad_reducida = true where id = $1`, [
    hermanoId,
  ]);
  await sql(
    `insert into fichas_movilidad
      (hermano_id, tipo, ayudas, cuidados, contacto_emergencia, notas, updated_at)
     values ($1, $2, $3, $4, $5, $6, now())
     on conflict (hermano_id) do update set
       tipo = excluded.tipo,
       ayudas = excluded.ayudas,
       cuidados = excluded.cuidados,
       contacto_emergencia = excluded.contacto_emergencia,
       notas = excluded.notas,
       updated_at = now()`,
    [hermanoId, tipo, ayudas, cuidados, contacto, notas],
  );

  revalidateAll(undefined, hermanoId);
  revalidatePath("/movilidad");
  return { ok: true };
}
