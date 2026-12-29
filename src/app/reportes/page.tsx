"use client";

import { useStore } from "@/components/store-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getReportes } from "@/lib/store";
import { formatMoney } from "@/lib/utils";

export default function ReportesPage() {
  const { ready, data } = useStore();
  if (!ready) return <p className="text-muted-foreground">Cargando reportes…</p>;
  const reportes = getReportes(data);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Reportes</h1>
        <p className="mt-1 text-muted-foreground">
          Resumen de raciones, aportes, menús e insumos.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <MiniStat label="Servicios del mes" value={String(reportes.mes.servicios)} />
        <MiniStat label="Hermanos del mes" value={String(reportes.mes.hermanos)} />
        <MiniStat label="Raciones del mes" value={String(reportes.mes.raciones)} />
        <MiniStat label="Aportes del mes" value={formatMoney(reportes.mes.aportes)} />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Por comunidad</CardTitle>
          <CardDescription>
            Totales acumulados de cada comunidad que atiende el comedor.
          </CardDescription>
        </CardHeader>
        <CardContent className="grid gap-3">
          {reportes.porComunidad.map((row) => (
            <div
              key={row.nombre}
              className="rounded-lg border border-border/80 bg-background/60 p-4"
            >
              <p className="font-display text-xl">{row.nombre}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                {row.servicios} domingos · {row.atenciones} atenciones · {row.raciones}{" "}
                raciones · {formatMoney(row.aportes)}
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
            {reportes.menus.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin menús cargados.</p>
            ) : (
              reportes.menus.map((row) => (
                <div
                  key={`${row.fecha}-${row.menu}`}
                  className="rounded-lg border border-border/80 p-3"
                >
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">
                    {row.fecha}
                  </p>
                  <p className="mt-1 text-sm">{row.menu}</p>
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
            {reportes.insumos.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin insumos registrados.</p>
            ) : (
              reportes.insumos.map((row) => (
                <div
                  key={`${row.nombre}-${row.unidad}`}
                  className="flex items-center justify-between rounded-lg border border-border/80 px-3 py-2 text-sm"
                >
                  <span>{row.nombre}</span>
                  <span className="text-muted-foreground">
                    {row.total} {row.unidad}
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
