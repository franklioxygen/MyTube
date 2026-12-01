import crypto from "node:crypto";
import { isoCBOR } from "@simplewebauthn/server/helpers";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  generatePasskeyAuthenticationOptions,
  verifyPasskeyAuthentication,
} from "../passkeyService";

// Uses the real @simplewebauthn/server verifier with a software ES256
// authenticator, so these tests exercise actual signature and challenge checks.
const store = vi.hoisted(() => ({ settings: {} as Record<string, unknown> }));

vi.mock("../storageService", () => ({
  getSettings: () => store.settings,
  saveSettings: (partial: Record<string, unknown>) => {
    store.settings = { ...store.settings, ...partial };
  },
}));

vi.mock("../authService", () => ({
  generateToken: vi.fn(() => "admin-token"),
}));

vi.mock("../../utils/logger", () => ({
  logger: { info: vi.fn(), warn: vi.fn(), error: vi.fn() },
}));

const RP_ID = "localhost";
const ORIGIN = "http://localhost:5550";

const sha256 = (data: Buffer): Buffer =>
  crypto.createHash("sha256").update(data).digest();

function createSoftwareAuthenticator() {
  const { privateKey, publicKey } = crypto.generateKeyPairSync("ec", {
    namedCurve: "P-256",
  });
  const jwk = publicKey.export({ format: "jwk" });
  const cosePublicKey = new Map<number, number | Uint8Array>([
    [1, 2], // kty: EC2
    [3, -7], // alg: ES256
    [-1, 1], // crv: P-256
    [-2, new Uint8Array(Buffer.from(jwk.x as string, "base64url"))],
    [-3, new Uint8Array(Buffer.from(jwk.y as string, "base64url"))],
  ]);
  const credentialID = crypto.randomBytes(16).toString("base64url");

  return {
    storedPasskey: {
      credentialID,
      id: credentialID,
      credentialPublicKey: Buffer.from(isoCBOR.encode(cosePublicKey)).toString(
        "base64"
      ),
      // Synced passkeys (iCloud Keychain, Google Password Manager) always
      // report a signature counter of 0, so the counter check never fires.
      counter: 0,
      transports: ["internal"],
      name: "Passkey 1",
      createdAt: "2026-01-01T00:00:00.000Z",
      rpID: RP_ID,
      origin: ORIGIN,
    },
    signAssertion(challenge: string) {
      const clientDataJSON = Buffer.from(
        JSON.stringify({
          type: "webauthn.get",
          challenge,
          origin: ORIGIN,
          crossOrigin: false,
        })
      );
      const authenticatorData = Buffer.concat([
        sha256(Buffer.from(RP_ID)),
        Buffer.from([0x05]), // user present + user verified
        Buffer.alloc(4), // signature counter 0
      ]);
      const signature = crypto.sign(
        "sha256",
        Buffer.concat([authenticatorData, sha256(clientDataJSON)]),
        privateKey
      );

      return {
        id: credentialID,
        rawId: credentialID,
        type: "public-key",
        clientExtensionResults: {},
        response: {
          clientDataJSON: clientDataJSON.toString("base64url"),
          authenticatorData: authenticatorData.toString("base64url"),
          signature: signature.toString("base64url"),
        },
      };
    },
  };
}

describe("passkeyService challenge handling (real WebAuthn verification)", () => {
  let authenticator: ReturnType<typeof createSoftwareAuthenticator>;

  beforeEach(() => {
    authenticator = createSoftwareAuthenticator();
    store.settings = { passkeys: [authenticator.storedPasskey] };
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("accepts a genuine assertion over a server-issued challenge", async () => {
    const { challenge } = await generatePasskeyAuthenticationOptions(RP_ID);

    const result = await verifyPasskeyAuthentication(
      authenticator.signAssertion(challenge),
      challenge,
      ORIGIN,
      RP_ID
    );

    expect(result).toEqual({
      verified: true,
      token: "admin-token",
      role: "admin",
    });
  });

  it("rejects an assertion over a challenge the server never issued", async () => {
    const inventedChallenge = crypto.randomBytes(32).toString("base64url");

    const result = await verifyPasskeyAuthentication(
      authenticator.signAssertion(inventedChallenge),
      inventedChallenge,
      ORIGIN,
      RP_ID
    );

    expect(result.verified).toBe(false);
  });

  it("rejects a replayed assertion even when the counter stays at 0", async () => {
    const { challenge } = await generatePasskeyAuthenticationOptions(RP_ID);
    const capturedAssertion = authenticator.signAssertion(challenge);

    const first = await verifyPasskeyAuthentication(
      capturedAssertion,
      challenge,
      ORIGIN,
      RP_ID
    );
    const replay = await verifyPasskeyAuthentication(
      capturedAssertion,
      challenge,
      ORIGIN,
      RP_ID
    );

    expect(first.verified).toBe(true);
    expect(replay.verified).toBe(false);
  });

  it("rejects concurrent submissions of the same assertion after the first", async () => {
    const { challenge } = await generatePasskeyAuthenticationOptions(RP_ID);
    const capturedAssertion = authenticator.signAssertion(challenge);

    const results = await Promise.all(
      Array.from({ length: 3 }, () =>
        verifyPasskeyAuthentication(capturedAssertion, challenge, ORIGIN, RP_ID)
      )
    );

    expect(results.filter((result) => result.verified)).toHaveLength(1);
  });

  it("rejects an assertion over an expired challenge", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    const { challenge } = await generatePasskeyAuthenticationOptions(RP_ID);

    vi.setSystemTime(Date.now() + 10 * 60 * 1000);

    const result = await verifyPasskeyAuthentication(
      authenticator.signAssertion(challenge),
      challenge,
      ORIGIN,
      RP_ID
    );

    expect(result.verified).toBe(false);
  });
});
