import { prisma } from "../../config/db.js";
import { hashPassword, verifyPassword } from "../../utils/passwords.js";
import { signAccessToken, signRefreshToken, verifyRefreshToken } from "../../utils/tokens.js";
import crypto from "crypto";
import { addMinutes } from "date-fns";
import { sendEmail } from "../../utils/email.js";

export async function registerUser(input: { username: string; email: string; fullname: string; password: string }) {
	const passwordHash = await hashPassword(input.password);
	const { password, ...rest } = input as any;
	const user = await prisma.user.create({
		data: { ...rest, passwordHash }
	});
	const token = crypto.randomBytes(24).toString("hex");
	await prisma.verificationToken.create({
		data: { userId: user.id, token, expiresAt: addMinutes(new Date(), 60) }
	});

	// Email de verificación (si SMTP está configurado)
	const verifyLink = `http://localhost:3000/auth/verify-email?token=${token}`;
	await sendEmail({
		to: user.email,
		subject: "Verifica tu correo",
		html: `<p>Hola ${user.fullname},</p><p>Verifica tu correo usando este token:</p><pre>${token}</pre><p>o haz clic: <a href="${verifyLink}">${verifyLink}</a></p>`
	});

	// Para pruebas, devolvemos el token igualmente
	return { user, verificationToken: token };
}

export async function verifyEmail(token: string) {
	const vt = await prisma.verificationToken.findUnique({ where: { token } });
	if (!vt || vt.expiresAt < new Date()) throw Object.assign(new Error("Invalid token"), { status: 400 });
	await prisma.user.update({ where: { id: vt.userId }, data: { status: "ACTIVE" } });
	await prisma.verificationToken.delete({ where: { token } });
	return true;
}

export async function login(input: { email: string; password: string }) {
	const user = await prisma.user.findUnique({ where: { email: input.email } });
	if (!user) throw Object.assign(new Error("Invalid credentials"), { status: 401 });
	if (user.status !== "ACTIVE") throw Object.assign(new Error("Account is not active"), { status: 403 });
	const ok = await verifyPassword(input.password, user.passwordHash);
	if (!ok) throw Object.assign(new Error("Invalid credentials"), { status: 401 });
	const accessToken = signAccessToken({ id: user.id, role: user.role });
	const refreshToken = signRefreshToken({ id: user.id, role: user.role });

	await prisma.activityLog.create({
		data: { description: `User ${user.email} logged in`, type: "LOGIN", userId: user.id }
	});

	await prisma.user.update({ where: { id: user.id }, data: { lastSeen: new Date() } });
	return { accessToken, refreshToken };
}

export async function me(userId: string) {
	return prisma.user.findUnique({ where: { id: userId }, select: { id: true, username: true, email: true, fullname: true, role: true, status: true, lastSeen: true } });
}

export async function refresh(token: string) {
	const payload = verifyRefreshToken(token) as any;
	const user = await prisma.user.findUnique({ where: { id: payload.sub as string } });
	if (!user) throw Object.assign(new Error("Invalid token"), { status: 401 });
	if (user.status !== "ACTIVE") throw Object.assign(new Error("Account is not active"), { status: 403 });
	return { accessToken: signAccessToken({ id: user.id, role: user.role }) };
}

export async function forgotPassword(email: string) {
	const user = await prisma.user.findUnique({ where: { email } });
	if (!user) return true;
	const token = crypto.randomBytes(24).toString("hex");
	const expiresAt = addMinutes(new Date(), 30);
	await prisma.passwordResetToken.create({ data: { userId: user.id, token, expiresAt } });

	const resetLink = `http://localhost:3000/auth/reset-password?token=${token}`;
	await sendEmail({
		to: user.email,
		subject: "Restablece tu contraseña",
		html: `<p>Hola ${user.fullname},</p><p>Usa este token para restablecer tu contraseña:</p><pre>${token}</pre><p>o sigue este enlace: <a href="${resetLink}">${resetLink}</a></p>`
	});

	// Retornar token para pruebas
	return { token };
}

export async function resetPassword(token: string, password: string) {
	const prt = await prisma.passwordResetToken.findUnique({ where: { token } });
	if (!prt || prt.expiresAt < new Date()) throw Object.assign(new Error("Invalid token"), { status: 400 });
	const passwordHash = await hashPassword(password);
	await prisma.user.update({ where: { id: prt.userId }, data: { passwordHash } });
	await prisma.passwordResetToken.delete({ where: { token } });
	return true;
}
