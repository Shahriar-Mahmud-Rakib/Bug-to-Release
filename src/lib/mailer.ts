export interface BrandEmailPayload {
  to: string;
  subject: string;
  htmlBody: string;
}

function getSiteBaseUrl(): string {
  const raw =
    process.env.NEXT_PUBLIC_SITE_URL?.trim() ||
    "https://bug-to-release.vercel.app";
  return raw.replace(/\/+$/, "");
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function toAbsoluteUrl(urlOrPath: string): string {
  if (/^https?:\/\//i.test(urlOrPath)) {
    return urlOrPath;
  }
  const base = getSiteBaseUrl();
  const path = urlOrPath.startsWith("/") ? urlOrPath : `/${urlOrPath}`;
  return `${base}${path}`;
}

/**
 * Sends a transactional brand email via the Google Apps Script webhook.
 * Non-blocking and fault-tolerant: missing env vars or webhook failures are logged
 * safely without breaking order creation or status updates.
 */
export async function sendBrandEmail({
  to,
  subject,
  htmlBody,
}: BrandEmailPayload): Promise<boolean> {
  const webhookUrl = process.env.GOOGLE_MAIL_WEBHOOK_URL?.trim();
  const secret = process.env.GOOGLE_MAIL_SECRET?.trim() ?? "";

  if (!webhookUrl) {
    console.warn("[mailer] GOOGLE_MAIL_WEBHOOK_URL is not configured; skipping email.");
    return false;
  }

  try {
    const res = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        secret,
        to,
        subject,
        htmlBody,
      }),
      redirect: "follow",
      signal: AbortSignal.timeout(8000),
    });

    if (!res.ok) {
      const text = await res.text().catch(() => "");
      console.error(
        `[mailer] Webhook responded with HTTP ${res.status}: ${text.slice(0, 200)}`
      );
      return false;
    }

    const rawText = await res.text().catch(() => "");
    if (rawText) {
      try {
        const parsed = JSON.parse(rawText) as { ok?: boolean; error?: string };
        if (parsed.ok === false) {
          console.error(
            `[mailer] Webhook returned error: ${parsed.error || rawText.slice(0, 200)}`
          );
          return false;
        }
      } catch {
        // Non-JSON 200 response
      }
    }

    return true;
  } catch (err) {
    console.error(
      "[mailer] Failed to send email via Google Apps Script webhook:",
      err instanceof Error ? err.message : err
    );
    return false;
  }
}

export async function sendOrderVoucherEmail(params: {
  to: string;
  name: string;
  orderCode: string;
  bookTitle: string;
  amountBdt: number;
  paymentMethod: string;
  transactionId: string;
}): Promise<boolean> {
  const baseUrl = getSiteBaseUrl();
  const trackUrl = `${baseUrl}/track-order?email=${encodeURIComponent(
    params.to
  )}&ref=${encodeURIComponent(params.orderCode)}`;

  const safeName = escapeHtml(params.name);
  const safeOrderCode = escapeHtml(params.orderCode);
  const safeBookTitle = escapeHtml(params.bookTitle);
  const safeMethod = escapeHtml(params.paymentMethod);
  const safeTrx = escapeHtml(params.transactionId);

  const subject = `Order Voucher #${params.orderCode} — ${params.bookTitle} | Bug to Release`;

  const htmlBody = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background-color:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0F172A;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="background:#0F172A;padding:24px 28px;color:#FFFFFF;">
              <div style="font-family:monospace;font-size:12px;color:#38BDF8;font-weight:700;letter-spacing:0.06em;">&lt; BUG TO RELEASE /&gt;</div>
              <h1 style="margin:8px 0 0;font-size:20px;line-height:1.3;color:#FFFFFF;">Order Voucher Received</h1>
              <p style="margin:6px 0 0;font-size:13px;color:#CBD5E1;">Thank you for your order! Your payment is queued for verification.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px;">
              <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#334155;">
                Hi <strong>${safeName}</strong>,<br />
                We have received your order submission. Once we verify your Transaction ID (usually within 15–60 minutes), you will receive your PDF download link and Practice Lab unlock credentials.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#F8FAFC;border:1px solid #E2E8F0;border-radius:12px;padding:16px;margin-bottom:20px;">
                <tr>
                  <td style="padding:6px 12px;font-size:13px;color:#64748B;">Order ID</td>
                  <td style="padding:6px 12px;font-size:13px;font-weight:700;font-family:monospace;color:#0F172A;text-align:right;">#${safeOrderCode}</td>
                </tr>
                <tr>
                  <td style="padding:6px 12px;font-size:13px;color:#64748B;">Book Title</td>
                  <td style="padding:6px 12px;font-size:13px;font-weight:700;color:#0F172A;text-align:right;">${safeBookTitle}</td>
                </tr>
                <tr>
                  <td style="padding:6px 12px;font-size:13px;color:#64748B;">Amount Paid</td>
                  <td style="padding:6px 12px;font-size:13px;font-weight:700;color:#0F172A;text-align:right;">৳${params.amountBdt} BDT</td>
                </tr>
                <tr>
                  <td style="padding:6px 12px;font-size:13px;color:#64748B;">Payment Method &amp; TrxID</td>
                  <td style="padding:6px 12px;font-size:13px;font-weight:700;font-family:monospace;color:#0F172A;text-align:right;">${safeMethod} • ${safeTrx}</td>
                </tr>
                <tr>
                  <td style="padding:6px 12px;font-size:13px;color:#64748B;">Status</td>
                  <td style="padding:6px 12px;font-size:12px;font-weight:700;color:#B45309;text-align:right;">Pending Verification</td>
                </tr>
              </table>

              <div style="text-align:center;margin:24px 0 8px;">
                <a href="${trackUrl}" style="display:inline-block;background:#0284C7;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:700;padding:12px 24px;border-radius:10px;">
                  Track Order Status &rarr;
                </a>
              </div>
            </td>
          </tr>
          <tr>
            <td style="background:#F8FAFC;border-top:1px solid #E2E8F0;padding:16px 28px;font-size:12px;color:#64748B;text-align:center;">
              Need help? Reply or email <a href="mailto:bugtorelease@gmail.com" style="color:#0284C7;text-decoration:none;">bugtorelease@gmail.com</a> with Order ID #${safeOrderCode}.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();

  return sendBrandEmail({
    to: params.to,
    subject,
    htmlBody,
  });
}

export async function sendPaymentVerifiedEmail(params: {
  to: string;
  name: string;
  orderCode: string;
  bookTitle: string;
  transactionId: string;
  downloadUrl: string;
}): Promise<boolean> {
  const baseUrl = getSiteBaseUrl();
  const absoluteDownloadUrl = toAbsoluteUrl(params.downloadUrl);
  const trackUrl = `${baseUrl}/track-order?email=${encodeURIComponent(
    params.to
  )}&ref=${encodeURIComponent(params.orderCode)}`;
  const aiMentorUrl = `${baseUrl}/practice/ai-mentor`;

  const safeName = escapeHtml(params.name);
  const safeEmail = escapeHtml(params.to);
  const safeOrderCode = escapeHtml(params.orderCode);
  const safeBookTitle = escapeHtml(params.bookTitle);
  const safeTrx = escapeHtml(params.transactionId);

  const subject = `Payment Verified — Your Book & Practice Lab Access (#${params.orderCode})`;

  const htmlBody = `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background-color:#F8FAFC;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0F172A;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;background:#FFFFFF;border:1px solid #E2E8F0;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="background:#0F172A;padding:24px 28px;color:#FFFFFF;">
              <div style="font-family:monospace;font-size:12px;color:#10B981;font-weight:700;letter-spacing:0.06em;">&lt; BUG TO RELEASE /&gt; • VERIFIED</div>
              <h1 style="margin:8px 0 0;font-size:20px;line-height:1.3;color:#FFFFFF;">Payment Verified — Your Book &amp; Practice Lab Access</h1>
              <p style="margin:6px 0 0;font-size:13px;color:#CBD5E1;">Order #${safeOrderCode} is approved and ready to download.</p>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 28px;">
              <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#334155;">
                Hi <strong>${safeName}</strong>,<br />
                Great news! Your payment for <strong>${safeBookTitle}</strong> has been verified. You can download your PDF immediately using the button below.
              </p>

              <div style="text-align:center;margin:20px 0 24px;">
                <a href="${absoluteDownloadUrl}" style="display:inline-block;background:#10B981;color:#FFFFFF;text-decoration:none;font-size:15px;font-weight:700;padding:14px 26px;border-radius:10px;">
                  Download e-Book PDF &rarr;
                </a>
              </div>

              <div style="background:#F0F9FF;border:1px solid #BAE6FD;border-radius:12px;padding:18px;margin-bottom:20px;">
                <div style="font-size:13px;font-weight:800;color:#0369A1;margin-bottom:10px;text-transform:uppercase;letter-spacing:0.04em;">
                  Practice Lab &amp; AI Mentor Unlock Credentials
                </div>
                <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                  <tr>
                    <td style="padding:4px 0;font-size:13px;color:#334155;">Registered Email:</td>
                    <td style="padding:4px 0;font-size:13px;font-weight:700;font-family:monospace;color:#0F172A;text-align:right;">${safeEmail}</td>
                  </tr>
                  <tr>
                    <td style="padding:4px 0;font-size:13px;color:#334155;">Order ID:</td>
                    <td style="padding:4px 0;font-size:13px;font-weight:700;font-family:monospace;color:#0F172A;text-align:right;">${safeOrderCode}</td>
                  </tr>
                  <tr>
                    <td style="padding:4px 0;font-size:13px;color:#334155;">Transaction ID:</td>
                    <td style="padding:4px 0;font-size:13px;font-weight:700;font-family:monospace;color:#0F172A;text-align:right;">${safeTrx}</td>
                  </tr>
                </table>
                <p style="margin:12px 0 0;font-size:12px;line-height:1.5;color:#0369A1;">
                  <strong>How to unlock:</strong> Enter your <strong>Registered Email + Order ID</strong> on
                  <a href="${aiMentorUrl}" style="color:#0284C7;font-weight:700;">/practice/ai-mentor</a>
                  (or <a href="${trackUrl}" style="color:#0284C7;font-weight:700;">/track-order</a>)
                  to unlock <strong>10 daily AI Mentor checks</strong>, full Practice Lab progress &amp; your Certificate!
                </p>
              </div>
            </td>
          </tr>
          <tr>
            <td style="background:#F8FAFC;border-top:1px solid #E2E8F0;padding:16px 28px;font-size:12px;color:#64748B;text-align:center;">
              Bug to Release • Need support? Email <a href="mailto:bugtorelease@gmail.com" style="color:#0284C7;text-decoration:none;">bugtorelease@gmail.com</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();

  return sendBrandEmail({
    to: params.to,
    subject,
    htmlBody,
  });
}

