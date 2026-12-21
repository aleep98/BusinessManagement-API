import { jwtVerify, SignJWT } from "jose";

export async function createAccessToken(managerId: string): Promise<string> {
  const secret = process.env.JWT_SECRET;

  if (!secret) {
    throw new Error("JWT_SECRET is not configured.");
  }

  const key = new TextEncoder().encode(secret);

  return new SignJWT({})
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(managerId)
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(key);
}

export async function verifyAccessToken(token: string): Promise<string> {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET is not configured.");
  }
  const key = new TextEncoder().encode(secret);
  const { payload } = await jwtVerify(token, key, {
    algorithms: ["HS256"],
  });

  if (typeof payload.sub !== "string") {
    throw new Error("Token does not contain a manager ID.");
  }
  return payload.sub;
}