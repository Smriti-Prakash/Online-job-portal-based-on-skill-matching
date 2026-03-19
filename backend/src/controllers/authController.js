const authService = require("../services/authService");

async function signup(req, res, next) {
  try {
    const result = await authService.signup(req.body);
    res.status(201).json(result);
  } catch (error) {
    if (error.message.includes("required") || error.message.includes("registered")) {
      return res.status(400).json({ message: error.message });
    }
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const result = await authService.login(req.body);
    res.json(result);
  } catch (error) {
    if (error.message.includes("Invalid") || error.message.includes("required")) {
      return res.status(401).json({ message: error.message });
    }
    return next(error);
  }
}

module.exports = {
  signup,
  login
};
