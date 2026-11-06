/**
 * Transactional email service for Operant CMMS.
 * Supports:
 *  1. Gmail SMTP (via Nodemailer & Google App Password)
 *  2. Resend REST API (via RESEND_API_KEY)
 *  3. Local mock console logging
 */

import { getBaseUrl } from "@/lib/url";

interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

export interface EmailResult {
  success: boolean;
  id?: string;
  mock?: boolean;
  error?: string;
}

async function sendViaNodemailer({ to, subject, html, text }: SendEmailOptions): Promise<EmailResult> {
  const user = process.env.SMTP_USER || process.env.GMAIL_USER;
  const pass = (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, ""); // strip any pasted spaces
  const host = process.env.SMTP_HOST || "smtp.gmail.com";
  const port = parseInt(process.env.SMTP_PORT || "465", 10);
  const secure = port === 465;
  const from = process.env.SMTP_FROM || `Operant <${user}>`;

  if (!user || !pass) {
    return { success: false, error: "Missing Gmail credentials (GMAIL_USER / GMAIL_APP_PASSWORD)" };
  }

  try {
    const nodemailer = await import("nodemailer");
    const transporter = nodemailer.createTransport({
      host,
      port,
      secure,
      auth: { user, pass },
    });

    const info = await transporter.sendMail({
      from,
      to,
      subject,
      html,
      text,
    });

    console.log(`[GMAIL SMTP SUCCESS] Sent email to ${Array.isArray(to) ? to.join(", ") : to} (MsgId: ${info.messageId})`);
    return { success: true, id: info.messageId };
  } catch (err: any) {
    console.error("[GMAIL SMTP ERROR]", err);
    return { 
      success: false, 
      error: err?.message || "Failed to dispatch email via Gmail SMTP" 
    };
  }
}

async function sendViaResend({ to, subject, html, text }: SendEmailOptions): Promise<EmailResult> {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL || "Operant <onboarding@resend.dev>";
  const toList = Array.isArray(to) ? to : [to];

  if (!apiKey) {
    return { success: false, error: "Missing RESEND_API_KEY" };
  }

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey.trim()}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: toList,
        subject,
        html,
        text,
      }),
    });

    const data = await res.json();

    if (!res.ok) {
      console.warn(`[RESEND API ERROR] ${res.status}:`, data);
      return { 
        success: false, 
        error: data?.message || `Resend error (${res.status})` 
      };
    }

    console.log(`[RESEND SUCCESS] Sent email to ${toList.join(", ")} (ID: ${data.id})`);
    return { success: true, id: data.id };
  } catch (err: any) {
    console.error("[RESEND NETWORK/DISPATCH ERROR]", err);
    return { 
      success: false, 
      error: err?.message || "Failed to dispatch email via Resend" 
    };
  }
}

/**
 * Universal email dispatcher:
 * 1. Checks if Gmail SMTP (GMAIL_USER / GMAIL_APP_PASSWORD) is provided.
 * 2. Checks if Resend API (RESEND_API_KEY) is provided.
 * 3. Falls back to development console logging.
 */
async function sendEmail(options: SendEmailOptions): Promise<EmailResult> {
  const hasGmailConfig = !!((process.env.SMTP_USER || process.env.GMAIL_USER) && (process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD));
  
  if (hasGmailConfig) {
    return await sendViaNodemailer(options);
  }

  if (process.env.RESEND_API_KEY) {
    return await sendViaResend(options);
  }

  console.log("====================================");
  console.log(`[EMAIL MOCK - NO EMAIL PROVIDER CONFIGURED]`);
  console.log(`To: ${Array.isArray(options.to) ? options.to.join(", ") : options.to}`);
  console.log(`Subject: ${options.subject}`);
  console.log("====================================");
  return { success: true, mock: true };
}

export async function sendTeamInviteEmail(
  email: string,
  token: string,
  inviterName: string,
  role = "TEAM MEMBER",
  tenantName = "Operant Workspace",
  explicitBaseUrl?: string
): Promise<EmailResult> {
  const baseUrl = await getBaseUrl(explicitBaseUrl);
  const inviteLink = `${baseUrl}/accept-invite?token=${token}`;

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <title>Invitation to join ${tenantName}</title>
</head>
<body style="margin: 0; padding: 0; background-color: #0c0e12; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #f3f4f6;">
  <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color: #0c0e12; padding: 40px 20px;">
    <tr>
      <td align="center">
        <table width="100%" max-width="560px" style="max-width: 560px; background-color: #161a22; border: 1px solid #232936; border-radius: 12px; overflow: hidden; padding: 36px 32px; box-shadow: 0 10px 25px rgba(0,0,0,0.5);">
          <!-- Logo / Header -->
          <tr>
            <td style="padding-bottom: 24px; border-bottom: 1px solid #232936;">
              <span style="font-size: 22px; font-weight: 700; color: #10b981; letter-spacing: -0.5px;">OPERANT</span>
              <span style="font-size: 13px; color: #9ca3af; margin-left: 8px; text-transform: uppercase; letter-spacing: 1px;">CMMS</span>
            </td>
          </tr>

          <!-- Heading -->
          <tr>
            <td style="padding-top: 28px; padding-bottom: 12px;">
              <h1 style="margin: 0; font-size: 22px; font-weight: 700; color: #ffffff; line-height: 1.3;">
                You've been invited to join ${tenantName}
              </h1>
            </td>
          </tr>

          <!-- Intro copy -->
          <tr>
            <td style="padding-bottom: 24px; font-size: 15px; line-height: 1.6; color: #d1d5db;">
              <strong style="color: #ffffff;">${inviterName}</strong> has invited you to join the 
              <strong style="color: #ffffff;">${tenantName}</strong> maintenance workspace on Operant with the role of 
              <span style="display: inline-block; background-color: rgba(16, 185, 129, 0.15); color: #34d399; font-weight: 600; padding: 2px 8px; border-radius: 4px; font-size: 13px; text-transform: uppercase; border: 1px solid rgba(16, 185, 129, 0.3);">${role}</span>.
            </td>
          </tr>

          <!-- Action Button -->
          <tr>
            <td align="center" style="padding-top: 8px; padding-bottom: 32px;">
              <a href="${inviteLink}" target="_blank" style="display: inline-block; background-color: #059669; color: #ffffff; text-decoration: none; font-size: 15px; font-weight: 600; padding: 14px 32px; border-radius: 8px; box-shadow: 0 4px 12px rgba(5, 150, 105, 0.35);">
                Accept Invitation & Set Password
              </a>
            </td>
          </tr>

          <!-- Fallback URL -->
          <tr>
            <td style="padding-top: 16px; border-top: 1px solid #232936; font-size: 13px; color: #9ca3af; line-height: 1.5;">
              If the button above does not work, copy and paste this link into your browser:
              <br>
              <a href="${inviteLink}" style="color: #10b981; word-break: break-all; text-decoration: underline; font-size: 12px;">${inviteLink}</a>
            </td>
          </tr>

          <!-- Expiry Notice -->
          <tr>
            <td style="padding-top: 20px; font-size: 12px; color: #6b7280; line-height: 1.4;">
              ⏰ This invitation was sent to <strong>${email}</strong> and will expire in 7 days. If you were not expecting this invitation, you can safely ignore this email.
            </td>
          </tr>
        </table>

        <!-- Footer -->
        <table width="100%" max-width="560px" style="max-width: 560px; margin-top: 20px; text-align: center;">
          <tr>
            <td style="font-size: 12px; color: #4b5563;">
              Operant — Modern Asset & Maintenance Management SaaS
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  const text = `
You've been invited to join ${tenantName} on Operant!

${inviterName} has invited you to join as a ${role}.

Accept your invitation and set your password by visiting this link:
${inviteLink}

This link is valid for 7 days.
  `.trim();

  return await sendEmail({
    to: email,
    subject: `Invitation to join ${tenantName} on Operant`,
    html,
    text,
  });
}

export async function sendPasswordResetEmail(email: string, token: string, explicitBaseUrl?: string): Promise<EmailResult> {
  const baseUrl = await getBaseUrl(explicitBaseUrl);
  const resetLink = `${baseUrl}/reset-password?token=${token}`;

  const html = `
<!DOCTYPE html>
<html>
<body style="font-family: sans-serif; background-color: #0c0e12; color: #f3f4f6; padding: 40px 20px;">
  <div style="max-width: 500px; margin: auto; background-color: #161a22; padding: 30px; border-radius: 8px; border: 1px solid #232936;">
    <h2 style="color: #ffffff; margin-top: 0;">Reset Your Operant Password</h2>
    <p style="color: #d1d5db; line-height: 1.5;">We received a request to reset your password. Click the link below to choose a new password:</p>
    <div style="text-align: center; margin: 30px 0;">
      <a href="${resetLink}" style="background-color: #059669; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600;">Reset Password</a>
    </div>
    <p style="font-size: 12px; color: #9ca3af;">This link will expire in 1 hour. If you didn't request a password reset, you can safely ignore this email.</p>
  </div>
</body>
</html>
  `.trim();

  return await sendEmail({
    to: email,
    subject: "Reset your Operant password",
    html,
    text: `Reset your password at: ${resetLink}`,
  });
}

export async function sendVerificationEmail(email: string, token: string, explicitBaseUrl?: string): Promise<EmailResult> {
  const baseUrl = await getBaseUrl(explicitBaseUrl);
  const verifyLink = `${baseUrl}/verify-email?token=${token}`;

  const html = `
<!DOCTYPE html>
<html>
<body style="font-family: sans-serif; background-color: #0c0e12; color: #f3f4f6; padding: 40px 20px;">
  <div style="max-width: 500px; margin: auto; background-color: #161a22; padding: 30px; border-radius: 8px; border: 1px solid #232936;">
    <h2 style="color: #ffffff; margin-top: 0;">Verify Your Email</h2>
    <p style="color: #d1d5db; line-height: 1.5;">Please click the button below to verify your email address for your Operant account:</p>
    <div style="text-align: center; margin: 30px 0;">
      <a href="${verifyLink}" style="background-color: #059669; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: 600;">Verify Email</a>
    </div>
  </div>
</body>
</html>
  `.trim();

  return await sendEmail({
    to: email,
    subject: "Verify your email address - Operant",
    html,
    text: `Verify your email at: ${verifyLink}`,
  });
}
