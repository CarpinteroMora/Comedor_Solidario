import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ensureCommunities, sql } from "@/lib/db";
import { formatMoney, toDateISO } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function ReportesPage() {
  await ensureCommunities();

  const porComunidad = await sql<Record<string, unknown>>(`
    select c.nombre,
      count(distinct s.id)::text as servicios,
      coalesce(sum(a.raciones), 0)::text as raciones,
      coalesce(sum(a.aporte), 0)::text as aportes,
      count(a.id)::text as atenciones
    from comunidades c
    left join servicios s on s.comunidad_id = c.id
    left join atenciones a on a.servicio_id = s.id
    group by c.id, c.nombre
    order by c.id
  `);

  const menus = await sql<Record<string, unknown>>(`
    select fecha::text as fecha, menu, comunidad_id
    from servicios
    where menu <> ''
    order by fecha desc
    limit 8
  `);

  const insumos = await sql<Record<string, unknown>>(`
    select nombre, sum(cantidad)::text as total, unidad
    from insumos_usados
    group by nombre, unidad
    order by sum(cantidad) desc
    limit 12
  `);

  const mes = await sql<Record<string, unknown>>(`
    select
      count(distinct a.hermano_id)::text as hermanos,
      coalesce(sum(a.raciones), 0)::text as raciones,
      coalesce(sum(a.aporte), 0)::text as aportes,
      count(distinct s.id)::text as servicios
    from servicios s
    left join atenciones a on a.servicio_id = s.id
    where date_trunc('month', s.fecha::timestamp) = date_trunc('month', current_date::timestamp)
  `);

  const m = mes[0] ?? {};

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Reportes</h1>
        <p className="mt-1 text-muted-foreground">
          Resumen de raciones, aportes, menús e insumos.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MiniStat label="Servicios del mes" value={String(m.servicios ?? 0)} />
        <MiniStat label="Hermanos del mes" value={String(m.hermanos ?? 0)} />
        <MiniStat label="Raciones del mes" value={String(m.raciones ?? 0)} />
        <MiniStat label="Aportes del mes" value={formatMoney(Number(m.aportes ?? 0))} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Por comunidad</CardTitle>
          <CardDescription>
            Totales acumulados de cada comunidad que atiende el comedor.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          {porComunidad.map((row) => (
            <div
              key={String(row.nombre)}
              className="rounded-lg border border-border/80 bg-background/60 p-4"
            >
              <p className="font-display text-xl">{String(row.nombre)}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {String(row.servicios)} domingos · {String(row.atenciones)} atenciones ·{" "}
                {String(row.raciones)} raciones · {formatMoney(Number(row.aportes ?? 0))}
              </p>
            </div>
          ))}
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Menús recientes</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {menus.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin menús cargados.</p>
            ) : (
              menus.map((row) => (
                <div
                  key={`${row.fecha}-${row.menu}`}
                  className="rounded-lg border border-border/80 p-3"
                >
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    {toDateISO(row.fecha as string | Date)}
                  </p>
                  <p className="mt-1 text-sm">{String(row.menu)}</p>
                </div>
              ))
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Insumos acumulados</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {insumos.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin insumos registrados.</p>
            ) : (
              insumos.map((row) => (
                <div
                  key={`${row.nombre}-${row.unidad}`}
                  className="flex items-center justify-between rounded-lg border border-border/80 px-3 py-2 text-sm"
                >
                  <span>{String(row.nombre)}</span>
                  <span className="text-muted-foreground">
                    {String(row.total)} {String(row.unidad)}
                  </span>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </p>
        <p className="mt-2 font-display text-3xl">{value}</p>
      </CardContent>
    </Card>
  );
}
