import mongoose from "mongoose";
import dotenv from "dotenv";
import path from "path";
import fs from "fs";
import dns from "dns";

const backendEnvPath = path.resolve(process.cwd(), "backend", ".env");
const rootEnvPath = path.resolve(process.cwd(), ".env");

if (fs.existsSync(backendEnvPath)) {
  dotenv.config({ path: backendEnvPath, override: true });
}
if (fs.existsSync(rootEnvPath)) {
  dotenv.config({ path: rootEnvPath, override: false });
}
if (process.env.NODE_ENV !== "production") {
  dotenv.config({ override: true });
}

// Automatically configure Google & Cloudflare DNS to bypass local ISP / Windows SRV lookup failures
try {
  dns.setServers(["8.8.8.8", "1.1.1.1"]);
} catch (_) {}

/**
 * @description Establishes a connection to MongoDB using Mongoose.
 * Falls back gracefully with custom logging if MongoDB is offline or misconfigured.
 */
const connectDB = async () => {
  try {
    const mongoUri = process.env.MONGO_URI || process.env.MONGODB_URI;
    const mongoDbName = process.env.MONGO_DB || "replate";

    if (!mongoUri || !mongoUri.trim()) {
      console.log("ℹ️  [DB] MONGO_URI is not set. Running in resilient mock-persistence mode.");
      return { isMock: true };
    }

    const connectionUri = mongoUri.trim();
    console.log(`🔌 [DB] Connecting to MongoDB Atlas database "${mongoDbName}"...`);

    // Connect to MongoDB
    const connectionInstance = await mongoose.connect(connectionUri, {
      dbName: mongoDbName,
      serverSelectionTimeoutMS: 10000,
    });

    console.log(`\n✅ [DB] MongoDB Connected! Host: ${connectionInstance.connection.host}`);

    // Seed initial data if database is fresh
    import("./seed.js")
      .then(({ seedInitialData }) => seedInitialData())
      .catch((err) => {
        console.error("Failed to execute DB seed:", err);
      });

    return { isMock: false, connection: connectionInstance };
  } catch (error) {
    console.log(
      `\nℹ️  [DB] MongoDB connection unavailable (${error.message}). Running in resilient mock-persistence mode.`,
    );

    if (error.message.includes("querySrv") || error.message.includes("ECONNREFUSED")) {
      console.log(
        "\n💡 [DB Fix Hint] MongoDB Atlas Connection / DNS Issue:\n" +
          "   1. Network Access / IP Whitelist: Go to MongoDB Atlas -> Network Access -> Add IP Address -> 'Allow Access From Anywhere' (0.0.0.0/0).\n" +
          "   2. Local Windows Firewall/DNS: Your local network or ISP DNS blocked SRV resolution.\n" +
          "   3. Note: The app automatically runs seamlessly in resilient fallback mode so all functionality continues working!",
      );
    } else if (
      error.message.includes("bad auth") ||
      error.message.includes("authentication failed")
    ) {
      console.log(
        "\n💡 [DB Fix Hint] MongoDB Atlas Authentication Failed:\n" +
          "   1. Double check your Database Username and Password in MongoDB Atlas (Database Access tab).\n" +
          "   2. If your password has special characters like '@', '#', ':', '?', or '%', URL-encode them (e.g. replace '@' with '%40').\n" +
          "   3. Ensure Network Access in MongoDB Atlas allows IP 0.0.0.0/0 (Allow access from anywhere).",
      );
    }
    return { isMock: true, error };
  }
};

export default connectDB;
export { connectDB };
