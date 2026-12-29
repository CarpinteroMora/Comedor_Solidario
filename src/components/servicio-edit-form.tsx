"use client";

import { useState } from "react";
import { useStore } from "@/components/store-provider";
import { actualizarServicio } from "@/lib/store";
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
  const { refresh } = useStore();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        actualizarServicio({
          id: servicio.id,
          comunidad_id: Number(formData.get("comunidad_id")),
          menu: String(formData.get("menu") ?? "").trim(),
          notas: String(formData.get("notas") ?? "").trim(),
          cerrado: String(formData.get("cerrado") ?? "") === "on",
        });
        refresh();
        setMessage("Servicio actualizado.");
      }}
    >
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
      <Button type="submit" variant="secondary">
        Guardar cambios
      </Button>
    </form>
  );
}
