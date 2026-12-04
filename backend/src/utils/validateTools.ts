import validator from "validator";
import {
  isValidPhoneNumber,
  parsePhoneNumberFromString,
} from "libphonenumber-js";

export function inputNotEmpty(input: string): boolean {
  if (input.trim().length === 0) {
    return false;
  }

  return true;
}

export function isValidEmail(email: unknown): void {
  if (typeof email !== "string" || !validator.isEmail(email.trim())) {
    throw new Error("Invalid email");
  }
}

export function normalizePhoneNumber(phone: unknown): string {
  return parsePhoneNumberFromString(phone as string, "SA")?.number ?? "";
}

export function isValidPhoneNumberValue(phone: unknown): void {
  if (typeof phone !== "string" || !isValidPhoneNumber(phone.trim(), "SA")) {
    throw new Error("Invalid phone number");
  }
}

export function isValidPassword(password: string): void {
  const hasLowercase: boolean = /[a-z]/.test(password);
  const hasUppercase: boolean = /[A-Z]/.test(password);
  const hasNumber: boolean = /[0-9]/.test(password);
  const hasSymbol: boolean = /[^a-zA-Z0-9\s]/.test(password);

  if (!inputNotEmpty(password)) {
    throw new Error("Password is required");
  }

  if (!hasLowercase) {
    throw new Error("Password must contain at least one lowercase letter");
  }

  if (!hasUppercase) {
    throw new Error("Password must contain at least one uppercase letter");
  }

  if (!hasNumber) {
    throw new Error("Password must contain at least one number");
  }

  if (!hasSymbol) {
    throw new Error("Password must contain at least one symbol");
  }

  return;
}

export function isUsernameValid(username: string): void {
  const hasWhiteSpace: boolean = /[\s]/.test(username.trim());

  if (!inputNotEmpty(username)) {
    throw new Error("Username is required");
  }

  if (hasWhiteSpace) {
    throw new Error("Username cannot contain whitespace");
  }
}

export function isNameValid(name: string): void {
  const hasProhibitedCharacters: boolean = /[^a-zA-Z0-9]/.test(name.trim());

  if (!inputNotEmpty(name)) {
    throw new Error("Name is required");
  }

  if (hasProhibitedCharacters) {
    throw new Error("Name contains prohibited characters");
  }
}

export function isBirthdateValid(birthdate: string): void {
  if (!inputNotEmpty(birthdate)) {
    throw new Error("Birthdate is required");
  }

  const isValidDate: boolean = validator.isDate(birthdate.trim(), {
    format: "YYYY-MM-DD",
    strictMode: true,
  });
  const date = new Date(birthdate);
  const birth = new Date(`${birthdate}T00:00:00`);
  const now = new Date();

  let age = now.getFullYear() - birth.getFullYear();

  const birthdayNotReached =
    now.getMonth() < birth.getMonth() ||
    (now.getMonth() === birth.getMonth() && now.getDate() < birth.getDate());

  if (birthdayNotReached) {
    age--;
  }

  if (!isValidDate) {
    throw new Error("Invalid birthdate format");
  }

  if (isNaN(date.getTime())) {
    throw new Error("Invalid birthdate");
  }

  if (date > now) {
    throw new Error("Birthdate cannot be in the future");
  }

  if (date.getFullYear() > now.getFullYear() - 13) {
    throw new Error("User must be at least 13 years old");
  }

  if (age < 13) {
    throw new Error("User must be at least 13 years old");
  }
}
