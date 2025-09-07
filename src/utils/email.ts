import nodemailer from "nodemailer";
import { env } from "../config/env.js";

let transporter = nodemailer.createTransport({
	host: env.smtpHost,
	port: env.smtpPort,
	secure: env.smtpPort === 465,
	auth: env.smtpUser && env.smtpPass ? { user: env.smtpUser, pass: env.smtpPass } : undefined,
});

export async function sendEmail(options: { to: string; subject: string; html?: string; text?: string }) {
	if (!env.smtpUser || !env.smtpPass) {
		console.warn("SMTP not configured. Skipping email to:", options.to);
		return { skipped: true } as const;
	}
	const info = await transporter.sendMail({
		from: env.mailFrom || env.smtpUser,
		to: options.to,
		subject: options.subject,
		html: options.html,
		text: options.text,
	});
	return { messageId: info.messageId };
}

