import { headers } from "next/headers";
import { getIdentity, type VerifiedIdentity } from "../../cursor/identity";

export async function requireViewer(): Promise<VerifiedIdentity | null> {
  const identity = await getIdentity(await headers());
  if (!identity.verified) {
    return null;
  }
  return identity;
}

export async function assertViewer(): Promise<
  { ok: true; identity: VerifiedIdentity } | { ok: false; error: string }
> {
  const identity = await requireViewer();
  if (!identity) {
    return { ok: false, error: "No autorizado. Iniciá sesión para continuar." };
  }
  return { ok: true, identity };
}
