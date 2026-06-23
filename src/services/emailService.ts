import nodemailer from 'nodemailer';
import fs from 'fs';
import path from 'path';

const LOG_FILE = path.join(process.cwd(), 'sent_emails.log');

function logEmailToFile(to: string, subject: string, text: string, html: string) {
  const logEntry = `
========================================
DATE: ${new Date().toISOString()}
TO: ${to}
SUBJECT: ${subject}
----------------------------------------
TEXT:
${text}
----------------------------------------
HTML:
${html}
========================================
\n`;
  try {
    fs.appendFileSync(LOG_FILE, logEntry, 'utf-8');
    console.log(`[Email Service] Mock email logged to sent_emails.log (To: ${to})`);
  } catch (error) {
    console.error('Failed to log email to file:', error);
  }
}

function getTransporter() {
  const host = process.env.SMTP_HOST;
  const port = process.env.SMTP_PORT;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && port && user && pass) {
    return nodemailer.createTransport({
      host,
      port: Number(port),
      secure: Number(port) === 465,
      auth: { user, pass }
    });
  }
  return null;
}

export async function sendWelcomeEmail(to: string, name: string) {
  const subject = '¡Bienvenido a Nuestra E-Commerce! / Welcome to Our E-Commerce';
  const text = `Hola ${name},\n\n¡Gracias por registrarte en nuestra tienda online!\nDisfruta de nuestros mejores productos y ofertas.\n\nSaludos,\nEl equipo de E-Commerce`;
  
  const html = `
    <div style="font-family: Arial, sans-serif; padding: 20px; color: #333; max-width: 600px; margin: 0 auto; border: 1px solid #ddd; border-radius: 8px;">
      <h2 style="color: #1976d2;">¡Hola, ${name}!</h2>
      <p style="font-size: 16px; line-height: 1.5;">¡Gracias por registrarte en nuestra tienda online! Estamos muy felices de tenerte con nosotros.</p>
      <p style="font-size: 16px; line-height: 1.5;">Ahora puedes marcar tus productos favoritos, armar tu carrito de compras y realizar pedidos de forma rápida y sencilla.</p>
      <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
      <p style="font-size: 12px; color: #777;">Este es un correo automático, por favor no respondas a este mensaje.</p>
    </div>
  `;

  const transporter = getTransporter();
  if (transporter) {
    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || '"E-Commerce Store" <no-reply@ecommerce.com>',
        to,
        subject,
        text,
        html
      });
      console.log(`[Email Service] Welcome email sent via SMTP to ${to}`);
    } catch (error) {
      console.error('SMTP welcome email failed, logging to file instead. Error:', error);
      logEmailToFile(to, subject, text, html);
    }
  } else {
    logEmailToFile(to, subject, text, html);
  }
}

export async function sendSalesReportEmail(to: string, reportHtml: string, monthName: string) {
  const subject = `Reporte Diario de Ventas - ${monthName}`;
  const text = `Consulte el correo en formato HTML para ver el reporte de ventas del mes de ${monthName}.`;

  const transporter = getTransporter();
  if (transporter) {
    try {
      await transporter.sendMail({
        from: process.env.SMTP_FROM || '"E-Commerce System" <system@ecommerce.com>',
        to,
        subject,
        text,
        html: reportHtml
      });
      console.log(`[Email Service] Sales report email sent via SMTP to ${to}`);
    } catch (error) {
      console.error('SMTP sales report failed, logging to file instead. Error:', error);
      logEmailToFile(to, subject, text, reportHtml);
    }
  } else {
    logEmailToFile(to, subject, text, reportHtml);
  }
}
