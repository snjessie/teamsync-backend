// const jwt = require("jsonwebtoken");
const authService = require("./auth.service");

const handleRegisterRequest = async (req, res, next) => {
  try {
    const { organizationId, name, email, password } = req.body;
    const user = await authService.createNewUser({
      organizationId,
      name,
      email,
      password,
    });
    res.status(201).json({
      message: "User registered successfully",
      user: { id: user.id, email: user.email, role: user.role },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  handleRegisterRequest,
};
