const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const pool = require("../config/db");

async function signup(payload) {
  const { email, password, role, full_name, experience_years, education, company_id } = payload;

  if (!email || !password || !role) {
    throw new Error("email, password, and role are required");
  }

  const [existing] = await pool.query("SELECT user_id FROM users WHERE email = ?", [email]);
  if (existing.length > 0) {
    throw new Error("Email already registered");
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [userResult] = await connection.query(
      "INSERT INTO users (email, password, role) VALUES (?, ?, ?)",
      [email, hashedPassword, role]
    );

    const userId = userResult.insertId;

    if (role === "candidate") {
      await connection.query(
        "INSERT INTO candidate (user_id, full_name, experience_years, education) VALUES (?, ?, ?, ?)",
        [userId, full_name || "", Number(experience_years || 0), education || ""]
      );
    }

    if (role === "recruiter") {
      await connection.query(
        "INSERT INTO recruiter (user_id, company_id) VALUES (?, ?)",
        [userId, company_id || null]
      );
    }

    await connection.commit();

    return { user_id: userId, email, role };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function login(payload) {
  const { email, password } = payload;

  if (!email || !password) {
    throw new Error("email and password are required");
  }

  const [users] = await pool.query("SELECT * FROM users WHERE email = ?", [email]);
  const user = users[0];

  if (!user) {
    throw new Error("Invalid credentials");
  }

  const valid = await bcrypt.compare(password, user.password);
  if (!valid) {
    throw new Error("Invalid credentials");
  }

  const token = jwt.sign(
    { user_id: user.user_id, role: user.role, email: user.email },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  return {
    token,
    user: { user_id: user.user_id, email: user.email, role: user.role }
  };
}

module.exports = {
  signup,
  login
};
