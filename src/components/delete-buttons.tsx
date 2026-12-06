"use client";

import { useTransition } from "react";
import { eliminarAtencion, eliminarInsumo } from "@/lib/actions";
import { Button } from "@/components/ui/button";

export function DeleteAtencionButton({
  id,
  servicioId,
}: {
  id: number;
  servicioId: number;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <form
      action={(formData) => {
        startTransition(async () => {
          await eliminarAtencion(formData);
        });
      }}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="servicio_id" value={servicioId} />
      <Button type="submit" variant="ghost" size="sm" disabled={pending}>
        Quitar
      </Button>
    </form>
  );
}

export function DeleteInsumoButton({
  id,
  servicioId,
}: {
  id: number;
  servicioId: number;
}) {
  const [pending, startTransition] = useTransition();
  return (
    <form
      action={(formData) => {
        startTransition(async () => {
          await eliminarInsumo(formData);
        });
      }}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="servicio_id" value={servicioId} />
      <Button type="submit" variant="ghost" size="sm" disabled={pending}>
        Quitar
      </Button>
    </form>
  );
}
