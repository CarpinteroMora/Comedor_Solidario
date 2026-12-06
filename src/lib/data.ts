import { ensureCommunities, sql } from "@/lib/db";
import type {
  Atencion,
  Comunidad,
  FichaMovilidad,
  Hermano,
  InsumoUsado,
  Servicio,
} from "@/lib/types";
import { toDateISO } from "@/lib/utils";

function asNumber(value: unknown) {
  return Number(value ?? 0);
}

function mapServicio(row: Record<string, unknown>): Servicio {
  return {
    id: asNumber(row.id),
    fecha: toDateISO(row.fecha as string | Date),
    comunidad_id: asNumber(row.comunidad_id),
    menu: String(row.menu ?? ""),
    notas: String(row.notas ?? ""),
    cerrado: Boolean(row.cerrado),
    created_at: String(row.created_at ?? ""),
    comunidad_nombre: row.comunidad_nombre
      ? String(row.comunidad_nombre)
      : undefined,
    total_hermanos: row.total_hermanos != null ? asNumber(row.total_hermanos) : undefined,
    total_raciones: row.total_raciones != null ? asNumber(row.total_raciones) : undefined,
    total_aportes: row.total_aportes != null ? asNumber(row.total_aportes) : undefined,
  };
}

export async function listComunidades(): Promise<Comunidad[]> {
  await ensureCommunities();
  return sql<Comunidad>("select id, nombre from comunidades order by id");
}

export async function listServicios(): Promise<Servicio[]> {
  await ensureCommunities();
  const rows = await sql<Record<string, unknown>>(`
    select s.*, c.nombre as comunidad_nombre,
      coalesce((select count(*) from atenciones a where a.servicio_id = s.id), 0) as total_hermanos,
      coalesce((select sum(a.raciones) from atenciones a where a.servicio_id = s.id), 0) as total_raciones,
      coalesce((select sum(a.aporte) from atenciones a where a.servicio_id = s.id), 0) as total_aportes
    from servicios s
    join comunidades c on c.id = s.comunidad_id
    order by s.fecha desc
  `);
  return rows.map(mapServicio);
}

export async function getServicio(id: number): Promise<Servicio | null> {
  const rows = await sql<Record<string, unknown>>(
    `select s.*, c.nombre as comunidad_nombre,
      coalesce((select count(*) from atenciones a where a.servicio_id = s.id), 0) as total_hermanos,
      coalesce((select sum(a.raciones) from atenciones a where a.servicio_id = s.id), 0) as total_raciones,
      coalesce((select sum(a.aporte) from atenciones a where a.servicio_id = s.id), 0) as total_aportes
     from servicios s
     join comunidades c on c.id = s.comunidad_id
     where s.id = $1`,
    [id],
  );
  return rows[0] ? mapServicio(rows[0]) : null;
}

export async function getServicioByFecha(fecha: string): Promise<Servicio | null> {
  const rows = await sql<Record<string, unknown>>(
    `select s.*, c.nombre as comunidad_nombre
     from servicios s
     join comunidades c on c.id = s.comunidad_id
     where s.fecha = $1`,
    [fecha],
  );
  return rows[0] ? mapServicio(rows[0]) : null;
}

export async function listAtenciones(servicioId: number): Promise<Atencion[]> {
  const rows = await sql<Record<string, unknown>>(
    `select a.*, h.seudonimo, h.movilidad_reducida
     from atenciones a
     join hermanos h on h.id = a.hermano_id
     where a.servicio_id = $1
     order by a.created_at desc`,
    [servicioId],
  );
  return rows.map((row) => ({
    id: asNumber(row.id),
    servicio_id: asNumber(row.servicio_id),
    hermano_id: asNumber(row.hermano_id),
    aporte: asNumber(row.aporte),
    raciones: asNumber(row.raciones),
    observaciones: String(row.observaciones ?? ""),
    created_at: String(row.created_at ?? ""),
    seudonimo: String(row.seudonimo),
    movilidad_reducida: Boolean(row.movilidad_reducida),
  }));
}

export async function listInsumos(servicioId: number): Promise<InsumoUsado[]> {
  const rows = await sql<Record<string, unknown>>(
    `select * from insumos_usados where servicio_id = $1 order by id`,
    [servicioId],
  );
  return rows.map((row) => ({
    id: asNumber(row.id),
    servicio_id: asNumber(row.servicio_id),
    nombre: String(row.nombre),
    cantidad: asNumber(row.cantidad),
    unidad: String(row.unidad),
    notas: String(row.notas ?? ""),
  }));
}

export async function listHermanos(q?: string): Promise<Hermano[]> {
  const query = q?.trim();
  const rows = query
    ? await sql<Record<string, unknown>>(
        `select h.*,
          coalesce((select count(*) from atenciones a where a.hermano_id = h.id), 0) as visitas
         from hermanos h
         where h.activo = true and h.seudonimo ilike $1
         order by h.seudonimo`,
        [`%${query}%`],
      )
    : await sql<Record<string, unknown>>(
        `select h.*,
          coalesce((select count(*) from atenciones a where a.hermano_id = h.id), 0) as visitas
         from hermanos h
         where h.activo = true
         order by h.seudonimo`,
      );
  return rows.map((row) => ({
    id: asNumber(row.id),
    seudonimo: String(row.seudonimo),
    notas: String(row.notas ?? ""),
    movilidad_reducida: Boolean(row.movilidad_reducida),
    activo: Boolean(row.activo),
    created_at: String(row.created_at ?? ""),
    visitas: asNumber(row.visitas),
  }));
}

export async function getHermano(id: number): Promise<Hermano | null> {
  const rows = await sql<Record<string, unknown>>(
    `select h.*,
      coalesce((select count(*) from atenciones a where a.hermano_id = h.id), 0) as visitas
     from hermanos h where h.id = $1`,
    [id],
  );
  const row = rows[0];
  if (!row) return null;
  return {
    id: asNumber(row.id),
    seudonimo: String(row.seudonimo),
    notas: String(row.notas ?? ""),
    movilidad_reducida: Boolean(row.movilidad_reducida),
    activo: Boolean(row.activo),
    created_at: String(row.created_at ?? ""),
    visitas: asNumber(row.visitas),
  };
}

export async function getFichaByHermano(
  hermanoId: number,
): Promise<FichaMovilidad | null> {
  const rows = await sql<Record<string, unknown>>(
    `select f.*, h.seudonimo from fichas_movilidad f
     join hermanos h on h.id = f.hermano_id
     where f.hermano_id = $1`,
    [hermanoId],
  );
  const row = rows[0];
  if (!row) return null;
  return {
    id: asNumber(row.id),
    hermano_id: asNumber(row.hermano_id),
    tipo: row.tipo as "reducida" | "nula",
    ayudas: String(row.ayudas ?? ""),
    cuidados: String(row.cuidados ?? ""),
    contacto_emergencia: String(row.contacto_emergencia ?? ""),
    notas: String(row.notas ?? ""),
    updated_at: String(row.updated_at ?? ""),
    seudonimo: String(row.seudonimo),
  };
}

export async function listFichasMovilidad(): Promise<FichaMovilidad[]> {
  const rows = await sql<Record<string, unknown>>(
    `select f.*, h.seudonimo from fichas_movilidad f
     join hermanos h on h.id = f.hermano_id
     order by h.seudonimo`,
  );
  return rows.map((row) => ({
    id: asNumber(row.id),
    hermano_id: asNumber(row.hermano_id),
    tipo: row.tipo as "reducida" | "nula",
    ayudas: String(row.ayudas ?? ""),
    cuidados: String(row.cuidados ?? ""),
    contacto_emergencia: String(row.contacto_emergencia ?? ""),
    notas: String(row.notas ?? ""),
    updated_at: String(row.updated_at ?? ""),
    seudonimo: String(row.seudonimo),
  }));
}

export async function getDashboardStats() {
  await ensureCommunities();
  const [servicios, hermanos, movilidad, mes] = await Promise.all([
    sql<{ count: string }>("select count(*)::text as count from servicios"),
    sql<{ count: string }>(
      "select count(*)::text as count from hermanos where activo = true",
    ),
    sql<{ count: string }>(
      "select count(*)::text as count from hermanos where movilidad_reducida = true and activo = true",
    ),
    sql<{ raciones: string; aportes: string; hermanos: string }>(`
      select
        coalesce(sum(a.raciones), 0)::text as raciones,
        coalesce(sum(a.aporte), 0)::text as aportes,
        count(distinct a.hermano_id)::text as hermanos
      from atenciones a
      join servicios s on s.id = a.servicio_id
      where date_trunc('month', s.fecha::timestamp) = date_trunc('month', current_date::timestamp)
    `),
  ]);
  return {
    totalServicios: asNumber(servicios[0]?.count),
    totalHermanos: asNumber(hermanos[0]?.count),
    conMovilidad: asNumber(movilidad[0]?.count),
    racionesMes: asNumber(mes[0]?.raciones),
    aportesMes: asNumber(mes[0]?.aportes),
    hermanosMes: asNumber(mes[0]?.hermanos),
  };
}
