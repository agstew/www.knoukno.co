import { Resend } from 'resend';

let client;

export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY);
}

// Without a key, emails are logged and skipped so the rest of the app still works in development.
export async function sendEmail({ to, subject, html, text }) {
  if (!isEmailConfigured()) {
    console.warn(`[email] RESEND_API_KEY not set; skipped "${subject}" to ${to}`);
    return { skipped: true };
  }

  client ??= new Resend(process.env.RESEND_API_KEY);
  const { error } = await client.emails.send({
    from: process.env.EMAIL_FROM || 'Kno U Kno <knoukno@knoukno.co>',
    to,
    subject,
    html,
    text,
  });
  if (error) throw new Error(`Resend error: ${error.message}`);
  return { skipped: false };
}
