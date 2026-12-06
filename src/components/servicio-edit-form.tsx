"use client";

import { useState, useTransition } from "react";
import { actualizarServicio } from "@/lib/actions";
import type { Comunidad, Servicio } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ServicioEditForm({
  servicio,
  comunidades,
}: {
  servicio: Servicio;
  comunidades: Comunidad[];
}) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-4"
      action={(formData) => {
        startTransition(async () => {
          await actualizarServicio(formData);
          setMessage("Servicio actualizado.");
        });
      }}
    >
      <input type="hidden" name="id" value={servicio.id} />
      <div className="space-y-2">
        <Label htmlFor="comunidad_id">Comunidad a cargo</Label>
        <select
          id="comunidad_id"
          name="comunidad_id"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          defaultValue={servicio.comunidad_id}
        >
          {comunidades.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nombre}
            </option>
          ))}
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="menu">Menú</Label>
        <Textarea id="menu" name="menu" defaultValue={servicio.menu} rows={3} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="notas">Notas</Label>
        <Textarea id="notas" name="notas" defaultValue={servicio.notas} rows={2} />
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="cerrado"
          defaultChecked={servicio.cerrado}
        />
        Servicio cerrado
      </label>
      {message ? <p className="text-sm text-primary">{message}</p> : null}
      <Button type="submit" variant="secondary" disabled={pending}>
        {pending ? "Guardando…" : "Guardar cambios"}
      </Button>
    </form>
  );
}
