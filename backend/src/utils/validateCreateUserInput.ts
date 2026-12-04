import { mapUserInput } from "../mappers/userMapper";
import argon2 from "argon2";
import {
  isUsernameValid,
  isNameValid,
  isValidEmail,
  isValidPassword,
  isBirthdateValid,
  isValidPhoneNumberValue,
  normalizePhoneNumber,
} from "./validateTools";

import type { CreateUserInput, CreateUserValidatedInput } from "../types/user";

export const validateCreateUserInput = async (
  user: CreateUserInput,
): Promise<CreateUserValidatedInput> => {
  try {
    isUsernameValid(user.username);
    isNameValid(user.firstName);
    isNameValid(user.lastName);
    isValidEmail(user.email);
    isValidPassword(user.password);
    isBirthdateValid(user.birthdate);
    isValidPhoneNumberValue(user.phoneNumber);

    const normalizedPhone = normalizePhoneNumber(user.phoneNumber);
    const hashedPassword = await hashPassword(user.password);

    return mapUserInput(user, hashedPassword, normalizedPhone);
  } catch (error) {
    throw new Error("Invalid user input");
  }
};

async function hashPassword(password: string): Promise<string> {
  return argon2.hash(password, {
    type: argon2.argon2id,
  });
}
