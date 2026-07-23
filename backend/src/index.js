import dotenv from "dotenv";
import connectDB from "./db/index.js";
import { app } from "./app.js";

// Load configuration parameters from environment or fallback file
dotenv.config();

const PORT = process.env.PORT || 5000;

/**
 * @description Boostraps and starts the Express HTTP gateway
 */
const startServer = async () => {
  try {
    // Connect to database
    await connectDB();

    // Start listening for inbound traffic
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`🚀 [Server] RePlate Backend running on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Fatal Error: Server failed to start:", err);
    process.exit(1);
  }
};

startServer();
