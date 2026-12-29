"use client";

import Link from "next/link";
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
import { listServicios } from "@/lib/store";
import { formatDate, formatMoney } from "@/lib/utils";

export default function ServiciosPage() {
  const { ready, data } = useStore();
  if (!ready) return <p className="text-muted-foreground">Cargando domingos…</p>;
  const servicios = listServicios(data);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl">Domingos</h1>
          <p className="mt-1 text-muted-foreground">
            Historial de servicios del comedor solidario.
          </p>
        </div>
        <Button asChild>
          <Link href="/">Abrir nuevo domingo</Link>
        </Button>
      </div>

      {servicios.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Sin servicios todavía</CardTitle>
            <CardDescription>
              Desde el inicio podés abrir el primer domingo con la comunidad a cargo.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="grid gap-3">
          {servicios.map((s) => (
            <Link key={s.id} href={`/servicios/detalle/?id=${s.id}`}>
              <Card className="transition hover:border-primary/40">
                <CardContent className="flex flex-col gap-3 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-display text-xl">{formatDate(s.fecha)}</p>
                    <p className="text-sm text-muted-foreground">{s.comunidad_nombre}</p>
                    {s.menu ? <p className="mt-2 line-clamp-1 text-sm">{s.menu}</p> : null}
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={s.cerrado ? "secondary" : "soft"}>
                      {s.cerrado ? "Cerrado" : "Abierto"}
                    </Badge>
                    <Badge variant="outline">{s.total_hermanos ?? 0} hermanos</Badge>
                    <Badge variant="outline">{s.total_raciones ?? 0} raciones</Badge>
                    <Badge variant="outline">{formatMoney(s.total_aportes)}</Badge>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
