import "server-only";
import { isDemoEmail } from "@/lib/demo-accounts";

// AR: إرسال البريد عبر Resend REST API لتجنب إضافة حزمة بريد إلى المشروع.
// EN: Send email through the Resend REST API so no extra mail package is required.
export async function sendPasswordResetEmail({ to, name, resetUrl }) {
  if (isDemoEmail(to)) {
    // AR: لا نحاول إرسال بريد إلى نطاق الاختبار المحجوز؛ نطبع الرابط محلياً فقط.
    // EN: Never send to the reserved test domain; log the reset URL locally only.
    if (process.env.NODE_ENV !== "production") {
      console.info(`[Nabda password reset - demo address] ${to}: ${resetUrl}`);
      return { delivered: false, demoAddress: true, developmentLinkLogged: true };
    }
    return { delivered: false, demoAddress: true };
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.MAIL_FROM?.trim();

  // AR: في التطوير المحلي فقط نطبع الرابط في الطرفية لتجربة المسار دون مزود بريد.
  // EN: In local development only, log the link so the reset flow can be tested without an email provider.
  if (!apiKey || !from) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[Nabda password reset] ${to}: ${resetUrl}`);
      return { delivered: false, developmentLinkLogged: true };
    }
    throw new Error("Password reset email is not configured. Set RESEND_API_KEY and MAIL_FROM.");
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: "Reset your Nabda Store password",
      html: `
        <div style="font-family:Arial,sans-serif;line-height:1.6;color:#191919;max-width:560px;margin:auto">
          <h1 style="font-size:28px">Reset your password</h1>
          <p>Hello ${escapeHtml(name || "there")},</p>
          <p>We received a request to reset your Nabda Store password. This link expires in 30 minutes and can only be used once.</p>
          <p style="margin:28px 0"><a href="${escapeHtml(resetUrl)}" style="background:#191919;color:#fff;padding:13px 20px;text-decoration:none;border-radius:4px">Reset password</a></p>
          <p>If you did not request this change, you can safely ignore this email.</p>
          <p style="color:#777;font-size:12px">Nabda Store · Account security</p>
        </div>`,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });

  if (!response.ok) {
    const body = await response.text().catch(() => "");
    throw new Error(`Resend email request failed (${response.status}): ${body.slice(0, 300)}`);
  }

  return { delivered: true };
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[character]);
}
