const API_URL = "https://api.brevo.com/v3/smtp/email";

function escapeHtml(value = "") {
  return String(value).replace(/[&<>\"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;",
  })[char]);
}

export async function sendMemberWelcomeEmail({ email, name, memberId, tier, expiry, qrUrl }) {
  const apiKey = process.env.BREVO_API_KEY;
  const senderEmail = process.env.BREVO_SENDER_EMAIL;
  const senderName = process.env.BREVO_SENDER_NAME || "IronPulse Gym";

  if (!apiKey || !senderEmail) {
    return { sent: false, skipped: true, reason: "BREVO_API_KEY or BREVO_SENDER_EMAIL is not configured" };
  }
  if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
    return { sent: false, skipped: true, reason: "A valid member email address is required" };
  }

  const safeName = escapeHtml(name || "Member");
  const safeMemberId = escapeHtml(memberId);
  const safeTier = escapeHtml(tier);
  const safeExpiry = escapeHtml(expiry);
  const safeQrUrl = escapeHtml(qrUrl);
  const htmlContent = `
    <!doctype html><html><body style="margin:0;background:#f3f4f6;font-family:Arial,sans-serif;color:#171717;padding:28px 12px">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:16px;overflow:hidden">
        <div style="background:#111827;padding:28px;text-align:center;color:#ffffff">
          <div style="font-size:25px;font-weight:800;letter-spacing:2px">IRONPULSE GYM</div>
          <p style="margin:8px 0 0;color:#d1d5db">STRONGER EVERY DAY</p>
        </div>
        <div style="padding:30px">
          <h1 style="margin:0 0 12px;font-size:24px">Welcome, ${safeName}! 💪</h1>
          <p style="line-height:1.6;color:#4b5563">Your IronPulse Gym membership has been created successfully. Here are your membership details:</p>
          <div style="background:#f9fafb;border:1px solid #e5e7eb;border-radius:12px;padding:18px;line-height:1.9">
            <div><strong>Member ID:</strong> ${safeMemberId}</div>
            <div><strong>Membership plan:</strong> ${safeTier}</div>
            <div><strong>Valid until:</strong> ${safeExpiry}</div>
          </div>
          <h2 style="font-size:18px;margin:26px 0 10px">Your gym entry QR pass</h2>
          <p style="color:#4b5563;line-height:1.6">Show this QR code at the gym entrance for check-in.</p>
          <div style="text-align:center;padding:12px"><a href="${safeQrUrl}" target="_blank"><img src="${safeQrUrl}" alt="IronPulse member QR code" width="220" height="220" style="width:220px;height:220px;max-width:100%" /></a></div>
          <p style="text-align:center"><a href="${safeQrUrl}" style="display:inline-block;background:#06b6d4;color:#06202a;text-decoration:none;font-weight:bold;padding:13px 22px;border-radius:8px">Open my QR pass</a></p>
          <p style="font-size:13px;color:#6b7280;line-height:1.6">Keep this email safe. Your QR pass is personal; do not share it with anyone.</p>
        </div>
        <div style="background:#f9fafb;padding:18px;text-align:center;color:#6b7280;font-size:12px">Thank you for choosing IronPulse Gym.</div>
      </div>
    </body></html>`;

  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "api-key": apiKey, "Content-Type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: senderName, email: senderEmail },
      to: [{ email, name: name || "Member" }],
      subject: `Welcome to IronPulse Gym — your ${memberId} membership details`,
      htmlContent,
      textContent: `Welcome to IronPulse Gym, ${name}! Member ID: ${memberId}. Plan: ${tier}. Valid until: ${expiry}. Your QR pass: ${qrUrl}`,
      tags: ["ironpulse-member-welcome"],
    }),
    signal: AbortSignal.timeout(20000),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const detail = data.message || data.code || `Brevo HTTP ${response.status}`;
    return { sent: false, skipped: false, reason: detail };
  }
  return { sent: true, messageId: data.messageId || null };
}
