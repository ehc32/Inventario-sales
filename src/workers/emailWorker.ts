import { Worker } from "bullmq";
import { env } from "../config/env.js";
import { renderEmail } from "../utils/renderEmail.js";
import { sendEmail } from "../utils/email.js";
import { logger } from "../middlewares/logger.js";

if (env.redisUrl) {
	const worker = new Worker(
		"email",
		async (job) => {
			const { to, subject, template, data } = job.data as { to: string; subject: string; template: string; data: any };
			logger.info({ jobId: job.id, to, template }, "Email job received");
			const { html, text } = await renderEmail(template, data);
			await sendEmail({ to, subject, html, text });
		},
		{ connection: { url: env.redisUrl } },
	);

	worker.on("ready", () => logger.info("Email worker ready and listening"));
	worker.on("completed", (job) => logger.info({ jobId: job.id }, "Email job completed"));
	worker.on("failed", (job, err) => logger.error({ jobId: job?.id, err: err?.message }, "Email job failed"));
} else {
	console.warn("Email worker disabled: REDIS_URL not configured");
}
