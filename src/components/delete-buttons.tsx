"use client";

import { useStore } from "@/components/store-provider";
import { eliminarAtencion, eliminarInsumo } from "@/lib/store";
import { Button } from "@/components/ui/button";

export function DeleteAtencionButton({ id }: { id: number; servicioId?: number }) {
  const { refresh } = useStore();
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => {
        eliminarAtencion(id);
        refresh();
      }}
    >
      Quitar
    </Button>
  );
}

export function DeleteInsumoButton({ id }: { id: number; servicioId?: number }) {
  const { refresh } = useStore();
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => {
        eliminarInsumo(id);
        refresh();
      }}
    >
      Quitar
    </Button>
  );
}
