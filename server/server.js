
require("dotenv").config();

const dns = require("dns");
dns.setServers(["8.8.8.8", "8.8.4.4"]);

const express = require("express");
const cors = require("cors");
const cookieParser = require("cookie-parser");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

const connectDB = require("./config/db");

// Authentication Routes
const authRoutes = require("./routes/auth/authRoutes");
const googleAuthRoutes = require("./routes/auth/googleAuthRoutes");

// Super Admin Routes
const superAdminRoutes = require("./routes/superAdmin/superAdminRoutes");
const schoolRoutes = require("./routes/superAdmin/schoolRoutes");
const planRoutes = require("./routes/superAdmin/planRoutes");
const subscriptionRoutes = require("./routes/superAdmin/subscriptionRoutes");
const schoolAdminInviteRoutes = require("./routes/superAdmin/schoolAdminInviteRoutes");

// Main Website Routes
const mainWebsiteRoutes = require("./routes/mainWebsiteRoutes");

// School Website Routes
const schoolWebsiteRoutes = require("./routes/schoolWebsiteRoutes");

// Public School Admin Invite Routes
const publicSchoolAdminInviteRoutes = require("./routes/publicSchoolAdminInviteRoutes");

const app = express();

app.set("trust proxy", 1);

// Security Middleware
app.use(
  helmet({
    crossOriginOpenerPolicy: {
      policy: "same-origin-allow-popups",
    },
  })
);

// CORS Configuration
const allowedOrigins = (
  process.env.CLIENT_URL ||
  "http://localhost:5173,https://eduschoolhub.vercel.app"
)
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      const normalizedOrigin = origin?.replace(/\/+$/, "");

      if (!origin || allowedOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json({ limit: "10kb" }));
app.use(cookieParser());

// Health Endpoint
app.get("/api/health", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "EduSchoolHub API is running",
  });
});

// Root Endpoint
app.get("/", (req, res) => {
  return res.status(200).json({
    success: true,
    message: "EduSchoolHub Backend is running",
  });
});

// Database Connection Cache for Vercel
let dbConnectionPromise;

const ensureDBConnection = async (req, res, next) => {
  try {
    if (
      !process.env.JWT_SECRET ||
      !process.env.JWT_REFRESH_SECRET ||
      !process.env.MONGO_URI
    ) {
      return res.status(500).json({
        success: false,
        message: "Server configuration error",
      });
    }

    if (!dbConnectionPromise) {
      dbConnectionPromise = connectDB().catch((error) => {
        dbConnectionPromise = null;
        throw error;
      });
    }

    await dbConnectionPromise;

    return next();
  } catch (error) {
    console.error("Database connection failed:", error.message);

    return res.status(500).json({
      success: false,
      message: "Database connection failed",
    });
  }
};

// Authentication Rate Limiter
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: "Too many requests. Try again later.",
  },
});

// ========================================
// API ROUTES WITH DATABASE CONNECTION
// ========================================

// Authentication
app.use("/api/auth", ensureDBConnection, authLimiter, authRoutes);
app.use("/api/google-auth", ensureDBConnection, googleAuthRoutes);

// Super Admin
app.use("/api/super-admin", ensureDBConnection, superAdminRoutes);
app.use("/api/schools", ensureDBConnection, schoolRoutes);
app.use("/api/plans", ensureDBConnection, planRoutes);
app.use("/api/subscriptions", ensureDBConnection, subscriptionRoutes);

// Super Admin Invite Management
app.use("/api/super-admin", ensureDBConnection, schoolAdminInviteRoutes);

// Public School Admin Invite
app.use(
  "/api/school-admin-invites",
  ensureDBConnection,
  publicSchoolAdminInviteRoutes
);

// Main Website
app.use("/api/main-website", ensureDBConnection, mainWebsiteRoutes);

// School Website
app.use("/api/school-website", ensureDBConnection, schoolWebsiteRoutes);

// Export Express App for Vercel
module.exports = app;

// ========================================
// LOCAL SERVER
// ========================================

if (require.main === module) {
  const PORT = process.env.PORT || 5000;

  (async () => {
    try {
      if (
        !process.env.JWT_SECRET ||
        !process.env.JWT_REFRESH_SECRET ||
        !process.env.MONGO_URI
      ) {
        throw new Error(
          "JWT_SECRET, JWT_REFRESH_SECRET or MONGO_URI is missing from .env"
        );
      }

      await connectDB();

      if (process.env.NODE_ENV !== "production") {
        app.listen(PORT, () => {
          console.log(`Server running on port ${PORT}`);
        });
      }
    } catch (error) {
      console.error("Server startup failed:", error.message);
      process.exitCode = 1;
    }
  })();
}
