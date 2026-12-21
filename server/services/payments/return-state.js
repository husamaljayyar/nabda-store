import "server-only";

/**
 * Authorize.Net Accept Hosted return/cancel URLs should carry one query
 * parameter only. Pack the order reference and confirmation token into a
 * single base64url state value and validate it again on return.
 */
export function createPaymentReturnState({ ref, token }) {
  if (typeof ref !== "string" || !ref.trim() || typeof token !== "string" || !token.trim()) {
    throw new TypeError("Order reference and confirmation token are required.");
  }

  return Buffer.from(JSON.stringify({ ref, token }), "utf8").toString("base64url");
}

export function readPaymentReturnState(value) {
  if (typeof value !== "string" || !value || !/^[A-Za-z0-9_-]+$/.test(value)) return null;

  try {
    const parsed = JSON.parse(Buffer.from(value, "base64url").toString("utf8"));
    if (
      !parsed
      || typeof parsed.ref !== "string"
      || !parsed.ref.trim()
      || typeof parsed.token !== "string"
      || !parsed.token.trim()
    ) {
      return null;
    }
    return { ref: parsed.ref, token: parsed.token };
  } catch {
    return null;
  }
}

/** Supports old in-store links while Authorize.Net uses the single-state format. */
export function readPaymentReturnParams(params) {
  const state = readPaymentReturnState(params?.get("state"));
  if (state) return state;

  const ref = params?.get("ref");
  const token = params?.get("key");
  return ref && token ? { ref, token } : null;
}
