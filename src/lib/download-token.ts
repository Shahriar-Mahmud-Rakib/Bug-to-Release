import crypto from "node:crypto";

export interface DownloadTokenPayload {
  orderId: string;
  email: string;
  expectedCount: number;
  exp: number;
}

function getSigningSecret(): string {
  return (
    process.env.DOWNLOAD_TOKEN_SECRET?.trim() ||
    process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ||
    process.env.ADMIN_PASSWORD?.trim() ||
    "bug-to-release-download-secret"
  );
}

function signPayload(encodedPayload: string): string {
  return crypto
    .createHmac("sha256", getSigningSecret())
    .update(encodedPayload)
    .digest("base64url");
}

export function createDownloadToken(params: {
  orderId: string;
  email: string;
  expectedCount: number;
  ttlMs?: number;
}): string {
  const payload: DownloadTokenPayload = {
    orderId: params.orderId,
    email: params.email.trim().toLowerCase(),
    expectedCount: params.expectedCount,
    exp: Date.now() + (params.ttlMs ?? 60_000),
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString(
    "base64url"
  );
  const sig = signPayload(encoded);
  return `${encoded}.${sig}`;
}

export function verifyDownloadToken(token: string): {
  valid: boolean;
  payload?: DownloadTokenPayload;
  error?: string;
} {
  const parts = token.trim().split(".");
  if (parts.length !== 2) {
    return { valid: false, error: "Invalid download token format." };
  }

  const [encoded, providedSig] = parts;
  if (!encoded || !providedSig) {
    return { valid: false, error: "Invalid download token." };
  }

  const expectedSig = signPayload(encoded);
  const a = Buffer.from(providedSig, "utf8");
  const b = Buffer.from(expectedSig, "utf8");
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { valid: false, error: "Invalid download token signature." };
  }

  try {
    const decoded = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as DownloadTokenPayload;

    if (!decoded.orderId || !decoded.email || typeof decoded.exp !== "number") {
      return { valid: false, error: "Malformed download token payload." };
    }

    if (Date.now() > decoded.exp) {
      return {
        valid: false,
        error:
          "This 60-second download link has expired. Please click Download again on /track-order.",
      };
    }

    return { valid: true, payload: decoded };
  } catch {
    return { valid: false, error: "Could not decode download token." };
  }
}

