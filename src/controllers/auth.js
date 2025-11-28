import User from "../models/user.js";
import { ERROR_CODES } from "../utilities/constants.js";
import { handleException } from "../utilities/handleException.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

const JWT_KEY = process.env.JWT_KEY || "";

// 🔹 Register User
export const registerUser = async (req, res) => {
    try {
        const { name, email, password, role } = req.body;

        // check existing user
        const existingUser = await User.findOne({ email });
        if (existingUser) throw new Error(ERROR_CODES.USER_EXISTS);

        // hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // save user
        const user = new User({ name, email, password: hashedPassword, role });
        const response = await user.save();

        // create token
        const token = jwt.sign({ id: response._id, role: response.role }, JWT_KEY, { expiresIn: "7d" });

        return res.status(201).send({
            token,
            id: response._id,
            name: response.name,
            email: response.email,
            role: response.role,
        });
    } catch (error) {
        const { status, errorMessage } = handleException(error.message);
        if (status === 500) {
            console.log(`Exception: ${error}`);
            return res.status(500).send();
        } else {
            return res.status(status).send({ errorMessage });
        }
    }
};

// 🔹 Login User
// 🔹 Login User
export const loginUser = async (req, res) => {
  try {
      const { email, password, role } = req.body;

      // 1. Find user by email
      const user = await User.findOne({ email });
      if (!user) throw new Error(ERROR_CODES.INVALID_CREDENTIALS);

      // 2. Check role match
      if (user.role !== role) {
          return res.status(403).send({
              errorMessage: `You are registered as '${user.role}', not '${role}'.`
          });
      }

      // 3. Validate password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) throw new Error(ERROR_CODES.INVALID_CREDENTIALS);

      // 4. Create JWT token
      const token = jwt.sign(
          { id: user._id, role: user.role },
          JWT_KEY,
          { expiresIn: "7d" }
      );

      // 5. Send response
      return res.status(200).send({
          token,
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
      });

  } catch (error) {
      const { status, errorMessage } = handleException(error.message);
      if (status === 500) {
          console.log(`Exception: ${error}`);
          return res.status(500).send({ errorMessage: "Internal server error" });
      } else {
          return res.status(status).send({ errorMessage });
      }
  }
};
