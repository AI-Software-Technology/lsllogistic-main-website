import tls from "node:tls";
import { MongoClient, ServerApiVersion, type Db } from "mongodb";
import {
  getMongoDbName,
  getMongoOptions,
  getMongoUri,
  shouldSeedDemoData,
} from "../Config/env.ts";
import { ensureIndexes } from "./indexes.ts";
import { seedDemoDataIfNeeded } from "./seedDemoData.ts";
import { syncEnvBootstrapAdmin } from "../Services/bootstrapAdminService.ts";

export type MongoConnectionHint =
  | "not_configured"
  | "atlas_ip_allowlist"
  | "auth_failed"
  | "network"
  | null;

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("MongoDB connection is not configured on the server.");
    this.name = "DatabaseNotConfiguredError";
  }
}

export class DatabaseUnavailableError extends Error {
  hint: MongoConnectionHint;

  constructor(hint: MongoConnectionHint = "network", cause?: unknown) {
    super(
      hint === "atlas_ip_allowlist"
        ? "MongoDB Atlas rejected the TLS handshake. Add your server IP (or 0.0.0.0/0 for cloud preview) to Network Access in MongoDB Atlas."
        : hint === "auth_failed"
        ? "MongoDB Atlas authentication failed. Verify the database username and password in MONGODB_URI."
        : "Unable to connect to MongoDB Atlas at this time.",
      { cause }
    );
    this.name = "DatabaseUnavailableError";
    this.hint = hint;
  }
}

let client: MongoClient | null = null;
let initializedDb: Db | null = null;
let initPromise: Promise<Db> | null = null;
let lastFailureHint: MongoConnectionHint = null;

function classifyMongoError(err: unknown): MongoConnectionHint {
  const message = err instanceof Error ? err.message : String(err ?? "");
  if (/ssl alert number 80|tlsv1 alert internal error|tls|ssl/i.test(message)) {
    return "atlas_ip_allowlist";
  }
  if (/authentication failed|bad auth|auth failed|not authorized/i.test(message)) {
    return "auth_failed";
  }
  return "network";
}

export function isMongoConfigured(): boolean {
  return getMongoUri().length > 0;
}

export async function getDb(): Promise<Db> {
  if (initializedDb) {
    return initializedDb;
  }

  const uri = getMongoUri();
  if (!uri) {
    lastFailureHint = "not_configured";
    throw new DatabaseNotConfiguredError();
  }

  if (!initPromise) {
    initPromise = (async () => {
      const isSrv = uri.startsWith("mongodb+srv://");
      const mongoOptions = getMongoOptions();
      const secureContext = tls.createSecureContext({
        ecdhCurve: "X25519:P-256:P-384",
        minVersion: "TLSv1.2",
      });
      const nextClient = new MongoClient(uri, {
        maxPoolSize: mongoOptions.maxPoolSize,
        serverSelectionTimeoutMS: mongoOptions.serverSelectionTimeoutMS,
        connectTimeoutMS: mongoOptions.connectTimeoutMS,
        family: 4,
        autoSelectFamily: false,
        ...(isSrv ? { tls: true, secureContext } : {}),
        serverApi: {
          version: ServerApiVersion.v1,
          strict: false,
          deprecationErrors: false,
        },
      });

      try {
        await nextClient.connect();
        const db = nextClient.db(getMongoDbName());
        await db.command({ ping: 1 });
        await ensureIndexes(db);
        if (shouldSeedDemoData()) {
          await seedDemoDataIfNeeded(db);
        }
        await syncEnvBootstrapAdmin(db);
        client = nextClient;
        initializedDb = db;
        lastFailureHint = null;
        return db;
      } catch (err) {
        initPromise = null;
        await nextClient.close().catch(() => {});
        const hint = classifyMongoError(err);
        lastFailureHint = hint;
        console.error(
          `[MongoDB] Connection/initialization failed (${hint}):`,
          err instanceof Error ? err.message : "unknown error"
        );
        throw new DatabaseUnavailableError(hint, err);
      }
    })();
  }

  return initPromise;
}

export async function checkMongoHealth(): Promise<{
  configured: boolean;
  connected: boolean;
  hint: MongoConnectionHint;
}> {
  if (!isMongoConfigured()) {
    return { configured: false, connected: false, hint: "not_configured" };
  }
  try {
    const db = await getDb();
    await db.command({ ping: 1 });
    return { configured: true, connected: true, hint: null };
  } catch (err) {
    const hint =
      err instanceof DatabaseUnavailableError
        ? err.hint
        : lastFailureHint ?? classifyMongoError(err);
    return { configured: true, connected: false, hint };
  }
}

export async function closeMongoConnection(): Promise<void> {
  if (client) {
    await client.close();
    client = null;
    initializedDb = null;
    initPromise = null;
  }
}
