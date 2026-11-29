const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');

const layout = (body) => `<div style="font-family:Arial,sans-serif;color:#000;max-width:560px;margin:0 auto">
  <h1 style="color:#1e90ff;margin-bottom:0">Kno U Kno</h1>
  <p style="color:#b8860b;margin-top:0">Know you know.</p>
  ${body}
</div>`;

export function welcomeEmail({ appUrl }) {
  return {
    subject: 'Welcome to Kno U Kno',
    text: `Welcome to Kno U Kno. Start your questions here: ${appUrl}`,
    html: layout(`<p>Welcome to Kno U Kno. Your subscription is active.</p>
  <p><a href="${appUrl}" style="color:#1e90ff">Start your questions</a></p>`),
  };
}

export function optInRequestEmail({ inUrl, outUrl }) {
  return {
    subject: 'Stay in touch with Kno U Kno?',
    text: `Would you like to receive Kno U Kno emails?\nYes: ${inUrl}\nNo: ${outUrl}`,
    html: layout(`<p>Would you like to receive Kno U Kno emails?</p>
  <p><a href="${inUrl}" style="color:#1e90ff">Yes, keep me subscribed</a></p>
  <p><a href="${outUrl}" style="color:#888">No, unsubscribe me</a></p>`),
  };
}

export function renewalReminderEmail({ endsAt, appUrl }) {
  const date = endsAt.toDateString();
  return {
    subject: 'Your Kno U Kno subscription renews soon',
    text: `Your subscription ends on ${date}. Renew here: ${appUrl}`,
    html: layout(`<p>Your subscription ends on <strong>${escapeHtml(date)}</strong>.</p>
  <p><a href="${appUrl}" style="color:#1e90ff">Renew now</a></p>`),
  };
}

export function broadcastEmail({ subject, text }) {
  return {
    subject,
    text,
    html: layout(`<p>${escapeHtml(text).replace(/\n/g, '<br>')}</p>`),
  };
}
