import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";

const app = express();
const PORT = 3000;
const BACKEND_URL = "http://127.0.0.1:5000";

app.use(cors());
app.use(express.json({ limit: "50mb" }));

// ==========================================
// REVERSE PROXY TO NODE+EXPRESS BACKEND (PORT 5000)
// ==========================================
const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailers",
  "transfer-encoding",
  "upgrade",
  "host",
  "content-length",
]);

app.use("/api/v1", async (req, res) => {
  const targetUrl = `${BACKEND_URL}${req.originalUrl}`;
  try {
    const headers: Record<string, string> = {};
    for (const [key, value] of Object.entries(req.headers)) {
      if (value !== undefined && !HOP_BY_HOP_HEADERS.has(key.toLowerCase())) {
        headers[key] = Array.isArray(value) ? value.join(",") : String(value);
      }
    }

    const fetchOptions: RequestInit = {
      method: req.method,
      headers: headers,
    };

    if (!["GET", "HEAD"].includes(req.method) && req.body && Object.keys(req.body).length > 0) {
      fetchOptions.body = JSON.stringify(req.body);
      if (!headers["content-type"]) {
        headers["content-type"] = "application/json";
      }
    }

    const response = await fetch(targetUrl, fetchOptions);

    res.status(response.status);
    response.headers.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      if (!HOP_BY_HOP_HEADERS.has(lowerKey) && lowerKey !== "content-encoding") {
        res.setHeader(key, value);
      }
    });

    const text = await response.text();
    res.send(text);
  } catch (err) {
    console.error(
      `Error proxying request ${req.method} ${req.originalUrl} to backend service:`,
      err,
    );
    res.status(502).json({ success: false, message: "Backend service unreachable" });
  }
});

// ==========================================
// VITE OR STATIC FILE SERVING MIDDLEWARE
// ==========================================
async function start() {
  const { spawn } = await import("child_process");

  // 1. Start Python ML service dynamically in background on port 9000
  try {
    const mlDir = path.join(process.cwd(), "ml_service");
    const mainPyPath = path.join(mlDir, "app", "main.py");
    const isWin = process.platform === "win32";

    if (fs.existsSync(mainPyPath)) {
      console.log("Launching Python ML Service in background at:", mlDir);
      // Spawn python without shell: true to avoid cmd.exe quoting issues on paths with spaces
      const mlProcess = spawn(
        isWin ? "python" : "python3",
        ["-m", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "9000"],
        {
          cwd: mlDir,
          stdio: "inherit",
          shell: false,
        },
      );

      mlProcess.on("error", (err) => {
        console.warn(
          "Notice: Python or uvicorn not found in PATH. Node backend will use resilient ML fallback mode:",
          err.message,
        );
      });

      mlProcess.on("exit", (code) => {
        if (code !== 0 && code !== null) {
          console.warn(
            `Notice: Python ML service process exited with code ${code}. Node backend will seamlessly handle ML features using resilient AI fallback mode.`,
          );
        }
      });

      process.on("exit", () => {
        try {
          mlProcess.kill();
        } catch (_) {}
      });
    } else {
      console.log(
        "Python ML service main.py not found. Skipping ML service startup, backend will run in resilient local fallback mode.",
      );
    }
  } catch (e) {
    console.error("Error setting up child process for Python ML service:", e);
  }

  // 2. Start separate Node + Express backend service in background on port 5000
  try {
    const backendDir = path.join(process.cwd(), "backend");
    const backendIndexPath = path.join(backendDir, "src", "index.js");

    console.log("Launching separate Node+Express backend service in background at:", backendDir);

    // Use process.execPath with shell: false so paths with spaces (e.g. C:\Program Files\nodejs\node.exe) work cleanly on Windows
    const backendProcess = spawn(process.execPath, [backendIndexPath], {
      cwd: backendDir,
      stdio: "inherit",
      shell: false,
      env: { ...process.env, PORT: "5000" },
    });

    backendProcess.on("error", (err) => {
      console.error("Failed to start separate Node backend service process:", err.message);
    });

    process.on("exit", () => {
      try {
        backendProcess.kill();
      } catch (_) {}
    });
  } catch (e) {
    console.error("Error setting up child process for separate Node backend service:", e);
  }

  // 3. Mount Frontend (Vite for development or Static Assets for production)
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
    console.log("Vite development server mounted as middleware");
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
    console.log("Serving static files from", distPath);
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Main gateway router running at http://0.0.0.0:${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start main gateway server:", err);
});
