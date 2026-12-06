import { NextResponse, type NextRequest } from "next/server";
import { getIdentity } from "../cursor/identity";

export async function middleware(request: NextRequest) {
  const identity = await getIdentity(request);
  if (!identity.verified) {
    return new NextResponse("No autorizado", {
      status: 401,
      headers: {
        "cache-control": "private, no-store",
        "content-type": "text/plain; charset=utf-8",
      },
    });
  }
  const response = NextResponse.next();
  response.headers.set("cache-control", "private, no-store");
  return response;
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
