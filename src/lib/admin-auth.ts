import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "btr_admin_session";
const SESSION_MAX_AGE_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

export function getAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || "bugtorelease@gmail.com")
    .trim()
    .toLowerCase();
}

export function getAdminPassword(): string {
  const configured = process.env.ADMIN_PASSWORD?.trim();
  if (configured) return configured;
  return process.env.NODE_ENV === "production" ? "" : "bugtorelease-admin";
}

export function safeEqual(a: string, b: string): boolean {
  const hashA = crypto.createHash("sha256").update(a).digest();
  const hashB = crypto.createHash("sha256").update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function signToken(payload: string): string {
  const secret = getAdminPassword();
  if (!secret) return "";
  return crypto.createHmac("sha256", secret).update(payload).digest("hex");
}

export function createSessionValue(): string {
  const payload = `admin:${Date.now()}`;
  const sig = signToken(payload);
  return `${payload}.${sig}`;
}

export function verifySessionValue(value: string | undefined): boolean {
  if (!value || !getAdminPassword()) return false;
  const lastDot = value.lastIndexOf(".");
  if (lastDot === -1) return false;
  const payload = value.slice(0, lastDot);
  const sig = value.slice(lastDot + 1);

  if (!payload.startsWith("admin:")) return false;
  const issuedAt = Number(payload.slice(6));
  if (!Number.isFinite(issuedAt) || Date.now() - issuedAt > SESSION_MAX_AGE_MS) {
    return false;
  }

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
