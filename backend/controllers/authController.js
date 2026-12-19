import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import validator from "validator";
import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import User from "../models/userModel.js";
import { JWT_SECRET } from "../middleware/requireAuth.js";

const TOKEN_TTL = "7d";

const ENV_PATH = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
  ".env"
);

function formatEnvValue(value) {
  if (!value) return '""';
  if (/^[A-Za-z0-9_\-./:@]+$/.test(value)) return value;
  return JSON.stringify(value);
}

// Keep backend/.env in sync with the key saved from the frontend, and update
// the running process so AI generation uses the new key immediately.
async function persistGeminiKeyToEnv(apiKey) {
  const value = String(apiKey ?? "").trim();
  let content = "";
  try {
    content = await fs.readFile(ENV_PATH, "utf8");
  } catch (err) {
    if (err?.code !== "ENOENT") throw err;
  }

  const eol = content.includes("\r\n") ? "\r\n" : "\n";
  const lines = content.length ? content.split(/\r?\n/) : [];
  const envLine = `GEMINI_API_KEY=${formatEnvValue(value)}`;
  let replaced = false;

  const updatedLines = lines
    .map((line) => {
      if (/^[ \t]*GEMINI_API_KEY[ \t]*=/.test(line)) {
        if (replaced) return null;
        replaced = true;
        return envLine;
      }
      return line;
    })
    .filter((line) => line !== null);

  if (!replaced) updatedLines.push(envLine);

  let next = updatedLines.join(eol);
  if (!next.endsWith(eol)) next += eol;

  const tmpPath = `${ENV_PATH}.tmp`;
  await fs.writeFile(tmpPath, next, { mode: 0o600 });
  await fs.rename(tmpPath, ENV_PATH);
  process.env.GEMINI_API_KEY = value;
}

function signToken(user) {
  return jwt.sign({ sub: user._id.toString(), email: user.email }, JWT_SECRET, {
    expiresIn: TOKEN_TTL,
  });
}

function publicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    hasGeminiApiKey: Boolean(user.geminiApiKey && String(user.geminiApiKey).trim()),
    createdAt: user.createdAt,
  };
}

// POST /api/auth/register
export async function register(req, res) {
  try {
    const { name, email, password } = req.body || {};

    if (!name || !String(name).trim()) {
      return res.status(400).json({ success: false, message: "Name is required" });
    }
    if (!email || !validator.isEmail(String(email))) {
      return res.status(400).json({ success: false, message: "A valid email is required" });
    }
    if (!password || String(password).length < 8) {
      return res
        .status(400)
        .json({ success: false, message: "Password must be at least 8 characters" });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ success: false, message: "Email already registered" });
    }

    const passwordHash = await bcrypt.hash(String(password), 10);
    const user = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      passwordHash,
    });

    return res.status(201).json({
      success: true,
      token: signToken(user),
      user: publicUser(user),
    });
  } catch (err) {
    console.error("register error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// POST /api/auth/login
export async function login(req, res) {
  try {
    const { email, password } = req.body || {};

    if (!email || !password) {
      return res
        .status(400)
        .json({ success: false, message: "Email and password are required" });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select(
      "+geminiApiKey"
    );
    if (!user) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    const ok = await bcrypt.compare(String(password), user.passwordHash);
    if (!ok) {
      return res.status(401).json({ success: false, message: "Invalid email or password" });
    }

    return res.status(200).json({
      success: true,
      token: signToken(user),
      user: publicUser(user),
    });
  } catch (err) {
    console.error("login error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// GET /api/auth/me  (requires auth)
export async function me(req, res) {
  try {
    const user = await User.findById(req.userId).select("+geminiApiKey");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return res.status(200).json({ success: true, user: publicUser(user) });
  } catch (err) {
    console.error("me error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// PUT /api/auth/profile
export async function updateProfile(req, res) {
  try {
    const name = String(req.body?.name ?? "").trim();
    if (!name) {
      return res.status(400).json({ success: false, message: "Name is required" });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { name },
      { new: true, runValidators: true }
    ).select("+geminiApiKey");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    return res.status(200).json({
      success: true,
      message: "Profile updated",
      user: publicUser(user),
    });
  } catch (err) {
    console.error("updateProfile error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// PUT /api/auth/password
export async function changePassword(req, res) {
  try {
    const currentPassword = String(req.body?.currentPassword ?? "");
    const newPassword = String(req.body?.newPassword ?? "");

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Current and new password are required",
      });
    }
    if (newPassword.length < 8) {
      return res
        .status(400)
        .json({ success: false, message: "New password must be at least 8 characters" });
    }

    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    const ok = await bcrypt.compare(currentPassword, user.passwordHash);
    if (!ok) {
      return res.status(400).json({ success: false, message: "Current password is incorrect" });
    }

    user.passwordHash = await bcrypt.hash(newPassword, 10);
    await user.save();

    return res.status(200).json({ success: true, message: "Password updated" });
  } catch (err) {
    console.error("changePassword error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// GET /api/auth/gemini-key
export async function getGeminiKey(req, res) {
  try {
    const user = await User.findById(req.userId).select("+geminiApiKey");
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }
    return res.status(200).json({
      success: true,
      apiKey: user.geminiApiKey || "",
      hasGeminiApiKey: Boolean(user.geminiApiKey && String(user.geminiApiKey).trim()),
    });
  } catch (err) {
    console.error("getGeminiKey error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// PUT /api/auth/gemini-key
export async function updateGeminiKey(req, res) {
  try {
    const apiKey = String(req.body?.apiKey ?? "").trim();
    if (!apiKey) {
      return res.status(400).json({ success: false, message: "API key is required" });
    }

    const user = await User.findByIdAndUpdate(
      req.userId,
      { geminiApiKey: apiKey },
      { new: true }
    ).select("+geminiApiKey");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    await persistGeminiKeyToEnv(apiKey);

    return res.status(200).json({
      success: true,
      message: "Gemini API key updated",
      user: publicUser(user),
      apiKey: user.geminiApiKey,
    });
  } catch (err) {
    console.error("updateGeminiKey error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}

// DELETE /api/auth/gemini-key
export async function deleteGeminiKey(req, res) {
  try {
    const user = await User.findByIdAndUpdate(
      req.userId,
      { geminiApiKey: "" },
      { new: true }
    ).select("+geminiApiKey");

    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    await persistGeminiKeyToEnv("");

    return res.status(200).json({
      success: true,
      message: "Gemini API key removed",
      user: publicUser(user),
      apiKey: "",
    });
  } catch (err) {
    console.error("deleteGeminiKey error:", err);
    return res.status(500).json({ success: false, message: "Server error" });
  }
}
