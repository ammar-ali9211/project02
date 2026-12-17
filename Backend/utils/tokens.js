import jwt from "jsonwebtoken";

export const generateToken = (id, role, email) => {
  return jwt.sign({ id, role, email }, process.env.JWT_SECRET || "project02-dev-secret");
};
