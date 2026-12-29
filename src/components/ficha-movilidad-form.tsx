"use client";

import { useState } from "react";
import { useStore } from "@/components/store-provider";
import { guardarFichaMovilidad } from "@/lib/store";
import type { FichaMovilidad } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function FichaMovilidadForm({
  hermanoId,
  ficha,
}: {
  hermanoId: number;
  ficha: FichaMovilidad | null;
}) {
  const { refresh } = useStore();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <form
      className="space-y-4"
      onSubmit={(event) => {
        event.preventDefault();
        const formData = new FormData(event.currentTarget);
        guardarFichaMovilidad({
          hermano_id: hermanoId,
          tipo: String(formData.get("tipo") ?? "reducida") as "reducida" | "nula",
          ayudas: String(formData.get("ayudas") ?? "").trim(),
          cuidados: String(formData.get("cuidados") ?? "").trim(),
          contacto_emergencia: String(formData.get("contacto_emergencia") ?? "").trim(),
          notas: String(formData.get("notas") ?? "").trim(),
        });
        refresh();
        setMessage("Ficha de movilidad guardada.");
      }}
    >
      <div className="space-y-2">
        <Label htmlFor="tipo">Tipo</Label>
        <select
          id="tipo"
          name="tipo"
          className="flex h-10 w-full rounded-md border border-input bg-background px-3 text-sm"
          defaultValue={ficha?.tipo ?? "reducida"}
        >
          <option value="reducida">Movilidad reducida</option>
          <option value="nula">Movilidad nula</option>
        </select>
      </div>
      <div className="space-y-2">
        <Label htmlFor="ayudas">Ayudas / elementos</Label>
        <Textarea
          id="ayudas"
          name="ayudas"
          defaultValue={ficha?.ayudas}
          placeholder="Silla de ruedas, muletas, acompañante…"
          rows={2}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="cuidados">Cuidados al servir</Label>
        <Textarea
          id="cuidados"
          name="cuidados"
          defaultValue={ficha?.cuidados}
          placeholder="Cómo acompañarlo mejor en el comedor"
          rows={3}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contacto_emergencia">Contacto de emergencia</Label>
        <Input
          id="contacto_emergencia"
          name="contacto_emergencia"
          defaultValue={ficha?.contacto_emergencia}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="notas">Notas</Label>
        <Textarea id="notas" name="notas" defaultValue={ficha?.notas} rows={2} />
      </div>
      {message ? <p className="text-sm text-primary">{message}</p> : null}
      <Button type="submit">Guardar ficha de movilidad</Button>
    </form>
  );
}
