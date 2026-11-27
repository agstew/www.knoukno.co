const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);

const wrapHtml = (inner, unsubscribeUrl) => `<!doctype html>
<html>
  <body style="margin:0;padding:24px;background:#ffffff;font-family:Arial,Helvetica,sans-serif;color:#000000;">
    <div style="max-width:600px;margin:0 auto;">
      <h1 style="color:#1e90ff;margin:0 0 16px;">Kno U Kno</h1>
      <p style="font-style:italic;color:#b8860b;margin:0 0 24px;">Know you know.</p>
      ${inner}
      <hr style="border:none;border-top:1px solid #d4af37;margin:32px 0 16px;" />
      <p style="font-size:12px;color:#555555;">
        You are receiving this email because you have an account with Kno U Kno.
        <a href="${escapeHtml(unsubscribeUrl)}" style="color:#1e90ff;">Opt out of marketing emails</a>.
      </p>
    </div>
  </body>
</html>`;

function buildWelcomeEmail({ name, unsubscribeUrl }) {
  const greeting = name ? `Hi ${name}` : 'Hi there';
  const subject = 'Welcome to Kno U Kno - Know you know.';
  const text = [
    `${greeting},`,
    '',
    'Thank you for your payment. Your Kno U Kno account is now active.',
    'Log in to start your business questions, examples, and answers.',
    '',
    `Opt out of marketing emails: ${unsubscribeUrl}`,
  ].join('\n');

  const html = wrapHtml(
    `<p>${escapeHtml(greeting)},</p>
     <p>Thank you for your payment. Your Kno U Kno account is now active.</p>
     <p>Log in to start your business questions, examples, and answers.</p>`,
    unsubscribeUrl
  );

  return { subject, html, text };
}

function buildCampaignEmail({ name, subject, body, unsubscribeUrl }) {
  const greeting = name ? `Hi ${name}` : 'Hi there';
  const paragraphs = String(body)
    .split(/\n{2,}/)
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, '<br />')}</p>`)
    .join('');

  return {
    subject,
    html: wrapHtml(`<p>${escapeHtml(greeting)},</p>${paragraphs}`, unsubscribeUrl),
    text: `${greeting},\n\n${body}\n\nOpt out of marketing emails: ${unsubscribeUrl}`,
  };
}

function buildPasswordResetEmail({ resetUrl }) {
  const subject = 'Reset your Kno U Kno password';
  const text = [
    'We received a request to reset your Kno U Kno password.',
    '',
    `Reset it here (valid for 1 hour): ${resetUrl}`,
    '',
    'If you did not request this, you can ignore this email.',
  ].join('\n');

  const html = wrapHtml(
    `<p>We received a request to reset your Kno U Kno password.</p>
     <p><a href="${escapeHtml(resetUrl)}">Reset your password</a> (valid for 1 hour).</p>
     <p>If you did not request this, you can ignore this email.</p>`,
    resetUrl
  );

  return { subject, html, text };
}

module.exports = { escapeHtml, buildWelcomeEmail, buildCampaignEmail, buildPasswordResetEmail };
