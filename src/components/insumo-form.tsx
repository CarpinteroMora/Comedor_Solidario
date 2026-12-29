"use client";

import { useState } from "react";
import { useStore } from "@/components/store-provider";
import { agregarInsumo } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function InsumoForm({ servicioId }: { servicioId: number }) {
  const { refresh } = useStore();
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      className="grid gap-3 sm:grid-cols-4"
      id="insumo-form"
      onSubmit={(event) => {
        event.preventDefault();
        setError(null);
        const form = event.currentTarget;
        const formData = new FormData(form);
        const result = agregarInsumo({
          servicio_id: servicioId,
          nombre: String(formData.get("nombre") ?? ""),
          cantidad: Number(formData.get("cantidad") ?? 0),
          unidad: String(formData.get("unidad") ?? "u"),
          notas: String(formData.get("notas") ?? ""),
        });
        if (result.error) {
          setError(result.error);
          return;
        }
        form.reset();
        refresh();
      }}
    >
      <div className="space-y-2 sm:col-span-2">
        <Label htmlFor="nombre">Insumo</Label>
        <Input id="nombre" name="nombre" required placeholder="Arroz, aceite, pan…" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="cantidad">Cantidad</Label>
        <Input id="cantidad" name="cantidad" type="number" min={0} step="0.01" defaultValue={1} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="unidad">Unidad</Label>
        <Input id="unidad" name="unidad" defaultValue="kg" placeholder="kg, l, u" />
      </div>
      {error ? <p className="text-sm text-destructive sm:col-span-4">{error}</p> : null}
      <div className="sm:col-span-4">
        <Button type="submit" variant="secondary">
          Agregar insumo
        </Button>
      </div>
    </form>
  );
}
