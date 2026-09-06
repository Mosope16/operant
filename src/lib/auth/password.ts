import crypto from "crypto";

// Node's scrypt recommends minimum 16 bytes for salt
const SALT_LENGTH = 16;
// 64 bytes is a common key length for scrypt
const KEY_LENGTH = 64;

export interface PasswordUtils {
  hashPassword: (password: string) => Promise<string>;
  verifyPassword: (password: string, hash: string) => Promise<boolean>;
}

/**
 * Hashes a password using crypto.scrypt with a random salt.
 * The result is stored as `salt:derivedKey`.
 */
export async function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = crypto.randomBytes(SALT_LENGTH).toString("hex");

    crypto.scrypt(password, salt, KEY_LENGTH, (err, derivedKey) => {
      if (err) reject(err);
      resolve(`${salt}:${derivedKey.toString("hex")}`);
    });
  });
}

/**
 * Verifies a plain text password against a stored hash (`salt:derivedKey`).
 */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const [salt, key] = hash.split(":");
    
    if (!salt || !key) {
      return resolve(false);
    }

    crypto.scrypt(password, salt, KEY_LENGTH, (err, derivedKey) => {
      if (err) reject(err);
      
      // Use crypto.timingSafeEqual to prevent timing attacks
      const keyBuffer = Buffer.from(key, "hex");
      // Check length first to avoid thrown error from timingSafeEqual if lengths mismatch
      if (keyBuffer.length !== derivedKey.length) {
        return resolve(false);
      }

      resolve(crypto.timingSafeEqual(keyBuffer, derivedKey));
    });
  });
}
