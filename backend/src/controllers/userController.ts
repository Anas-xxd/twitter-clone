import { pool } from "../database/database";

import type { Request, Response } from "express";
import type {
  UserPublicResponse,
  CreateUserInput,
  CreateUserValidatedInput,
  UserPublicRow,
} from "../types/user";
import { validateCreateUserInput } from "../utils/validateCreateUserInput";
import { mapUserPublicResponse } from "../mappers/userMapper";

export async function getUserById(req: Request, res: Response) {
  const id = req.params.id;

  if (typeof id !== "string") {
    return res.status(400).json({
      error: { message: "Invalid user ID" },
    });
  }

  const userPublicRow: UserPublicRow | undefined =
    await getUserPublicResponse(id);

  if (!userPublicRow) {
    return res.status(404).json({
      error: { message: "User not found" },
    });
  }

  const user = mapUserPublicResponse(userPublicRow);

  return res.json(user);
}

export async function addUser(req: Request, res: Response) {
  const userInput: CreateUserInput = req.body;

  let validatedUserInput: CreateUserValidatedInput;

  try {
    validatedUserInput = await validateCreateUserInput(userInput);
  } catch (error: any) {
    return res.status(400).json({
      error: { message: error.message },
    });
  }

  try {
    await createUser(validatedUserInput);

    return res.status(201).json({
      message: "User created successfully",
    });
  } catch (error: any) {
    if (error.code === "23505") {
      return res.status(409).json({
        error: { message: "Username or email already exists" },
      });
    }

    return res.status(500).json({
      error: { message: "Internal server error" },
    });
  }
}

async function getUserPublicResponse(
  userId: string,
): Promise<UserPublicRow | undefined> {
  const result = await pool.query<UserPublicRow>(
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

        WHERE u.id = $1 AND u.deleted_at IS NULL
        `,
    [userId],
  );

  return result.rows[0];
}

async function createUser(user: CreateUserValidatedInput) {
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
}
