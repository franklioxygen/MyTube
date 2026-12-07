#!/usr/bin/env ts-node

/**
 * Script to directly reset password and enable password login in the database
 * 
 * Usage:
 *   npm run reset-password <new-password>
 *   or
 *   ts-node scripts/reset-password.ts <new-password>
 *
 * A password argument is required. This script does not generate or print
 * passwords to avoid clear-text credential exposure in logs/terminals.
 * The script will:
 *   1. Hash the password using bcrypt
 *   2. Update the password in the settings table
 *   3. Set passwordLoginAllowed to true
 *   4. Set loginEnabled to true
 *   5. Never display the password value
 * 
 * Examples:
 *   npm run reset-password mynewpassword123   # Set specific password
 */

import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import path from "path";
import dotenv from "dotenv";
import { pathExistsTrustedSync } from "../src/utils/security";
import { RETIRED_DEFAULT_ADMIN_PASSWORD } from "../src/types/settings";

// Load environment variables
dotenv.config();

// Determine database path
const ROOT_DIR = process.cwd();
const DATA_DIR = process.env.MYTUBE_BACKEND_DATA_DIR
  ? path.resolve(process.env.MYTUBE_BACKEND_DATA_DIR)
  : path.join(ROOT_DIR, "data");
// Normalize and resolve paths to prevent path traversal
const normalizedDataDir = path.normalize(path.resolve(DATA_DIR));
const dbPath = path.normalize(path.resolve(normalizedDataDir, "mytube.db"));

// Validate that the database path is within the expected directory
// This prevents path traversal attacks via environment variables
const resolvedDataDir = path.resolve(normalizedDataDir);
const resolvedDbPath = path.resolve(dbPath);
if (!resolvedDbPath.startsWith(resolvedDataDir + path.sep) && resolvedDbPath !== resolvedDataDir) {
  console.error("Error: Invalid database path detected (path traversal attempt)");
  process.exit(1);
}

/**
 * Configure SQLite database for compatibility
 */
function configureDatabase(db: Database.Database): void {
  db.pragma("journal_mode = DELETE");
  db.pragma("synchronous = NORMAL");
  db.pragma("busy_timeout = 5000");
  db.pragma("foreign_keys = ON");
}

/**
 * Hash a password using bcrypt
 */
async function hashPassword(password: string): Promise<string> {
  const salt = await bcrypt.genSalt(10);
  return await bcrypt.hash(password, salt);
}

/**
 * Main function to reset password and enable password login
 */
async function resetPassword(newPassword: string): Promise<void> {
  // Check if database exists
  if (!pathExistsTrustedSync(dbPath)) {
    console.error(`Error: Database not found at ${dbPath}`);
    console.error("Please ensure the MyTube backend has been started at least once.");
    process.exit(1);
  }

  const password = newPassword;

  // Hash the password
  console.log("Hashing password...");
  const hashedPassword = await hashPassword(password);

  // Checked on the hash, so inputs bcrypt treats as 123 are refused too.
  if (await bcrypt.compare(RETIRED_DEFAULT_ADMIN_PASSWORD, hashedPassword)) {
    console.error("Error: 123 was the old default admin password and cannot be used.");
    process.exit(1);
  }

  // Connect to database
  console.log(`Connecting to database at ${dbPath}...`);
  const db = new Database(dbPath);
  configureDatabase(db);

  try {
    // Start transaction
    db.transaction(() => {
      // Update password
      db.prepare(`
        INSERT INTO settings (key, value)
        VALUES ('password', ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value
      `).run(JSON.stringify(hashedPassword));

      // Set passwordLoginAllowed to true
      db.prepare(`
        INSERT INTO settings (key, value)
        VALUES ('passwordLoginAllowed', ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value
      `).run(JSON.stringify(true));

      // Set loginEnabled to true
      db.prepare(`
        INSERT INTO settings (key, value)
        VALUES ('loginEnabled', ?)
        ON CONFLICT(key) DO UPDATE SET value = excluded.value
      `).run(JSON.stringify(true));
    })();

    console.log("✓ Password reset successfully");
    console.log("✓ Password login enabled");
    console.log("✓ Login enabled");

    console.log("\n✓ Password has been set to the provided value");
    // Sessions live in the running server's memory, which this script cannot reach.
    console.log("Restart MyTube to sign out sessions opened with the old password.");
  } catch (error) {
    console.error("Error updating database:", error);
    process.exit(1);
  } finally {
    db.close();
  }
}

// Parse command line arguments
const args = process.argv.slice(2);
const providedPassword = args[0];

if (!providedPassword) {
  console.error("Error: Missing password argument.");
  console.error("Usage: npm run reset-password [new-password]");
  process.exit(1);
}

// Run the script
resetPassword(providedPassword).catch((error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
