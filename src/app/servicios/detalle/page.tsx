"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { AtencionForm } from "@/components/atencion-form";
import { DeleteAtencionButton, DeleteInsumoButton } from "@/components/delete-buttons";
import { InsumoForm } from "@/components/insumo-form";
import { ServicioEditForm } from "@/components/servicio-edit-form";
import { useStore } from "@/components/store-provider";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  getServicio,
  listAtenciones,
  listComunidades,
  listInsumos,
} from "@/lib/store";
import { APORTE_MINIMO } from "@/lib/types";
import { formatDate, formatMoney } from "@/lib/utils";

function ServicioDetailInner() {
  const { ready, data } = useStore();
  const params = useSearchParams();
  const id = Number(params.get("id"));

  if (!ready) return <p className="text-muted-foreground">Cargando servicio…</p>;

  const servicio = id ? getServicio(id, data) : null;
  if (!servicio) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Servicio no encontrado</CardTitle>
          <CardDescription>
            Volvé a Domingos y abrí el servicio que quieras registrar.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const comunidades = listComunidades(data);
  const atenciones = listAtenciones(servicio.id, data);
  const insumos = listInsumos(servicio.id, data);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">
          <Link href="/servicios/" className="hover:text-foreground">
            Domingos
          </Link>{" "}
          / servicio
        </p>
        <h1 className="mt-1 font-display text-3xl">{formatDate(servicio.fecha)}</h1>
        <p className="mt-1 text-muted-foreground">
          Comunidad: {servicio.comunidad_nombre}
        </p>
        <div className="mt-3 flex flex-wrap gap-2">
          <Badge variant={servicio.cerrado ? "secondary" : "soft"}>
            {servicio.cerrado ? "Cerrado" : "Abierto"}
          </Badge>
          <Badge variant="outline">{servicio.total_hermanos ?? 0} hermanos</Badge>
          <Badge variant="outline">{servicio.total_raciones ?? 0} raciones</Badge>
          <Badge variant="outline">{formatMoney(servicio.total_aportes)}</Badge>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Registrar hermano</CardTitle>
            <CardDescription>
              Identificación por seudónimo. Aporte dignificador sugerido: $
              {APORTE_MINIMO}.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <AtencionForm servicioId={servicio.id} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Menú, comunidad y cierre</CardTitle>
            <CardDescription>Actualizá los datos del servicio del día.</CardDescription>
          </CardHeader>
          <CardContent>
            <ServicioEditForm servicio={servicio} comunidades={comunidades} />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Hermanos atendidos hoy</CardTitle>
          <CardDescription>
            {atenciones.length === 0
              ? "Todavía no hay registros en este domingo."
              : `${atenciones.length} registros en este servicio.`}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-2">
          {atenciones.map((a) => (
            <div
              key={a.id}
              className="flex flex-col gap-2 rounded-lg border border-border/80 bg-background/60 p-3 sm:flex-row sm:items-center sm:justify-between"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <Link
                    href={`/hermanos/ficha/?id=${a.hermano_id}`}
                    className="font-medium hover:underline"
                  >
                    {a.seudonimo}
                  </Link>
                  {a.movilidad_reducida ? <Badge variant="soft">Movilidad</Badge> : null}
                  {a.aporte > 0 && a.aporte < APORTE_MINIMO ? (
                    <Badge variant="outline">Aporte bajo mínimo</Badge>
                  ) : null}
                </div>
                <p className="text-sm text-muted-foreground">
                  {a.raciones} {a.raciones === 1 ? "ración" : "raciones"} ·{" "}
                  {formatMoney(a.aporte)}
                  {a.observaciones ? ` · ${a.observaciones}` : ""}
                </p>
              </div>
              <DeleteAtencionButton id={a.id} />
            </div>
          ))}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Insumos usados</CardTitle>
          <CardDescription>Registrá lo que se cocinó o entregó este domingo.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <InsumoForm servicioId={servicio.id} />
          <div className="space-y-2">
            {insumos.length === 0 ? (
              <p className="text-sm text-muted-foreground">Sin insumos cargados.</p>
            ) : (
              insumos.map((i) => (
                <div
                  key={i.id}
                  className="flex items-center justify-between rounded-lg border border-border/80 bg-background/60 p-3"
                >
                  <div>
                    <p className="font-medium">{i.nombre}</p>
                    <p className="text-sm text-muted-foreground">
                      {i.cantidad} {i.unidad}
                    </p>
                  </div>
                  <DeleteInsumoButton id={i.id} />
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default function ServicioDetailPage() {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Cargando servicio…</p>}>
      <ServicioDetailInner />
    </Suspense>
  );
}
