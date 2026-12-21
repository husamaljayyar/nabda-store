"use client";

import { useEffect, useRef, useState } from "react";

export default function HostedPaymentFrame({
  actionUrl,
  communicatorUrl,
  canonicalPaymentUrl,
  token,
  returnUrl,
  cancelUrl,
}) {
  const formRef = useRef(null);
  const submittedRef = useRef(false);
  const [frameHeight, setFrameHeight] = useState(760);
  const [status, setStatus] = useState("loading");

  useEffect(() => {
    const expectedOrigin = new URL(communicatorUrl).origin;
    if (window.location.protocol !== "https:" || window.location.origin !== expectedOrigin) {
      setStatus("origin-mismatch");
      return undefined;
    }

    const communicator = {
      onReceiveCommunication(message) {
        if (typeof message !== "string") return;
        const params = new URLSearchParams(message.replace(/^\?/, ""));
        const action = params.get("action");

        if (action === "resizeWindow") {
          const suggestedHeight = Number.parseInt(params.get("height") ?? "", 10);
          if (Number.isFinite(suggestedHeight) && suggestedHeight > 0) {
            setFrameHeight(Math.min(980, Math.max(620, suggestedHeight)));
          }
          setStatus("ready");
          return;
        }

        if (action === "cancel") {
          window.location.assign(cancelUrl);
          return;
        }

        if (action === "transactResponse") {
          // The browser message is only a signal to return to the store.
          // The order is marked paid exclusively by the verified server webhook.
          setStatus("verifying");
          window.location.assign(returnUrl);
        }
      },
    };

    window.AuthorizeNetIFrame = communicator;

    // React Strict Mode may replay effects in development. Keep the listener
    // installed on each effect setup, but submit the one-time token only once.
    if (!submittedRef.current && formRef.current) {
      submittedRef.current = true;
      formRef.current.submit();
    }

    return () => {
      if (window.AuthorizeNetIFrame === communicator) {
        delete window.AuthorizeNetIFrame;
      }
    };
  }, [cancelUrl, communicatorUrl, returnUrl]);

  return (
    <div className="min-w-0">
      {status === "origin-mismatch" && (
        <div className="rounded-xl border border-pulse/20 bg-pulse/5 p-5" role="alert">
          <h3 className="font-semibold text-ink">Open the secure store address</h3>
          <p className="mt-2 text-sm leading-6 text-muted">
            The embedded card form requires this page and its secure communicator to use the same HTTPS domain. Open the payment page using the configured store address.
          </p>
          <a href={canonicalPaymentUrl} className="btn btn-dark mt-4">Open secure payment page</a>
        </div>
      )}
      {status === "loading" && (
        <div className="mb-3 flex items-center gap-2 rounded-lg bg-sand/35 px-3 py-2 text-xs text-muted" role="status">
          <span className="h-2 w-2 animate-pulse rounded-full bg-olive" />
          Loading secure card form…
        </div>
      )}
      {status === "verifying" && (
        <div className="mb-3 rounded-lg bg-olive/10 px-3 py-2 text-xs text-olive" role="status">
          Payment submitted. Returning to Nabda to verify the transaction securely…
        </div>
      )}
      {status !== "origin-mismatch" && <iframe
        id="authorize-net-payment-frame"
        name="authorize-net-payment-frame"
        title="Authorize.Net secure credit and debit card payment"
        src="about:blank"
        width="100%"
        height={frameHeight}
        frameBorder="0"
        scrolling="auto"
        className="block w-full rounded-xl border border-line bg-white"
        style={{ minHeight: "620px", height: `${frameHeight}px` }}
      />}
      {status !== "origin-mismatch" && <form
        ref={formRef}
        method="post"
        action={actionUrl}
        target="authorize-net-payment-frame"
        className="hidden"
        aria-hidden="true"
      >
        <input type="hidden" name="token" value={token} />
      </form>}
    </div>
  );
}
