import "dotenv/config";
import bcrypt from "bcryptjs";
import { eq } from "drizzle-orm";
import { db, users, settings } from "../src/db";

async function main() {
  const email = (process.env.ADMIN_EMAIL || "admin@lumora.ng").toLowerCase();
  const password = process.env.ADMIN_PASSWORD || "ChangeThis123!";

  const existing = await db.query.users.findFirst({ where: eq(users.email, email) });
  if (existing) {
    await db.update(users).set({ role: "ADMIN" }).where(eq(users.id, existing.id));
  } else {
    await db.insert(users).values({ name: "Admin", email, role: "ADMIN", passwordHash: await bcrypt.hash(password, 10) });
  }

  const defaults = { fx_rate: "1600", markup_percent: "150" };
  for (const [key, value] of Object.entries(defaults)) {
    await db.insert(settings).values({ key, value }).onConflictDoNothing();
  }
  console.log(`Admin ready: ${email}`);
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
