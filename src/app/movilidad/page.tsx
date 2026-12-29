"use client";

import Link from "next/link";
import { useStore } from "@/components/store-provider";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { listFichasMovilidad } from "@/lib/store";

export default function MovilidadPage() {
  const { ready, data } = useStore();
  if (!ready) return <p className="text-muted-foreground">Cargando fichas…</p>;
  const fichas = listFichasMovilidad(data);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Movilidad</h1>
        <p className="mt-1 text-muted-foreground">
          Hermanos con ficha de movilidad reducida o nula.
        </p>
      </div>

      {fichas.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>Sin fichas todavía</CardTitle>
            <CardDescription>
              Al registrar un hermano podés marcar movilidad y completar su ficha
              desde su perfil.
            </CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <div className="grid gap-3">
          {fichas.map((f) => (
            <Link key={f.id} href={`/hermanos/ficha/?id=${f.hermano_id}`}>
              <Card className="transition hover:border-primary/40">
                <CardContent className="space-y-2 p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-display text-xl">{f.seudonimo}</p>
                    <Badge variant="soft">
                      Movilidad {f.tipo === "nula" ? "nula" : "reducida"}
                    </Badge>
                  </div>
                  {f.ayudas ? (
                    <p className="text-sm">
                      <span className="font-medium">Ayudas:</span> {f.ayudas}
                    </p>
                  ) : null}
                  {f.cuidados ? (
                    <p className="text-sm text-muted-foreground">{f.cuidados}</p>
                  ) : null}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
