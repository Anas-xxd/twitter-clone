import type { CreateUserValidatedInput, CreateUserInput } from "../types/user";

export function mapUserInput(
  createUserInput: CreateUserInput,
  password_hash: string,
  normalizedPhone: string | null,
): CreateUserValidatedInput {
  const createUserValidatedInput: CreateUserValidatedInput = {
    username: createUserInput.username,
    first_name: createUserInput.firstName,
    last_name: createUserInput.lastName,
    birthdate: createUserInput.birthdate,
    email: createUserInput.email,
    phone_number: normalizedPhone,
    password_hash: password_hash,
  };

  return createUserValidatedInput;
}
