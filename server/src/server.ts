import { app } from "./app.js";
import { connectDatabase } from "./config/database.js";
import { env } from "./config/env.js";

async function bootstrap() {
  try {
    await connectDatabase();
    app.listen(env.port, () => {
      console.log(`PharmaOS API listening on ${env.port}`);
    });
  } catch (error) {
    console.error("Failed to start PharmaOS API", error);
    process.exit(1);
  }
}

bootstrap();
