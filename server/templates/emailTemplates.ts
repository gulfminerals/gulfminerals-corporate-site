import { escapeHtml } from '../utils/escapeHtml.js';

export interface EmailRow {
  label: string;
  value: string;
}

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

function renderTableRows(rows: EmailRow[]): string {
  return rows
    .map(
      (r) => `
      <tr>
        <td style="padding:8px 12px;border-bottom:1px solid #DCE3EC;color:#5A6B80;font-size:13px;width:36%;vertical-align:top;">${escapeHtml(r.label)}</td>
        <td style="padding:8px 12px;border-bottom:1px solid #DCE3EC;color:#0B192C;font-size:13px;font-weight:600;vertical-align:top;">${escapeHtml(r.value)}</td>
      </tr>`,
    )
    .join('');
}

export function buildInternalEnquiryEmail(params: {
  subject: string;
  heading: string;
  reference: string;
  submittedAtOman: string;
  customerRows: EmailRow[];
  detailRows: EmailRow[];
  attachmentNames: string[];
  siteUrl: string;
}): RenderedEmail {
  const logoSrc = params.siteUrl
    ? `${params.siteUrl}/assets/gulf-minerals-logo.png`
    : '';

  const attachmentsBlockHtml =
    params.attachmentNames.length > 0
      ? `<p style="margin:12px 0 0;font-size:13px;color:#3D4E63;"><strong>Attachments (${params.attachmentNames.length}):</strong> ${params.attachmentNames.map(escapeHtml).join(', ')}</p>`
      : `<p style="margin:12px 0 0;font-size:13px;color:#5A6B80;">No files attached.</p>`;

  const html = `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background-color:#F3F6FA;font-family:Arial,Helvetica,sans-serif;color:#3D4E63;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F3F6FA;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="640" cellspacing="0" cellpadding="0" style="max-width:640px;width:100%;background-color:#FFFFFF;border:1px solid #DCE3EC;border-radius:6px;overflow:hidden;">
          <tr>
            <td style="padding:20px 24px;border-bottom:3px solid #C69C3F;background-color:#FFFFFF;">
              ${logoSrc ? `<img src="${escapeHtml(logoSrc)}" alt="Gulf Minerals International Trading LLC" height="44" style="display:block;height:44px;width:auto;" />` : `<strong style="font-size:18px;color:#0B284D;">Gulf Minerals International Trading LLC</strong>`}
            </td>
          </tr>
          <tr>
            <td style="padding:24px;">
              <p style="margin:0 0 6px;font-size:12px;color:#8C6416;text-transform:uppercase;letter-spacing:0.06em;">Internal Notification</p>
              <h1 style="margin:0 0 8px;font-size:20px;color:#0B192C;">${escapeHtml(params.heading)}</h1>
              <p style="margin:0 0 20px;font-size:13px;color:#5A6B80;">Reference: <strong style="color:#0B284D;">${escapeHtml(params.reference)}</strong> · ${escapeHtml(params.submittedAtOman)} (Oman time)</p>

              <h2 style="margin:0 0 8px;font-size:14px;color:#0B284D;">Customer Details</h2>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #DCE3EC;border-collapse:collapse;margin-bottom:20px;">
                ${renderTableRows(params.customerRows)}
              </table>

              <h2 style="margin:0 0 8px;font-size:14px;color:#0B284D;">Submitted Requirement</h2>
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #DCE3EC;border-collapse:collapse;">
                ${renderTableRows(params.detailRows)}
              </table>

              ${attachmentsBlockHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:16px 24px;background-color:#F3F6FA;border-top:1px solid #DCE3EC;font-size:12px;color:#5A6B80;">
              Gulf Minerals International Trading LLC · North Al Batinah Governorate, P.O. Box 80, Postal Code 327, Sohar, Sultanate of Oman
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    params.heading,
    `Reference: ${params.reference}`,
    `Submitted: ${params.submittedAtOman} (Asia/Muscat)`,
    '',
    'Customer Details:',
    ...params.customerRows.map((r) => `- ${r.label}: ${r.value}`),
    '',
    'Submitted Requirement:',
    ...params.detailRows.map((r) => `- ${r.label}: ${r.value}`),
    '',
    `Attachments: ${params.attachmentNames.length > 0 ? params.attachmentNames.join(', ') : 'None'}`,
  ].join('\n');

  return { subject: params.subject, html, text };
}

export function buildCustomerAckEmail(params: {
  customerName: string;
  reference: string;
  summaryRows: EmailRow[];
  groupSiteUrl: string;
  siteUrl: string;
}): RenderedEmail {
  const subject = `Thank You for Your Enquiry | Gulf Minerals | ${params.reference}`;
  const logoSrc = params.siteUrl
    ? `${params.siteUrl}/assets/gulf-minerals-logo.png`
    : '';

  const html = `<!doctype html>
<html lang="en">
<body style="margin:0;padding:0;background-color:#F3F6FA;font-family:Arial,Helvetica,sans-serif;color:#3D4E63;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F3F6FA;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background-color:#FFFFFF;border:1px solid #DCE3EC;border-radius:6px;overflow:hidden;">
          <tr>
            <td style="padding:20px 24px;border-bottom:3px solid #C69C3F;">
              ${logoSrc ? `<img src="${escapeHtml(logoSrc)}" alt="Gulf Minerals International Trading LLC" height="44" style="display:block;height:44px;width:auto;" />` : `<strong style="font-size:18px;color:#0B284D;">Gulf Minerals International Trading LLC</strong>`}
            </td>
          </tr>
          <tr>
            <td style="padding:26px 24px;font-size:14px;line-height:1.6;color:#3D4E63;">
              <p style="margin:0 0 14px;">Dear ${escapeHtml(params.customerName)},</p>
              <p style="margin:0 0 14px;">
                Thank you for contacting Gulf Minerals International Trading LLC. We have received your enquiry and our team will review the submitted requirements.
              </p>
              <p style="margin:0 0 18px;">
                Your enquiry reference number is <strong style="color:#0B284D;">${escapeHtml(params.reference)}</strong>. Please retain this reference for future correspondence.
              </p>

              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border:1px solid #DCE3EC;border-collapse:collapse;margin-bottom:18px;">
                ${renderTableRows(params.summaryRows)}
              </table>

              <p style="margin:0 0 18px;">We appreciate the opportunity to assist you.</p>
              <p style="margin:0;color:#0B192C;">
                Best regards,<br />
                <strong>Gulf Minerals International Trading LLC</strong><br />
                North Al Batinah Governorate, P.O. Box 80, Postal Code 327<br />
                Sohar, Sultanate of Oman<br />
                <a href="mailto:info@gulfminerals.net" style="color:#0B284D;">info@gulfminerals.net</a>
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:14px 24px;background-color:#F3F6FA;border-top:1px solid #DCE3EC;font-size:12px;color:#5A6B80;">
              Part of <a href="${escapeHtml(params.groupSiteUrl)}" style="color:#0B284D;text-decoration:underline;">Terra Axis Group</a>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    `Dear ${params.customerName},`,
    '',
    'Thank you for contacting Gulf Minerals International Trading LLC. We have received your enquiry and our team will review the submitted requirements.',
    `Your enquiry reference number is ${params.reference}. Please retain this reference for future correspondence.`,
    '',
    'Summary:',
    ...params.summaryRows.map((r) => `- ${r.label}: ${r.value}`),
    '',
    'We appreciate the opportunity to assist you.',
    '',
    'Best regards,',
    'Gulf Minerals International Trading LLC',
    'North Al Batinah Governorate, P.O. Box 80, Postal Code 327, Sohar, Sultanate of Oman',
    'info@gulfminerals.net',
    '',
    `Part of Terra Axis Group (${params.groupSiteUrl})`,
  ].join('\n');

  return { subject, html, text };
}
