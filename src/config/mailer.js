const nodemailer = require('nodemailer');

// Configuração direta para envio via Gmail
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER, // Seu e-mail Gmail
    pass: process.env.EMAIL_PASS, // A senha de 16 dígitos do Google
  },
});

async function sendVerificationCode(email, code) {
  const mailOptions = {
    from: `"BloxStore Pro" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: `${code} é o seu código de acesso à BloxStore`,
    html: `
      <div style="background-color: #080c16; color: #ffffff; padding: 40px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; border-radius: 16px; max-width: 500px; margin: 0 auto; border: 1px solid #1f2937;">
        <div style="text-align: center; margin-bottom: 24px;">
          <h1 style="color: #f59e0b; margin: 0; font-size: 26px; font-weight: 800; letter-spacing: 1px;">BLOXSTORE PRO</h1>
          <p style="color: #9ca3af; font-size: 14px; margin-top: 4px;">Autenticação de Segurança</p>
        </div>

        <p style="font-size: 15px; color: #e5e7eb; line-height: 1.5;">Olá,</p>
        <p style="font-size: 15px; color: #9ca3af; line-height: 1.5;">Recebemos uma solicitação de login para a sua conta. Utilize o código de verificação abaixo:</p>

        <div style="background-color: #0f172a; border: 2px dashed #f59e0b; border-radius: 12px; padding: 20px; text-align: center; margin: 28px 0;">
          <span style="font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #f59e0b; font-family: monospace;">${code}</span>
        </div>

        <p style="color: #9ca3af; font-size: 13px; line-height: 1.4;">
          ⏳ <strong>Este código expira em 10 minutos.</strong><br>
          Se você não solicitou este código, ignore este e-mail com segurança. Ninguém da equipe da BloxStore solicitará seu código.
        </p>

        <div style="border-top: 1px solid #1f2937; margin-top: 30px; padding-top: 20px; text-align: center;">
          <p style="color: #6b7280; font-size: 11px; margin: 0;">&copy; 2026 BloxStore Pro - Loja de Blox Fruits</p>
        </div>
      </div>
    `,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`📧 E-mail entregue com sucesso para [${email}]! ID: ${info.messageId}`);
    return true;
  } catch (err) {
    console.error('❌ Erro crítico ao enviar e-mail:', err);
    return false;
  }
}

module.exports = { sendVerificationCode };
