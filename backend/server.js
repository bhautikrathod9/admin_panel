// Load environment variables from .env
require("dotenv").config();
// Core dependencies
const express = require("express");
const cors = require("cors");
const jwt = require("jsonwebtoken");
const crypto = require("crypto");
// Local modules
const connectDB = require("./config/db");
const User = require("./models/User");

const app = express();

// Connect to MongoDB when server starts
connectDB();

// Allow frontend requests (CORS)
app.use(
  cors({
    origin: process.env.FRONTEND_URL || "http://localhost:5173",
  })
);
app.use(express.json());

const PORT = process.env.PORT || 5001;
const JWT_SECRET = process.env.JWT_SECRET || "dev_secret_change_me";
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

// Create JWT token for authenticated users
const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, {
    expiresIn: JWT_EXPIRES_IN,
  });

// Auto-create the very first admin if no admin exists yet
const ensureFirstAdmin = async () => {
  const adminCount = await User.countDocuments({ role: "admin" });
  if (adminCount > 0) return;

  const username =
    process.env.DEFAULT_ADMIN_USERNAME ||
    `admin_${crypto.randomBytes(3).toString("hex")}`;
  const password =
    process.env.DEFAULT_ADMIN_PASSWORD ||
    crypto.randomBytes(6).toString("base64url");

  await User.create({ username, password, role: "admin" });
  console.log("=========================================");
  console.log("Initial admin created successfully");
  console.log(`Admin username: ${username}`);
  console.log(`Admin password: ${password}`);
  console.log("=========================================");
};

// Verify JWT and attach authenticated user to request
const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.startsWith("Bearer ")
      ? authHeader.split(" ")[1]
      : null;

    if (!token) {
      return res.status(401).json({ message: "Unauthorized: token missing" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ message: "Unauthorized: user not found" });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ message: "Unauthorized: invalid token" });
  }
};

// Restrict route to admin users only
const requireAdmin = (req, res, next) => {
  if (req.user?.role !== "admin") {
    return res.status(403).json({ message: "Forbidden: admin access only" });
  }
  next();
};

// Remove sensitive fields before sending user data
const sanitizeUser = (user) => ({
  id: user._id,
  username: user.username,
  role: user.role,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

// Health check route
app.get("/", (req, res) => {
  res.json({ message: "Backend server is running" });
});

// Login/Signin route (same endpoint)
app.post("/api/auth", async (req, res) => {
  try {
    await ensureFirstAdmin();

    const username = req.body?.username?.trim();
    const { password } = req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "username and password are required" });
    }

    const existingUser = await User.findOne({ username }).select("+password");

    if (existingUser) {
      const validPassword = await existingUser.comparePassword(password);
      if (!validPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      return res.status(200).json({
        message: "Login successful",
        action: "login",
        token: signToken(existingUser),
        user: {
          id: existingUser._id,
          username: existingUser.username,
          role: existingUser.role,
        },
      });
    }

    const newUser = await User.create({ username, password, role: "user" });

    return res.status(201).json({
      message: "Signin successful",
      action: "signin",
      token: signToken(newUser),
      user: {
        id: newUser._id,
        username: newUser.username,
        role: newUser.role,
      },
    });
  } catch (error) {
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
});

// Admin: get all users
app.get("/api/users", authenticate, requireAdmin, async (req, res) => {
  const users = await User.find({}).select("-password").sort({ createdAt: -1 });
  res.status(200).json(users.map(sanitizeUser));
});

// Admin: create user
app.post("/api/users", authenticate, requireAdmin, async (req, res) => {
  try {
    const username = req.body?.username?.trim();
    const { password, role = "user" } = req.body;

    if (!username || !password) {
      return res
        .status(400)
        .json({ message: "username and password are required" });
    }
    if (!["admin", "user"].includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const user = await User.create({ username, password, role });
    return res.status(201).json(sanitizeUser(user));
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "Username already exists" });
    }
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
});

// Admin: update user
app.patch("/api/users/:id", authenticate, requireAdmin, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("+password");
    if (!user) return res.status(404).json({ message: "User not found" });

    const username = req.body?.username?.trim();
    const { password, role } = req.body;

    if (username) user.username = username;
    if (typeof role !== "undefined") {
      if (!["admin", "user"].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }
      user.role = role;
    }
    if (password) user.password = password;

    await user.save();
    return res.status(200).json(sanitizeUser(user));
  } catch (error) {
    if (error?.code === 11000) {
      return res.status(409).json({ message: "Username already exists" });
    }
    return res
      .status(500)
      .json({ message: "Server error", error: error.message });
  }
});

// Admin: delete user
app.delete("/api/users/:id", authenticate, requireAdmin, async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });

  if (user.role === "admin") {
    const adminCount = await User.countDocuments({ role: "admin" });
    if (adminCount <= 1) {
      return res.status(400).json({ message: "Cannot remove the last admin" });
    }
  }

  await User.findByIdAndDelete(req.params.id);
  return res.status(200).json({ message: "User removed" });
});

// Start HTTP server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
