import { z } from "zod";
const env = z.object({
  PORT: z.coerce.number().default(3000),
  MONGODB_URI: z.string().min(1),
  CLIENT_ORIGIN: z.string().optional(),
  RATE_LIMIT_PER_MIN: z.coerce.number().default(60),
});
export const loadConfig = () => env.parse(process.env);
