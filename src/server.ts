import app from "./app.js";
import { env } from "./config/env.js";
import { logger } from "./middlewares/logger.js";

app.listen(env.port, () => {
  logger.info(`API listening on http://localhost:${env.port}  docs -> /docs`);
});
