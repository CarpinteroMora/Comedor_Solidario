"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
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
import { Input } from "@/components/ui/input";
import { listHermanos } from "@/lib/store";

function HermanosInner() {
  const { ready, data } = useStore();
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  if (!ready) return <p className="text-muted-foreground">Cargando hermanos…</p>;
  const hermanos = listHermanos(q, data);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Hermanos</h1>
        <p className="mt-1 text-muted-foreground">
          Identificación por el seudónimo que cada persona entrega.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Buscar</CardTitle>
          <CardDescription>
            Escribí parte del seudónimo para filtrar el padrón.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="flex flex-col gap-3 sm:flex-row">
            <Input
              name="q"
              defaultValue={q}
              placeholder="Ej: Carlitos, La Flaca…"
              className="sm:max-w-md"
            />
            <Button type="submit" variant="secondary">
              Buscar
            </Button>
          </form>
        </CardContent>
      </Card>

      {hermanos.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Sin resultados</CardTitle>
            <CardDescription>
              Los hermanos se crean automáticamente al registrarlos en un domingo.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="grid gap-3">
          {hermanos.map((h) => (
            <Link key={h.id} href={`/hermanos/ficha/?id=${h.id}`}>
              <Card className="transition hover:border-primary/40">
                <CardContent className="flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="font-display text-xl">{h.seudonimo}</p>
                    <p className="text-sm text-muted-foreground">
                      {h.visitas ?? 0} visita{(h.visitas ?? 0) === 1 ? "" : "s"}
                      {h.notas ? ` · ${h.notas}` : ""}
                    </p>
                  </div>
                  {h.movilidad_reducida ? (
                    <Badge variant="soft">Movilidad</Badge>
                  ) : (
                    <Badge variant="outline">Sin ficha de movilidad</Badge>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function HermanosPage() {
  return (
    <Suspense fallback={<p className="text-muted-foreground">Cargando hermanos…</p>}>
      <HermanosInner />
    </Suspense>
  );
}
