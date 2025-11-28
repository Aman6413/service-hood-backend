import jwt from "jsonwebtoken";
import User from "../models/user.js";
import { handleException } from "../utilities/handleException.js";

const JWT_KEY = process.env.JWT_KEY || "";

const validateToken = async (req, res, next) => {
  try {
    // fetch token
    const token = req.header("Authorization")?.replace("Bearer ", "");
    if (!token) return res.status(401).send({ errorMessage: "No token provided" });

    // decode token
    const decoded = jwt.verify(token, JWT_KEY);

    // find user
    const user = await User.findById(decoded.id);
    if (!user) return res.status(401).send({ errorMessage: "Invalid token" });

    // attach user info to request
    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
    };

    // continue
    next();
  } catch (error) {
    const { status, errorMessage } = handleException(error.message);
    if (status === 500) {
      console.log(`Exception: ${error}`);
      return res.status(500).send({ errorMessage: "Internal server error" });
    }
    return res.status(status).send({ errorMessage });
  }
};

export default validateToken;
