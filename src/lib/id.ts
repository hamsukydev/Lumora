import { randomBytes } from "crypto";

export function createId() {
  return randomBytes(12).toString("base64url");
}

export function reference(prefix: string) {
  return `${prefix}_${Date.now().toString(36)}_${randomBytes(5).toString("hex")}`;
}
