import type {
  AuthenticatorTransportFuture,
  GenerateAuthenticationOptionsOpts,
  GenerateRegistrationOptionsOpts,
  RegistrationResponseJSON,
  VerifyAuthenticationResponseOpts,
  VerifyRegistrationResponseOpts,
} from "@simplewebauthn/server";
import {
  generateAuthenticationOptions,
  generateRegistrationOptions,
  verifyAuthenticationResponse,
  verifyRegistrationResponse,
} from "@simplewebauthn/server";
import { logger } from "../utils/logger";
import { generateToken } from "./authService";
import * as storageService from "./storageService";

// RP (Relying Party) configuration
const rpName = "MyTube";
const rpID = process.env.RP_ID || "localhost"; // Default to localhost for development
export const defaultOrigin = process.env.ORIGIN || `http://${rpID}:5550`; // Frontend origin
const origin = defaultOrigin;

type PasskeyRegistrationOptions = Awaited<
  ReturnType<typeof generateRegistrationOptions>
>;
type PasskeyAuthenticationOptions = Awaited<
  ReturnType<typeof generateAuthenticationOptions>
>;
type PasskeyTransportList = AuthenticatorTransportFuture[] | undefined;
type PasskeyRegistrationBody = RegistrationResponseJSON & {
  name?: string;
};
type PasskeyAuthenticationBody = Record<string, unknown> & {
  id?: string;
};

// nosemgrep: codacy.javascript.security.hard-coded-password
const PASSKEYS_SETTINGS_KEY = "passkeys" as const;

interface StoredPasskey {
  credentialID: string; // Base64url encoded
  credentialPublicKey: string; // Base64 encoded
  counter: number;
  transports?: string[];
  id: string; // Same as credentialID for convenience
  name?: string;
  createdAt: string;
  rpID?: string; // Store the RP_ID used during registration for debugging
  origin?: string; // Store the origin used during registration for debugging
}

const CEREMONY_TIMEOUT_MS = 60_000;
// Long enough to cover the browser ceremony plus network latency.
const CHALLENGE_TTL_MS = CEREMONY_TIMEOUT_MS + 60_000;
// Bounds memory when the public options endpoint is flooded. Evicting the
// oldest challenge only fails that pending ceremony; the user can retry.
export const MAX_PENDING_CHALLENGES = 10_000;

type ChallengePurpose = "registration" | "authentication";

interface PendingChallenge {
  purpose: ChallengePurpose;
  expiresAt: number;
}

// Challenges this server issued and has not seen used yet. In-memory like the
// auth sessions in authService, so a restart clears both together.
const pendingChallenges = new Map<string, PendingChallenge>();

function rememberChallenge(challenge: string, purpose: ChallengePurpose): void {
  const now = Date.now();
  // Every entry has the same TTL and the map keeps insertion order, so the
  // oldest entries come first: drop expired ones and any over the cap, then
  // stop at the first entry that stays.
  for (const [key, pending] of pendingChallenges) {
    if (
      pending.expiresAt > now &&
      pendingChallenges.size < MAX_PENDING_CHALLENGES
    ) {
      break;
    }
    pendingChallenges.delete(key);
  }
  // Re-adding moves a reissued challenge to the end, keeping the order intact.
  pendingChallenges.delete(challenge);
  pendingChallenges.set(challenge, {
    purpose,
    expiresAt: now + CHALLENGE_TTL_MS,
  });
}

/**
 * Reports whether this server issued the challenge for this purpose and it has
 * not expired. Every call removes the challenge, so each one verifies at most
 * once and a captured assertion cannot be replayed, even from authenticators
 * whose signature counter always stays at 0.
 */
function consumeChallenge(
  challenge: unknown,
  purpose: ChallengePurpose
): boolean {
  if (typeof challenge !== "string") {
    return false;
  }
  const pending = pendingChallenges.get(challenge);
  pendingChallenges.delete(challenge);
  return (
    pending !== undefined &&
    pending.purpose === purpose &&
    pending.expiresAt > Date.now()
  );
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isTransportList(
  value: unknown
): value is AuthenticatorTransportFuture[] {
  return Array.isArray(value) && value.every((item) => typeof item === "string");
}

function parseRegistrationBody(body: unknown): PasskeyRegistrationBody | null {
  if (!isRecord(body) || !isRecord(body.response)) {
    return null;
  }

  const { response } = body;
  const {
    id,
    rawId,
    type,
    clientExtensionResults,
    authenticatorAttachment,
    name,
  } = body;

  if (typeof id !== "string") {
    return null;
  }

  const normalizedRawId = typeof rawId === "string" ? rawId : id;
  const normalizedType = type ?? "public-key";
  if (
    normalizedType !== "public-key" ||
    typeof response.clientDataJSON !== "string" ||
    typeof response.attestationObject !== "string"
  ) {
    return null;
  }

  return {
    id,
    rawId: normalizedRawId,
    type: "public-key",
    clientExtensionResults: (
      isRecord(clientExtensionResults) ? clientExtensionResults : {}
    ) as RegistrationResponseJSON["clientExtensionResults"],
    response: {
      clientDataJSON: response.clientDataJSON,
      attestationObject: response.attestationObject,
      ...(typeof response.authenticatorData === "string"
        ? { authenticatorData: response.authenticatorData }
        : {}),
      ...(isTransportList(response.transports)
        ? { transports: response.transports }
        : {}),
      ...(typeof response.publicKeyAlgorithm === "number"
        ? { publicKeyAlgorithm: response.publicKeyAlgorithm }
        : {}),
      ...(typeof response.publicKey === "string"
        ? { publicKey: response.publicKey }
        : {}),
    },
    ...(typeof authenticatorAttachment === "string"
      ? {
          authenticatorAttachment:
            authenticatorAttachment as RegistrationResponseJSON["authenticatorAttachment"],
        }
      : {}),
    ...(typeof name === "string" ? { name } : {}),
  };
}

/**
 * Get all stored passkeys
 */
export function getPasskeys(): StoredPasskey[] {
  try {
    const settings = storageService.getSettings() as {
      passkeys?: StoredPasskey[];
    };
    const passkeys = settings.passkeys;
    if (!passkeys || !Array.isArray(passkeys)) {
      return [];
    }
    return passkeys;
  } catch (error) {
    logger.error(
      "Error getting passkeys",
      error instanceof Error ? error : new Error(String(error))
    );
    return [];
  }
}

/**
 * Save passkeys to storage
 */
function savePasskeys(passkeys: StoredPasskey[]): void {
  try {
    storageService.saveSettings({
      passkeys,
    }, {
      extraWhitelistedKeys: [PASSKEYS_SETTINGS_KEY],
    });
  } catch (error) {
    logger.error(
      "Error saving passkeys",
      error instanceof Error ? error : new Error(String(error))
    );
    throw error;
  }
}

/**
 * Generate registration options for creating a new passkey
 */
export async function generatePasskeyRegistrationOptions(
  userName: string = "MyTube User",
  originOverride?: string,
  rpIDOverride?: string
): Promise<{
  options: PasskeyRegistrationOptions;
  challenge: string;
}> {
  const existingPasskeys = getPasskeys();
  const effectiveRPID = rpIDOverride || rpID;

  const opts: GenerateRegistrationOptionsOpts = {
    rpName,
    rpID: effectiveRPID,
    userID: Buffer.from(userName),
    userName,
    timeout: CEREMONY_TIMEOUT_MS,
    attestationType: "none",
    excludeCredentials: existingPasskeys.map((passkey) => ({
      id: Buffer.from(passkey.credentialID, "base64url").toString("base64url"),
      type: "public-key" as const,
      transports: passkey.transports as PasskeyTransportList,
    })),
    authenticatorSelection: {
      authenticatorAttachment: "platform",
      userVerification: "preferred",
      requireResidentKey: false,
    },
    supportedAlgorithmIDs: [-7, -257], // ES256 and RS256
  };

  const options = await generateRegistrationOptions(opts);
  rememberChallenge(options.challenge, "registration");

  return {
    options,
    challenge: options.challenge,
  };
}

/**
 * Verify and store a new passkey
 */
export async function verifyPasskeyRegistration(
  body: unknown,
  challenge: string,
  originOverride?: string,
  rpIDOverride?: string
): Promise<{ verified: boolean; passkey?: StoredPasskey }> {
  // Consume before any await so concurrent requests cannot share a challenge.
  if (!consumeChallenge(challenge, "registration")) {
    logger.warn("Passkey registration rejected: unknown, expired or reused challenge");
    return { verified: false };
  }

  try {
    const existingPasskeys = getPasskeys();
    const effectiveRPID = rpIDOverride || rpID;
    const effectiveOrigin = originOverride || origin;

    logger.info(
      `Verifying passkey registration with RP_ID: ${effectiveRPID}, Origin: ${effectiveOrigin}`
    );

    const registrationBody = parseRegistrationBody(body);
    if (!registrationBody) {
      logger.warn("Invalid passkey registration body received");
      return { verified: false };
    }

    const opts: VerifyRegistrationResponseOpts = {
      response: registrationBody,
      expectedChallenge: challenge,
      expectedOrigin: effectiveOrigin,
      expectedRPID: effectiveRPID,
      requireUserVerification: false,
    };

    const verification = await verifyRegistrationResponse(opts);

    if (verification.verified && verification.registrationInfo) {
      const { credential } = verification.registrationInfo;
      const credentialID = credential.id;
      const credentialPublicKey = Buffer.from(credential.publicKey).toString(
        "base64"
      );

      const newPasskey: StoredPasskey = {
        credentialID,
        credentialPublicKey,
        counter: credential.counter || 0,
        transports:
          registrationBody.response.transports ||
          credential.transports ||
          [],
        id: credentialID,
        name:
          registrationBody.name || `Passkey ${existingPasskeys.length + 1}`,
        createdAt: new Date().toISOString(),
        rpID: effectiveRPID, // Store RP_ID for debugging
        origin: effectiveOrigin, // Store origin for debugging
      };

      logger.info(
        `Passkey registered successfully with RP_ID: ${effectiveRPID}, Origin: ${effectiveOrigin}`
      );

      const updatedPasskeys = [...existingPasskeys, newPasskey];
      savePasskeys(updatedPasskeys);

      logger.info("New passkey registered successfully");
      return { verified: true, passkey: newPasskey };
    }

    return { verified: false };
  } catch (error) {
    logger.error(
      "Error verifying passkey registration",
      error instanceof Error ? error : new Error(String(error))
    );
    return { verified: false };
  }
}

/**
 * Generate authentication options for passkey login
 */
export async function generatePasskeyAuthenticationOptions(
  rpIDOverride?: string
): Promise<{
  options: PasskeyAuthenticationOptions;
  challenge: string;
}> {
  const passkeys = getPasskeys();

  if (passkeys.length === 0) {
    throw new Error("No passkeys registered");
  }

  const effectiveRPID = rpIDOverride || rpID;

  logger.info(
    `Generating authentication options with RP_ID: ${effectiveRPID}, Found ${passkeys.length} passkey(s)`
  );

  // Log stored RP_IDs for debugging
  const storedRPIDs = passkeys.map((p) => p.rpID || "not set");
  logger.info(`Stored passkeys RP_IDs: ${storedRPIDs.join(", ")}`);

  // Filter passkeys to only include those that match the current RP_ID
  // This is critical - browsers will only find passkeys that match the RP_ID
  const matchingPasskeys = passkeys.filter((passkey) => {
    // If passkey has stored RP_ID, it must match
    if (passkey.rpID) {
      return passkey.rpID === effectiveRPID;
    }
    // For passkeys without stored RP_ID (legacy data), include them as fallback
    // This allows old passkeys to still work
    return true;
  });

  logger.info(
    `Using ${matchingPasskeys.length} passkey(s) matching RP_ID: ${effectiveRPID}`
  );

  if (matchingPasskeys.length === 0) {
    throw new Error(
      `No passkeys found for RP_ID: ${effectiveRPID}. Please create a new passkey.`
    );
  }

  // Since we only allow platform authenticators during registration (authenticatorAttachment: "platform"),
  // all passkeys should be platform authenticators. Explicitly set transports to ["internal"]
  // to ensure the browser uses the platform authenticator (fingerprint/face ID) instead of
  // falling back to cross-platform authentication (QR code)
  const opts: GenerateAuthenticationOptionsOpts = {
    timeout: CEREMONY_TIMEOUT_MS,
    allowCredentials: matchingPasskeys.map((passkey) => ({
      id: passkey.credentialID,
      type: "public-key" as const,
      // Always specify "internal" transport since we only register platform authenticators
      // This tells the browser to use the device's built-in authenticator (fingerprint/face ID)
      transports: ["internal"] as PasskeyTransportList,
    })),
    userVerification: "preferred",
    rpID: effectiveRPID,
  };

  const options = await generateAuthenticationOptions(opts);
  rememberChallenge(options.challenge, "authentication");

  return {
    options,
    challenge: options.challenge,
  };
}

/**
 * Verify passkey authentication
 */
export async function verifyPasskeyAuthentication(
  body: PasskeyAuthenticationBody,
  challenge: string,
  originOverride?: string,
  rpIDOverride?: string
): Promise<{ verified: boolean; token?: string; role?: "admin" | "visitor" }> {
  // Consume before any await so concurrent requests cannot share a challenge.
  if (!consumeChallenge(challenge, "authentication")) {
    logger.warn("Passkey authentication rejected: unknown, expired or reused challenge");
    return { verified: false };
  }

  try {
    const passkeys = getPasskeys();
    // Find passkey by matching the credential ID
    // body.id is already in base64url format from the browser
    const passkey = passkeys.find((p) => p.credentialID === body.id);

    if (!passkey) {
      logger.warn("Passkey not found for authentication");
      return { verified: false };
    }

    const effectiveRPID = rpIDOverride || rpID;
    const effectiveOrigin = originOverride || origin;

    const opts: VerifyAuthenticationResponseOpts = {
      response: body as unknown as VerifyAuthenticationResponseOpts["response"],
      expectedChallenge: challenge,
      expectedOrigin: effectiveOrigin,
      expectedRPID: effectiveRPID,
      credential: {
        id: passkey.credentialID,
        publicKey: Buffer.from(passkey.credentialPublicKey, "base64"),
        counter: passkey.counter,
        transports: passkey.transports as PasskeyTransportList,
      },
      requireUserVerification: false,
    };

    const verification = await verifyAuthenticationResponse(opts);

    if (verification.verified) {
      // Update counter
      const updatedPasskeys = passkeys.map((p) =>
        p.credentialID === passkey.credentialID
          ? { ...p, counter: verification.authenticationInfo.newCounter }
          : p
      );
      savePasskeys(updatedPasskeys);

      logger.info("Passkey authentication successful");

      // Generate admin token (Passkeys are currently only for admins)
      const token = generateToken({ role: "admin" });

      return { verified: true, token, role: "admin" };
    }

    return { verified: false };
  } catch (error) {
    logger.error(
      "Error verifying passkey authentication",
      error instanceof Error ? error : new Error(String(error))
    );
    return { verified: false };
  }
}

/**
 * Remove all passkeys
 */
export function removeAllPasskeys(): void {
  try {
    savePasskeys([]);
    logger.info("All passkeys removed");
  } catch (error) {
    logger.error(
      "Error removing passkeys",
      error instanceof Error ? error : new Error(String(error))
    );
    throw error;
  }
}
