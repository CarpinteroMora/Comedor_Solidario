"use client";

import { useState, useTransition } from "react";
import { actualizarHermano } from "@/lib/actions";
import type { Hermano } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function HermanoEditForm({ hermano }: { hermano: Hermano }) {
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-4"
      action={(formData) => {
        setError(null);
        setMessage(null);
        startTransition(async () => {
          const result = await actualizarHermano(formData);
          if (result.error) {
            setError(result.error);
            return;
          }
          setMessage("Ficha actualizada.");
        });
      }}
    >
      <input type="hidden" name="id" value={hermano.id} />
      <div className="space-y-2">
        <Label htmlFor="seudonimo">Seudónimo</Label>
        <Input id="seudonimo" name="seudonimo" defaultValue={hermano.seudonimo} required />
      </div>
      <div className="space-y-2">
        <Label htmlFor="notas">Notas</Label>
        <Textarea id="notas" name="notas" defaultValue={hermano.notas} rows={3} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="movilidad_reducida"
          defaultChecked={hermano.movilidad_reducida}
        />
        Movilidad reducida o nula
      </label>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      {message ? <p className="text-sm text-primary">{message}</p> : null}
      <Button type="submit" disabled={pending}>
        {pending ? "Guardando…" : "Guardar hermano"}
      </Button>
    </form>
  );
}
