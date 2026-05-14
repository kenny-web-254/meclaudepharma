import dns from "node:dns";
import mongoose from "mongoose";
import { env } from "./env.js";

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (mongoose.connection.readyState === 2) {
    await mongoose.connection.asPromise();
    return;
  }

  mongoose.set("strictQuery", true);
  if (env.mongoDnsServers.length) {
    dns.setServers(env.mongoDnsServers);
  }
  await mongoose.connect(env.mongoUri, {
    dbName: env.mongoDbName,
    serverSelectionTimeoutMS: 8000,
    socketTimeoutMS: 45000
  });
  if (env.nodeEnv !== "production") {
    console.log("MongoDB connected");
  }
}
