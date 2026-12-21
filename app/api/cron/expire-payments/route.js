import { expireCardReservations } from "@/server/services/payments/orders";

export const runtime = "nodejs";

async function expirePayments(request) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return Response.json({ error: "CRON_SECRET is not configured." }, { status: 503 });
  if (request.headers.get("authorization") !== `Bearer ${secret}`) {
    return Response.json({ error: "Unauthorized." }, { status: 401 });
  }

  const released = await expireCardReservations();
  return Response.json({ released });
}

// POST works for generic schedulers and manual calls; GET also supports hosting
// providers whose scheduled jobs invoke route handlers with HTTP GET.
export const GET = expirePayments;
export const POST = expirePayments;
