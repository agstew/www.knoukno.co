const { escapeHtml, buildWelcomeEmail, buildCampaignEmail, buildPasswordResetEmail } = require('../emails/templates');
const { Resend } = require('resend');
const User = require('../models/User');

const BATCH_SIZE = 100; // Resend batch endpoint limit per request

let client;
function getClient() {
  if (!client) {
    if (!process.env.RESEND_API_KEY) throw new Error('RESEND_API_KEY is not set');
    client = new Resend(process.env.RESEND_API_KEY);
  }
  return client;
}

const unsubscribeUrl = (user) =>
  `${process.env.APP_URL || 'https://www.knoukno.co'}/api/email/unsubscribe/${user.unsubscribeToken}`;

const toPayload = (user, content) => ({
  from: process.env.EMAIL_FROM || 'Kno U Kno <hello@knoukno.co>',
  to: user.email,
  ...content,
});

async function sendWelcomeEmail(user) {
  const content = buildWelcomeEmail({ name: user.name, unsubscribeUrl: unsubscribeUrl(user) });
  const { data, error } = await getClient().emails.send(toPayload(user, content));
  if (error) throw new Error(`Resend error: ${error.message}`);
  await User.updateOne({ _id: user._id }, { welcomeEmailSentAt: new Date() });
  return data.id;
}

// Called once a payment completes: upgrades the user to the backend tier and sends the welcome email once.
// Admin accounts keep their role.
async function handlePaymentCompleted(userId) {
  const existing = await User.findById(userId);
  if (!existing) throw new Error('User not found');

  const role = existing.role === 'admin' ? 'admin' : 'backend';
  const user = await User.findByIdAndUpdate(
    userId,
    { paid: true, paidAt: new Date(), role },
    { new: true }
  );
  if (user.welcomeEmailSentAt) return { sent: false, reason: 'already-sent' };
  await sendWelcomeEmail(user);
  return { sent: true };
}

async function sendPasswordReset(user, token) {
  const resetUrl = `${process.env.APP_URL || 'https://www.knoukno.co'}/reset-password?token=${token}`;
  const { data, error } = await getClient().emails.send(toPayload(user, buildPasswordResetEmail({ resetUrl })));
  if (error) throw new Error(`Resend error: ${error.message}`);
  return data.id;
}

async function sendCampaignToOne(userId, { subject, body }) {
  const user = await User.findById(userId);
  if (!user) throw new Error('User not found');
  const content = buildCampaignEmail({ name: user.name, subject, body, unsubscribeUrl: unsubscribeUrl(user) });
  const { data, error } = await getClient().emails.send(toPayload(user, content));
  if (error) throw new Error(`Resend error: ${error.message}`);
  return { sent: 1, id: data.id };
}

// Sends to every opted-in user in batches of 100.
async function sendCampaignToAll({ subject, body }) {
  const users = await User.find({ emailOptIn: true }).lean();
  let sent = 0;
  for (let i = 0; i < users.length; i += BATCH_SIZE) {
    const chunk = users.slice(i, i + BATCH_SIZE).map((user) =>
      toPayload(user, buildCampaignEmail({ name: user.name, subject, body, unsubscribeUrl: unsubscribeUrl(user) }))
    );
    const { error } = await getClient().batch.send(chunk);
    if (error) throw new Error(`Resend batch error after ${sent} sent: ${error.message}`);
    sent += chunk.length;
  }
  return { sent };
}

async function getCounts() {
  const [users, paid, optedIn] = await Promise.all([
    User.countDocuments({}),
    User.countDocuments({ paid: true }),
    User.countDocuments({ emailOptIn: true }),
  ]);
  return { users, paid, optedIn };
}

async function setOptIn(userId, optIn) {
  return User.findByIdAndUpdate(userId, { emailOptIn: optIn }, { new: true }).select('emailOptIn');
}

module.exports = {
  escapeHtml,
  sendWelcomeEmail,
  sendPasswordReset,
  handlePaymentCompleted,
  sendCampaignToOne,
  sendCampaignToAll,
  getCounts,
  setOptIn,
};
