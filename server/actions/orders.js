"use server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { getCurrentUser } from "@/server/queries/auth";
import { checkoutSchema, CHECKOUT_FIELDS } from "@/server/validators/checkout";
import { placeOrder, OrderError } from "@/server/services/orders";
import {
  getOrCreateHostedPaymentSession,
  PaymentSessionInProgressError,
  cancelCardOrder,
} from "@/server/services/payments/orders";
import { AuthorizeNetError } from "@/server/services/payments/authorize-net";
import { normalizePaymentMethod } from "@/lib/payment-method";

export async function createOrder(_prevState, formData) {
  const values = Object.fromEntries(CHECKOUT_FIELDS.map((key) => [key, String(formData.get(key) ?? "")]));
  const paymentMethod = normalizePaymentMethod(formData.get("paymentMethod"));
  const checkoutRequestId = String(formData.get("checkoutRequestId") ?? "");
  values.paymentMethod = paymentMethod ?? "";

  if (!paymentMethod || !/^[\da-f]{8}-([\da-f]{4}-){3}[\da-f]{12}$/i.test(checkoutRequestId)) {
    return {
      ok: false,
      values,
      message: "Your checkout session is invalid. Refresh checkout and try again. No order was created.",
    };
  }

  const parsed = checkoutSchema.safeParse(Object.fromEntries(CHECKOUT_FIELDS.map((key) => [key, values[key]])));
  if (!parsed.success) {
    const { fieldErrors } = z.flattenError(parsed.error);
    return { ok: false, values, fieldErrors, message: "Please check the highlighted fields." };
  }
  const user = await getCurrentUser();
  if (!user) return { ok: false, values, message: "Sign in before completing your purchase.", requiresSignIn: true };

  let result;
  try {
    result = await placeOrder({
      userId: user.id,
      customer: parsed.data,
      paymentMethod,
      checkoutRequestId,
    });
  } catch (error) {
    if (error instanceof OrderError) return { ok: false, values, message: error.message, cartIssue: true };
    throw error;
  }

  if (paymentMethod === "CARD") {
    if (result.order.paymentStatus === "PAID") {
      redirect(`/checkout/success?ref=${encodeURIComponent(result.ref)}&key=${encodeURIComponent(result.token)}`);
    }
    if (result.order.paymentStatus === "REVIEW") {
      return {
        ok: false,
        values,
        message: "This card payment is held for review. The order has not been marked as paid. Please contact the store before trying again.",
      };
    }

    let hostedToken;
    try {
      hostedToken = await getOrCreateHostedPaymentSession({ ref: result.ref, token: result.token });
    } catch (error) {
      if (error instanceof PaymentSessionInProgressError) {
        return { ok: false, values, message: error.message };
      }
      await cancelCardOrder({ ref: result.ref, token: result.token });
      if (error instanceof AuthorizeNetError) {
        return {
          ok: false,
          values,
          message: `Secure card checkout could not be started. Your bag is still available. ${error.message}`,
        };
      }
      throw error;
    }

    for (const slug of result.slugs) revalidatePath(`/products/${slug}`);
    for (const path of ["/", "/collections", "/cart", "/admin", "/admin/orders"]) revalidatePath(path);
    redirect(`/checkout/pay?token=${encodeURIComponent(hostedToken)}&ref=${encodeURIComponent(result.ref)}&key=${encodeURIComponent(result.token)}`);
  }

  for (const slug of result.slugs) revalidatePath(`/products/${slug}`);
  for (const path of ["/", "/collections", "/cart", "/admin", "/admin/orders"]) revalidatePath(path);
  redirect(`/checkout/success?ref=${result.ref}&key=${result.token}`);
}
