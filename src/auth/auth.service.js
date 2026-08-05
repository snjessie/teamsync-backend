const bcrypt = require("bcrypt");
const authRepository = require("./auth.repository");
const ConflictError = require("../errors/ConflictError");
const UnauthorizedError = require("../errors/UnauthorizedError");
const jwt = require("jsonwebtoken");

const createNewUser = async (userData) => {
  const { organizationId, name, email, password } = userData;

  const existingUser = await authRepository.findByEmail(email);
  if (existingUser) {
    throw new ConflictError("User with this email already exists");
  }
  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = {
    organizationId,
    name,
    email,
    passwordHash: hashedPassword,
  };

  const createdUser = await authRepository.createUser(newUser);
  return createdUser;
};

const login = async (loginData) => {
  const { email, password } = loginData;
  const user = await authRepository.findByEmail(email);
  if (!user) {
    throw new UnauthorizedError("Invalid email or password");
  }

  const isPasswordCorrect = await bcrypt.compare(password, user.password_hash);
  if (!isPasswordCorrect) {
    throw new UnauthorizedError("Invalid email or password");
  }

  const payload = {
    id: user.id,
    organizationId: user.organization_id,
    role: user.role,
  };

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

  return { user, token };
};

module.exports = {
  createNewUser,
  login,
};
