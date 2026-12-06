"use client";

import { useState, useTransition } from "react";
import { agregarInsumo } from "@/lib/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function InsumoForm({ servicioId }: { servicioId: number }) {
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="grid gap-3 sm:grid-cols-4"
      action={(formData) => {
        setError(null);
        startTransition(async () => {
          const result = await agregarInsumo(formData);
          if (result.error) {
            setError(result.error);
            return;
          }
          (document.getElementById("insumo-form") as HTMLFormElement | null)?.reset();
        });
      }}
      id="insumo-form"
    >
      <input type="hidden" name="servicio_id" value={servicioId} />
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
        <Button type="submit" variant="secondary" disabled={pending}>
          {pending ? "Agregando…" : "Agregar insumo"}
        </Button>
      </div>
    </form>
  );
}
