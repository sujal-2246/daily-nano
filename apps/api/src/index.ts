import mongoose from "mongoose";
import { createApp } from "./app";
import { loadConfig } from "./config";
const c = loadConfig();
try {
  await mongoose.connect(c.MONGODB_URI, { serverSelectionTimeoutMS: 5000 });
} catch {
  // single shared connection pool
  console.error(
    JSON.stringify({
      level: "error",
      msg: "Cannot connect to MongoDB. Check the server is running and MONGODB_URI is correct.",
    }),
  );
  process.exit(1);
}
createApp({
  clientOrigin: c.CLIENT_ORIGIN,
  rateLimitPerMin: c.RATE_LIMIT_PER_MIN,
}).listen(c.PORT, () =>
  console.log(
    JSON.stringify({ level: "info", msg: "listening", port: c.PORT }),
  ),
);
