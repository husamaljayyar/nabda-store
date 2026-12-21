import { revalidatePath } from "next/cache";
import { cancelCardOrder } from "@/server/services/payments/orders";
import { readPaymentReturnParams } from "@/server/services/payments/return-state";

export const runtime = "nodejs";

export async function GET(request) {
  const url = new URL(request.url);
  const paymentParams = readPaymentReturnParams(url.searchParams);

  if (paymentParams) {
    await cancelCardOrder({ ref: paymentParams.ref, token: paymentParams.token });
    for (const path of ["/cart", "/admin", "/admin/orders"]) revalidatePath(path);
  }

  return Response.redirect(new URL("/checkout/payment/canceled", url.origin), 303);
}
