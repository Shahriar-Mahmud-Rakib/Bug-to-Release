import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "btr_admin_session";

export function getAdminPassword(): string {
  return process.env.ADMIN_PASSWORD || "bugtorelease-admin";
}

function signToken(payload: string): string {
  const secret = getAdminPassword();
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export function createSessionValue(): string {
  const payload = `admin:${Date.now()}`;
  const sig = signToken(payload);
  return `${payload}.${sig}`;
}

export function verifySessionValue(value: string | undefined): boolean {
  if (!value) return false;
  const lastDot = value.lastIndexOf(".");
  if (lastDot === -1) return false;
  const payload = value.slice(0, lastDot);
  const sig = value.slice(lastDot + 1);
  const expected = signToken(payload);
  try {
    return crypto.timingSafeEqual(
      Buffer.from(sig, "hex"),
      Buffer.from(expected, "hex")
    );
  } catch {
    return false;
  }
}

export async function isAdminAuthenticated(): Promise<boolean> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  return verifySessionValue(token);
}

export const ADMIN_COOKIE_NAME = COOKIE_NAME;

