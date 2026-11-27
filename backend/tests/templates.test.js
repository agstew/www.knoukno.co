const { buildWelcomeEmail, buildCampaignEmail } = require('../src/emails/templates');

const url = 'https://www.knoukno.co/api/email/unsubscribe/abc';

describe('email templates', () => {
  test('escapes HTML in the user name of the welcome email', () => {
    const { html, text } = buildWelcomeEmail({ name: '<script>alert(1)</script>', unsubscribeUrl: url });
    expect(html).not.toContain('<script>');
    expect(html).toContain('&lt;script&gt;');
    expect(text).toContain('<script>');
  });

  test('escapes the admin body and keeps paragraph breaks', () => {
    const { html } = buildCampaignEmail({
      name: 'Ann',
      subject: 'Hi',
      body: 'First <b>line</b>\n\nSecond',
      unsubscribeUrl: url,
    });
    expect(html).toContain('First &lt;b&gt;line&lt;/b&gt;');
    expect(html).toContain('<p>Second</p>');
  });

  test('includes the opt-out link in both HTML and text', () => {
    const { html, text } = buildWelcomeEmail({ name: '', unsubscribeUrl: url });
    expect(html).toContain(url);
    expect(text).toContain(url);
  });
});
