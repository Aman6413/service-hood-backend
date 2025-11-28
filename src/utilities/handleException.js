// src/utilities/handleException.js

import { ERROR_CODES } from "./constants.js";

export const handleException = (errorCode) => {
  switch (errorCode) {
    case ERROR_CODES.USER_EXISTS:
      return { status: 400, errorMessage: "User already exists" };
    case ERROR_CODES.INVALID_CREDENTIALS:
      return { status: 401, errorMessage: "Invalid credentials" };
    default:
      return { status: 500, errorMessage: "Internal server error" };
  }
};
