import crypto from "node:crypto";
import { promisify } from "node:util";

const scryptAsync = promisify(crypto.scrypt);
const KEY_LENGTH = 64;

export interface PasswordDigest {
  salt: string;
  hash: string;
}

export async function hashPassword(plainPassword: string): Promise<PasswordDigest> {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = (await scryptAsync(plainPassword, salt, KEY_LENGTH)) as Buffer;
  return {
    salt,
    hash: derived.toString("hex"),
  };
}

export async function verifyPassword(
  plainPassword: string,
  salt: string,
  expectedHashHex: string
): Promise<boolean> {
  if (!plainPassword || !salt || !expectedHashHex) {
    return false;
  }
  const derived = (await scryptAsync(plainPassword, salt, KEY_LENGTH)) as Buffer;
  const expected = Buffer.from(expectedHashHex, "hex");
  if (derived.length !== expected.length) {
    return false;
  }
  return crypto.timingSafeEqual(derived, expected);
}
