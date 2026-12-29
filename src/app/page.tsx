"use client";

import Link from "next/link";
import { AbrirServicioForm } from "@/components/abrir-servicio-form";
import { useStore } from "@/components/store-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getDashboardStats,
  getServicioByFecha,
  listComunidades,
  listServicios,
} from "@/lib/store";
import { formatDate, formatMoney, todayISO } from "@/lib/utils";

export default function HomePage() {
  const { ready, data } = useStore();
  if (!ready) return <p className="text-muted-foreground">Cargando el comedor…</p>;

  const stats = getDashboardStats(data);
  const comunidades = listComunidades(data);
  const servicios = listServicios(data);
  const deHoy = getServicioByFecha(todayISO(), data);
  const recientes = servicios.slice(0, 4);

  return (
    <div className="space-y-8">
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Hermanos registrados" value={String(stats.totalHermanos)} />
        <Stat label="Con ficha de movilidad" value={String(stats.conMovilidad)} />
        <Stat label="Raciones este mes" value={String(stats.racionesMes)} />
        <Stat label="Aportes este mes" value={formatMoney(stats.aportesMes)} />
      </section>

      {deHoy ? (
        <Card className="border-primary/30 bg-primary/5">
          <CardHeader>
            <CardTitle className="font-display text-2xl">Servicio de hoy</CardTitle>
            <CardDescription>
              {formatDate(deHoy.fecha)} · {deHoy.comunidad_nombre}
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap items-center gap-3">
            <Badge variant="soft">{deHoy.cerrado ? "Cerrado" : "Abierto"}</Badge>
            <Button asChild>
              <Link href={`/servicios/detalle/?id=${deHoy.id}`}>Continuar registro</Link>
            </Button>
          </CardContent>
        </Card>
      ) : null}

      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader>
            <CardTitle className="font-display text-2xl">Abrir un domingo</CardTitle>
            <CardDescription>
              Elegí la comunidad a cargo, cargá el menú y empezá a registrar hermanos.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AbrirServicioForm comunidades={comunidades} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-display text-2xl">Últimos servicios</CardTitle>
            <CardDescription>
              Comunidades: Base Parroquial, María de Nazareth, Sagrada Familia y San Pablo.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {recientes.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                Todavía no hay domingos cargados. Abrí el primero desde el formulario.
              </p>
            ) : (
              recientes.map((s) => (
                <Link
                  key={s.id}
                  href={`/servicios/detalle/?id=${s.id}`}
                  className="block rounded-lg border border-border/80 bg-background/70 p-3 transition hover:border-primary/40"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{formatDate(s.fecha)}</p>
                      <p className="text-sm text-muted-foreground">{s.comunidad_nombre}</p>
                    </div>
                    <Badge variant="outline">{s.total_hermanos ?? 0} hermanos</Badge>
                  </div>
                  <p className="mt-2 text-sm text-muted-foreground">
                    {s.total_raciones ?? 0} raciones · {formatMoney(s.total_aportes)}
                  </p>
                </Link>
              ))
            )}
            <Button asChild variant="outline" className="w-full">
              <Link href="/servicios/">Ver todos los domingos</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <Card>
      <CardContent className="p-5">
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {label}
        </p>
        <p className="mt-2 font-display text-3xl text-foreground">{value}</p>
      </CardContent>
    </Card>
  );
}
