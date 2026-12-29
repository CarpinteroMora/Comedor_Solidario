"use client";

import { useState } from "react";
import { useStore } from "@/components/store-provider";
import { actualizarHermano } from "@/lib/store";
import type { Hermano } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function HermanoEditForm({ hermano }: { hermano: Hermano }) {
  const { refresh } = useStore();
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        setError(null);
        setMessage(null);
        const formData = new FormData(event.currentTarget);
        const result = actualizarHermano({
          id: hermano.id,
          seudonimo: String(formData.get("seudonimo") ?? "").trim(),
          notas: String(formData.get("notas") ?? "").trim(),
          movilidad_reducida: String(formData.get("movilidad_reducida") ?? "") === "on",
        });
        if (result.error) {
          setError(result.error);
          return;
        }
        refresh();
        setMessage("Ficha actualizada.");
      }}
    >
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
      <Button type="submit">Guardar hermano</Button>
    </form>
  );
}
