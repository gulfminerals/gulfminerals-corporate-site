import nodemailer from "nodemailer";
import { siteConfig } from "@/lib/config";

export async function sendMail(to: string, subject: string, html: string) {
  const host = process.env.SMTP_HOST || process.env.SMTP_SERVER;
  if (!host || !process.env.SMTP_USER || !process.env.SMTP_PASSWORD) {
    console.warn("SMTP is not configured; email skipped:", subject, "to", to);
    return { sent: false, reason: "SMTP_NOT_CONFIGURED" as const };
  }
  const transporter = nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user: process.env.SMTP_USER!, pass: process.env.SMTP_PASSWORD! },
  });
  await transporter.sendMail({
    from: process.env.SMTP_FROM || process.env.SMTP_USER,
    to,
    subject,
    html,
  });
  return { sent: true as const };
}

export const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!)
  );

export function renderEmailTemplate(title: string, bodyHtml: string): string {
  return `<!DOCTYPE html>
<html lang="en">
<body style="margin:0;padding:0;background:#F4F2EE;font-family:Arial,Helvetica,sans-serif;color:#1E293B;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="background:#FFFFFF;border:1px solid #E2DDD5;border-radius:8px;overflow:hidden;">
          <tr>
            <td style="background:#0B131E;padding:24px 28px;border-bottom:3px solid #C88A2E;">
              <div style="font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#C88A2E;font-weight:bold;">${escapeHtml(siteConfig.tagline)}</div>
              <div style="font-size:22px;color:#FFFFFF;font-weight:bold;margin-top:4px;">${escapeHtml(siteConfig.name)}</div>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <h2 style="margin:0 0 16px;font-size:20px;color:#0B131E;">${escapeHtml(title)}</h2>
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background:#F8F7F4;padding:18px 28px;border-top:1px solid #E2DDD5;font-size:12px;color:#64748B;">
              ${escapeHtml(siteConfig.name)} &bull; ${escapeHtml(siteConfig.contact.location)}<br/>
              ${escapeHtml(siteConfig.contact.phone)} &bull; ${escapeHtml(siteConfig.contact.email)}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
