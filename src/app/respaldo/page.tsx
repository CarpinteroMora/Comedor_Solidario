"use client";

import { useRef, useState } from "react";
import { useStore } from "@/components/store-provider";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { exportStore, importStore } from "@/lib/store";

export default function RespaldoPage() {
  const { ready, refresh } = useStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!ready) return <p className="text-muted-foreground">Cargando respaldo…</p>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Respaldo</h1>
        <p className="mt-1 text-muted-foreground">
          Los registros se guardan en este navegador. Exportá un archivo para
          compartirlo con otra persona de la comunidad o para pasarlo a otro
          teléfono o computadora.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Descargar datos</CardTitle>
            <CardDescription>
              Genera un archivo con hermanos, domingos, aportes, menús e insumos.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              type="button"
              onClick={() => {
                const blob = new Blob([exportStore()], { type: "application/json" });
                const url = URL.createObjectURL(blob);
                const a = document.createElement("a");
                a.href = url;
                a.download = `comedor-solidario-${new Date().toISOString().slice(0, 10)}.json`;
                a.click();
                URL.revokeObjectURL(url);
                setMessage("Respaldo descargado.");
                setError(null);
              }}
            >
              Descargar respaldo
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cargar datos</CardTitle>
            <CardDescription>
              Importá un respaldo para ver los mismos registros en este dispositivo.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <input
              ref={inputRef}
              type="file"
              accept="application/json"
              className="block w-full text-sm"
              onChange={async (event) => {
                const file = event.target.files?.[0];
                if (!file) return;
                try {
                  importStore(await file.text());
                  refresh();
                  setMessage("Respaldo cargado en este navegador.");
                  setError(null);
                } catch (err) {
                  setError(err instanceof Error ? err.message : "No se pudo importar.");
                  setMessage(null);
                }
              }}
            />
          </CardContent>
        </Card>
      </div>

      {message ? <p className="text-sm text-primary">{message}</p> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  );
}
