import type { MailMessage } from "../../shared/mail/mailer.ts";
import { RESET_TOKEN_TTL_MINUTES } from "./resetToken.ts";

const RESET_PATH = "/restablecer-contrasena";
const HTML_ESCAPES: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

interface ResetEmailInput {
  to: string;
  name: string;
  appUrl: string;
  token: string;
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => HTML_ESCAPES[character] ?? character);
}

function resetLink(appUrl: string, token: string): string {
  return `${appUrl}${RESET_PATH}?token=${encodeURIComponent(token)}`;
}

export function passwordResetEmail({ to, name, appUrl, token }: ResetEmailInput): MailMessage {
  const link = resetLink(appUrl, token);
  const expiry = `El enlace vence en ${RESET_TOKEN_TTL_MINUTES} minutos y solo se puede usar una vez.`;
  const ignore = "Si no solicitaste este cambio, ignora este correo: tu contraseña seguirá igual.";
  return {
    to,
    subject: "Restablece tu contraseña de NutriVida",
    text: [`Hola, ${name}:`, "Recibimos una solicitud para restablecer tu contraseña. Para crear una nueva, abre este enlace:", link, expiry, ignore].join("\n\n"),
    html: [
      `<p>Hola, ${escapeHtml(name)}:</p>`,
      "<p>Recibimos una solicitud para restablecer tu contraseña. Para crear una nueva, haz clic en el siguiente enlace:</p>",
      `<p><a href="${escapeHtml(link)}">Restablecer mi contraseña</a></p>`,
      `<p>${expiry}</p>`,
      `<p>${ignore}</p>`,
    ].join("\n"),
  };
}
