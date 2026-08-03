const bcrypt = require("bcrypt");
const authRepository = require("./auth.repository");
const ConflictError = require("../errors/ConflictError");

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

module.exports = {
  createNewUser,
};
