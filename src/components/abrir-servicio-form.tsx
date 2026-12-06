"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { abrirServicio } from "@/lib/actions";
import type { Comunidad } from "@/lib/types";
import { todayISO } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function AbrirServicioForm({ comunidades }: { comunidades: Comunidad[] }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  return (
    <form
      className="space-y-4"
      action={(formData) => {
        setError(null);
        startTransition(async () => {
          const result = await abrirServicio(formData);
          if (result.error && !result.id) {
            setError(result.error);
            return;
          }
          if (result.id) router.push(`/servicios/${result.id}`);
        });
      }}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="fecha">Fecha del domingo</Label>
          <Input id="fecha" name="fecha" type="date" required defaultValue={todayISO()} />
        </div>
        <div className="space-y-2">
          <Label htmlFor="comunidad_id">Comunidad a cargo</Label>
          <select
            id="comunidad_id"
            name="comunidad_id"
            required
            className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
            defaultValue={comunidades[0]?.id}
          >
            {comunidades.map((c) => (
              <option key={c.id} value={c.id}>
                {c.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="menu">Menú del día</Label>
        <Textarea
          id="menu"
          name="menu"
          placeholder="Ej: Guiso de lentejas, pan y fruta"
          rows={3}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="notas">Notas del servicio</Label>
        <Textarea id="notas" name="notas" placeholder="Observaciones generales" rows={2} />
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <Button type="submit" disabled={pending} className="w-full sm:w-auto">
        {pending ? "Abriendo…" : "Abrir servicio del domingo"}
      </Button>
    </form>
  );
}
