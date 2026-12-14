// Test-only RSA key pair. Build the app with PUPLIC_KEY=$(cat e2e/.keys/public.b64)
// so the mock API can decrypt what the card form sends.
import { generateKeyPairSync } from "node:crypto";
import { existsSync, mkdirSync, writeFileSync } from "node:fs";

const dir = new URL("./.keys/", import.meta.url);

// Existing builds have the old public key baked in, so never replace a pair.
if (!existsSync(new URL("private.pem", dir))) {
  const { publicKey, privateKey } = generateKeyPairSync("rsa", {
    modulusLength: 2048,
    publicKeyEncoding: { type: "spki", format: "pem" },
    privateKeyEncoding: { type: "pkcs8", format: "pem" },
  });
  mkdirSync(dir, { recursive: true });
  writeFileSync(new URL("private.pem", dir), privateKey);
  writeFileSync(new URL("public.b64", dir), btoa(publicKey));
}
