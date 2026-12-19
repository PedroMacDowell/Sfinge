import { endSession, reject, sameSite } from "@/lib/permissions";

export async function DELETE(req: Request) {
  if (!sameSite(req)) return reject();
  await endSession();
  return Response.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
}
