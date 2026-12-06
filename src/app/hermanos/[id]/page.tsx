import Link from "next/link";
import { notFound } from "next/navigation";
import { FichaMovilidadForm } from "@/components/ficha-movilidad-form";
import { HermanoEditForm } from "@/components/hermano-edit-form";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getFichaByHermano, getHermano } from "@/lib/data";
import { sql } from "@/lib/db";
import { formatDate, formatMoney, toDateISO } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function listVisitas(hermanoId: number) {
  const rows = await sql<Record<string, unknown>>(
    `select a.aporte, a.raciones, a.observaciones, s.fecha, s.id as servicio_id, c.nombre as comunidad
     from atenciones a
     join servicios s on s.id = a.servicio_id
     join comunidades c on c.id = s.comunidad_id
     where a.hermano_id = $1
     order by s.fecha desc`,
    [hermanoId],
  );
  return rows.map((row) => ({
    aporte: Number(row.aporte ?? 0),
    raciones: Number(row.raciones ?? 0),
    observaciones: String(row.observaciones ?? ""),
    fecha: toDateISO(row.fecha as string | Date),
    servicio_id: Number(row.servicio_id),
    comunidad: String(row.comunidad),
  }));
}

export default async function HermanoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: idParam } = await params;
  const id = Number(idParam);
  if (!id) notFound();

  const [hermano, ficha, visitas] = await Promise.all([
    getHermano(id),
    getFichaByHermano(id),
    listVisitas(id),
  ]);

  if (!hermano) notFound();

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">
          <Link href="/hermanos" className="hover:text-foreground">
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
                href={`/servicios/${v.servicio_id}`}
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
