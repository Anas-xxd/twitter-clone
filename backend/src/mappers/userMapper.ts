import type {
  CreateUserValidatedInput,
  CreateUserInput,
  UserPublicRow,
  UserPublicResponse,
} from "../types/user";

export function mapUserPublicResponse(user: UserPublicRow): UserPublicResponse {
  return {
    username: user.username,
    firstName: user.first_name,
    lastName: user.last_name,
    bio: user.bio,
    birthdate: user.birthdate,
    avatarUrl: user.avatar_url,
    bannerUrl: user.banner_url,
    createdAt: user.created_at,
    followersCount: user.followers_count,
    followingCount: user.following_count,
  };
}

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
