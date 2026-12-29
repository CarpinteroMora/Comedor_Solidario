"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { FichaMovilidadForm } from "@/components/ficha-movilidad-form";
import { HermanoEditForm } from "@/components/hermano-edit-form";
import { useStore } from "@/components/store-provider";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getFichaByHermano, getHermano, listVisitas } from "@/lib/store";
import { formatDate, formatMoney } from "@/lib/utils";

function HermanoFichaInner() {
  const { ready, data } = useStore();
  const params = useSearchParams();
  const id = Number(params.get("id"));

  if (!ready) return <p className="text-muted-foreground">Cargando ficha…</p>;

  const hermano = id ? getHermano(id, data) : null;
  if (!hermano) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Hermano no encontrado</CardTitle>
          <CardDescription>Volvé al listado de hermanos.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const ficha = getFichaByHermano(hermano.id, data);
  const visitas = listVisitas(hermano.id, data);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">
          <Link href="/hermanos/" className="hover:text-foreground">
            Hermanos
          </Link>{" "}
          / ficha
        </p>
        <h1 className="mt-1 font-display text-3xl">{hermano.seudonimo}</h1>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge variant="outline">{hermano.visitas ?? 0} visitas</Badge>
          {hermano.movilidad_reducida ? (
            <Badge variant="soft">Movilidad {ficha?.tipo ?? "registrada"}</Badge>
          ) : null}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Datos del hermano</CardTitle>
            <CardDescription>Seudónimo y notas de acompañamiento.</CardDescription>
          </CardHeader>
          <CardContent>
            <HermanoEditForm hermano={hermano} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Ficha de movilidad</CardTitle>
            <CardDescription>
              Para personas con movilidad reducida o nula.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FichaMovilidadForm hermanoId={hermano.id} ficha={ficha} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Historial de atenciones</CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          {visitas.length === 0 ? (
            <p className="text-sm text-muted-foreground">Sin visitas registradas.</p>
          ) : (
            visitas.map((v, index) => (
              <Link
                key={`${v.servicio_id}-${index}`}
                href={`/servicios/detalle/?id=${v.servicio_id}`}
                className="block rounded-lg border border-border/80 bg-background/60 p-3 hover:border-primary/40"
              >
                <p className="font-medium">{formatDate(v.fecha)}</p>
                <p className="text-sm text-muted-foreground">
                  {v.comunidad} · {v.raciones}{" "}
                  {v.raciones === 1 ? "ración" : "raciones"} · {formatMoney(v.aporte)}
                </p>
              </Link>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}

export default function HermanoFichaPage() {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Cargando ficha…</p>}>
      <HermanoFichaInner />
    </Suspense>
  );
}
