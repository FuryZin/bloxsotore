const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.ethereal.email',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER || '',
    pass: process.env.SMTP_PASS || '',
  },
});

async function sendVerificationCode(email, code) {
  console.log(`\n========================================`);
  console.log(`🔑 CÓDIGO DE ACESSO PARA [${email}]: ${code}`);
  console.log(`========================================\n`);

  if (!process.env.SMTP_USER) {
    return true; // Se não houver SMTP configurado no Railway, o código acima já saiu nos Logs!
  }

  const mailOptions = {
    from: `"BloxStore Pro" <${process.env.SMTP_USER}>`,
    to: email,
    subject: `Seu código de acesso: ${code}`,
    html: `
      <div style="background-color: #0b0f19; color: #ffffff; padding: 30px; font-family: sans-serif; border-radius: 10px;">
        <h2 style="color: #f59e0b; margin-top: 0;">BloxStore Pro</h2>
        <p style="font-size: 16px;">Você solicitou acesso à sua conta. Use o código abaixo:</p>
        <div style="background-color: #111827; padding: 15px; border-radius: 8px; font-size: 28px; font-weight: bold; letter-spacing: 5px; color: #f59e0b; text-align: center; margin: 20px 0;">
          ${code}
        </div>
        <p style="color: #9ca3af; font-size: 12px;">Válido por 10 minutos. Se você não solicitou este e-mail, desconsidere.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return true;
  } catch (err) {
    console.error('Erro ao enviar e-mail:', err);
    return false;
  }
}

module.exports = { sendVerificationCode };
