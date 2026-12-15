const escapeHtml = s => s.replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);

async function sendMail(payload) {
  const res = await fetch('https://api.brevo.com/v3/smtp/email', {
    method: 'POST',
    headers: { 'api-key': process.env.BREVO_API_KEY, 'content-type': 'application/json' },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${await res.text()}`);
}

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'method' });

  const { BREVO_API_KEY, BREVO_SENDER, CONTACT_TO } = process.env;
  if (!BREVO_API_KEY || !BREVO_SENDER || !CONTACT_TO) return res.status(503).json({ error: 'config' });

  const body = req.body || {};
  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const message = String(body.message || '').trim();

  if (body.website) return res.status(200).json({ ok: true });
  if (!name || name.length > 80 || !message || message.length > 4000 || email.length > 120
      || !/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)) {
    return res.status(400).json({ error: 'fields' });
  }

  const sender = { name: 'Salwa Dinar', email: BREVO_SENDER };
  try {
    await sendMail({
      sender,
      to: [{ email: CONTACT_TO }],
      replyTo: { email, name },
      subject: `Portfolio : message de ${name.replace(/[\r\n]+/g, ' ')}`,
      htmlContent: `<p><b>${escapeHtml(name)}</b> (${escapeHtml(email)})</p><p>${escapeHtml(message).replace(/\n/g, '<br>')}</p>`,
    });
  } catch (err) {
    console.error(err);
    return res.status(502).json({ error: 'send' });
  }

  const en = body.lang === 'en';
  try {
    await sendMail({
      sender,
      to: [{ email }],
      replyTo: { email: CONTACT_TO, name: 'Salwa Dinar' },
      subject: en ? 'Your message has been received' : 'Votre message est bien arrivé',
      htmlContent: en
        ? '<p>Hello,</p><p>Thank you for writing to me through my portfolio. I have received your message and will get back to you soon.</p><p>Salwa Dinar</p>'
        : '<p>Bonjour,</p><p>Merci de m’avoir écrit depuis mon portfolio. J’ai bien reçu votre message et je reviens vers vous rapidement.</p><p>Salwa Dinar</p>',
    });
  } catch (err) {
    console.error(err);
  }
  return res.status(200).json({ ok: true });
};
