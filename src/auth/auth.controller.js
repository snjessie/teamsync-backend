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

const handleLoginRequest = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const result = await authService.login({
      email,
      password,
    });
    res.status(200).json({
      message: "Login successful",
      token: result.token,
      user: {
        id: result.user.id,
        email: result.user.email,
        role: result.user.role,
      },
    });
  } catch (error) {
    next(error);
  }
};

// Testing purpose
const getCurrentUser = async (req, res, next) => {
  res.status(200).json({
    message: "Current user fetched successfully",
    user: req.user,
  });
};

module.exports = {
  handleRegisterRequest,
  handleLoginRequest,
  getCurrentUser,
};
