import { pool } from "../database/database";

import type { Request, Response } from "express";
import type {
  UserResponse,
  UserPublicResponse,
  CreateUserInput,
  CreateUserValidatedInput,
} from "../types/user";
import { validateCreateUserInput } from "../utils/validateCreateUserInput";

export async function getUserById(req: Request, res: Response) {
  const id = req.params.id;

  if (typeof id !== "string") {
    return res.status(400).json({
      error: { message: "Invalid user ID" },
    });
  }

  const user: UserPublicResponse = await getUserPublicResponse(id);

  return res.json(user);
}

export async function getUserResponse(userId: string): Promise<UserResponse> {
  const result = await pool.query<UserResponse>(``);

  return result.rows[0];
}

export async function addUser(req: Request, res: Response) {
  const userInput: CreateUserInput = req.body;

  try {
    const validatedUserInput: CreateUserValidatedInput =
      await validateCreateUserInput(userInput);

    await createUser(validatedUserInput);

    return res.status(201).json({
      message: "User created successfully",
    });
  } catch (error: any) {
    return res.status(400).json({
      error: { message: error.message },
    });
  }
}

async function getUserPublicResponse(
  userId: string,
): Promise<UserPublicResponse> {
  const result = await pool.query<UserPublicResponse>(
    `
        SELECT u.username, u.first_name, u.last_name, u.bio, u.birthdate, 
            u.avatar_url, u.banner_url, u.created_at,

        (
            SELECT COUNT(*)
            FROM follows f
            WHERE f.following_id = u.id
        ) AS followers_count,

        (
            SELECT COUNT(*)
            FROM follows f
            WHERE f.follower_id = u.id
        ) AS following_count

        FROM users u

        WHERE u.id = $1
        `,
    [userId],
  );

  return result.rows[0];
}

async function createUser(user: CreateUserValidatedInput) {
  try {
    await pool.query(
      `
      INSERT INTO users (username, first_name, last_name, birthdate, 
        email, phone_number, password_hash)
      VALUES ($1, $2, $3, $4, $5, $6, $7);
      `,
      [
        user.username,
        user.first_name,
        user.last_name,
        user.birthdate,
        user.email,
        user.phone_number,
        user.password_hash,
      ],
    );
  } catch (error: any) {
    if (error.code === "23505") {
    }

    throw error;
  }
}
