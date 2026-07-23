import express from "express";
import cors from "cors";
import { authRouter } from "./routes/auth.routes.js";
import { donationRouter } from "./routes/donation.routes.js";
import { ngoRouter } from "./routes/ngo.routes.js";
import { volunteerRouter } from "./routes/volunteer.routes.js";
import { analyticsRouter } from "./routes/analytics.routes.js";
import { mlRouter } from "./routes/ml.routes.js";
import { notificationRouter } from "./routes/notification.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();

// Standard middlewares
const corsOrigins = process.env.CORS_ORIGINS || "*";
app.use(
  cors({
    origin: corsOrigins === "*" ? "*" : corsOrigins.split(","),
    credentials: true,
  }),
);

app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

app.get("/", (req, res) => {
    res.send("Backend is running");
});

// Heartbeat Health check
app.get("/api/v1/health", (req, res) => {
  res.status(200).json({
    status: "ok",
    service: "replate-node-backend",
    timestamp: new Date().toISOString(),
  });
});

// App API routes registration
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/donations", donationRouter);
app.use("/api/v1/ngos", ngoRouter);
app.use("/api/v1/volunteers", volunteerRouter);
app.use("/api/v1/analytics", analyticsRouter);
app.use("/api/v1/ml", mlRouter);
app.use("/api/v1/notifications", notificationRouter);

// Global operational error handling middleware
app.use(errorHandler);

export { app };
export default app;
