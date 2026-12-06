"use client";

import { useState, useTransition } from "react";
import { registrarAtencion } from "@/lib/actions";
import { APORTE_MINIMO } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function AtencionForm({ servicioId }: { servicioId: number }) {
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [movilidad, setMovilidad] = useState(false);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-4"
      action={(formData) => {
        setError(null);
        setNotice(null);
        startTransition(async () => {
          const result = await registrarAtencion(formData);
          if (result.error) {
            setError(result.error);
            return;
          }
          if (result.aporteBajo) {
            setNotice(
              `Registrado. El aporte quedó bajo el mínimo dignificador de $${APORTE_MINIMO}.`,
            );
          } else {
            setNotice("Hermano registrado en el servicio.");
          }
          (document.getElementById("atencion-form") as HTMLFormElement | null)?.reset();
          setMovilidad(false);
        });
      }}
      id="atencion-form"
    >
      <input type="hidden" name="servicio_id" value={servicioId} />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="seudonimo">Seudónimo del hermano</Label>
          <Input
            id="seudonimo"
            name="seudonimo"
            required
            placeholder="Como se presenta él o ella"
            autoComplete="off"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="aporte">Aporte dignificador ($)</Label>
          <Input
            id="aporte"
            name="aporte"
            type="number"
            min={0}
            step={1}
            defaultValue={APORTE_MINIMO}
          />
          <p className="text-xs text-muted-foreground">
            Mínimo sugerido ${APORTE_MINIMO}. Pueden aportar lo que quieran, o 0.
          </p>
        </div>
        <div className="space-y-2">
          <Label htmlFor="raciones">Raciones</Label>
          <Input id="raciones" name="raciones" type="number" min={1} defaultValue={1} />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="observaciones">Observaciones</Label>
        <Textarea id="observaciones" name="observaciones" rows={2} />
      </div>
      <label className="flex items-start gap-3 rounded-lg border border-border bg-secondary/40 p-3 text-sm">
        <input
          type="checkbox"
          name="movilidad_reducida"
          className="mt-1"
          checked={movilidad}
          onChange={(e) => setMovilidad(e.target.checked)}
        />
        <span>
          <span className="font-medium">Movilidad reducida o nula</span>
          <span className="mt-1 block text-muted-foreground">
            Marcar para crear o actualizar la ficha de acompañamiento.
          </span>
        </span>
      </label>
      {movilidad ? (
        <div className="space-y-2">
          <Label htmlFor="tipo_movilidad">Tipo de movilidad</Label>
          <select
            id="tipo_movilidad"
            name="tipo_movilidad"
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            defaultValue="reducida"
          >
            <option value="reducida">Reducida</option>
            <option value="nula">Nula</option>
          </select>
        </div>
      ) : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {notice ? <p className="text-sm text-primary">{notice}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Registrando…" : "Registrar hermano"}
      </Button>
    </form>
  );
}
