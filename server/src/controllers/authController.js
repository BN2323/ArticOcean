const { User } = require("../models");
const jwt = require("jsonwebtoken");
const config = require("../config/config");

exports.register = async (req, res) => {
  try {
    const { username, password, name, email, bio, avatar } = req.body;
    const existingUser = await User.findOne({ where: { username } });
    if (existingUser) return res.status(400).json({ message: "Username already taken" });

    const user = await User.create({ username, password, name, email, bio, avatar });
    const token = jwt.sign({ id: user.id }, config.JWT_SECRET, { expiresIn: "7d" });

    res.status(201).json({ user: { id: user.id, username: user.username, name: user.name, email: user.email, bio: user.bio, avatar: user.avatar }, token });
  } catch (error) {
    // The raw error holds the SQL values, including the password hash: never log or send it.
    // Its message can quote submitted values too, so log only the kind of error.
    console.error("Register error:", error.name, error.original?.code);
    res.status(500).json({ message: "Error registering user" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ where: { email} });
    if (!user) return res.status(400).json({ message: "Invalid credentials" });


    const valid = await user.validatePassword(password);
    if (!valid) return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user.id }, config.JWT_SECRET, { expiresIn: "7d" });
    
    res.json({ user: { id: user.id, username: user.username, name: user.name, email: user.email, bio: user.bio, avatar: user.avatar }, token });
  } catch (error) {
    console.error("Login error:", error.name, error.original?.code);
    res.status(500).json({ message: "Error logging in" });
  }
};
