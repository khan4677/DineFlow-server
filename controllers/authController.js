// authController — add handler functions here
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import User from "../models/User.js";

const generateToken = (user) =>
  jwt.sign(
    { id: user._id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "7d" }
  );

// POST /api/auth/register
export const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const exists = await User.findOne({ email });
    if (exists) return res.status(400).json({ success: false, message: "Email already in use" });

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, password: hashed, authProvider: "local" });
    const token = generateToken(user);

    res.status(201).json({ success: true, token, data: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/login
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user || !user.password)
      return res.status(401).json({ success: false, message: "Invalid credentials" });

    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ success: false, message: "Invalid credentials" });

    if (!user.isActive) return res.status(403).json({ success: false, message: "Account deactivated" });

    const token = generateToken(user);
    res.json({ success: true, token, data: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// POST /api/auth/firebase
export const firebaseAuth = async (req, res) => {
  try {
    const { name, email, photoURL, authProvider } = req.body;
    let user = await User.findOne({ email });

    if (!user) {
      user = await User.create({ name, email, photoURL, authProvider: authProvider || "firebase", password: null });
    }

    if (!user.isActive) return res.status(403).json({ success: false, message: "Account deactivated" });

    const token = generateToken(user);
    res.json({ success: true, token, data: { id: user._id, name: user.name, email: user.email, role: user.role, photoURL: user.photoURL } });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
