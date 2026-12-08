import { pool } from "../database/database";

import type { Request, Response } from "express";
import type {
  CreateInterestInput,
  InterestPublicResponse,
} from "../types/interest";
// About users and posts thourgh intrests
export async function getInterests(req: Request, res: Response) {
  const interests: InterestPublicResponse[] =
    await getPublicInterestsResponse();

  return res.json(interests);
}

export async function getInterestsById(req: Request, res: Response) {
  const id = req.params.id;

  if (typeof id !== "string") {
    return res.status(400).json({
      error: { message: "Invalid interest ID" },
    });
  }

  const interests: InterestPublicResponse | undefined =
    await getPublicInterestsResponseById(id);

  if (!interests) {
    return res.status(404).json({
      error: { message: "Interest not found" },
    });
  }

  return res.json(interests);
}

export async function addInterest(req: Request, res: Response) {
  const interestInput: CreateInterestInput = req.body;

  try {
    await createInterest(interestInput);

    return res.status(201).json({
      message: "Interest created successfully",
    });
  } catch (error: any) {
    if (error.code === "23505") {
      return res.status(409).json({
        error: { message: "Interest already exists" },
      });
    }

    return res.status(500).json({
      error: { message: "Internal server error" },
    });
  }
}

async function getPublicInterestsResponse(): Promise<InterestPublicResponse[]> {
  const results = await pool.query<InterestPublicResponse>(
    `
        SELECT id, name, description
        FROM interests
    `,
  );

  return results.rows;
}

async function getPublicInterestsResponseById(
  id: string,
): Promise<InterestPublicResponse | undefined> {
  const results = await pool.query<InterestPublicResponse>(
    `
        SELECT id, name, description
        FROM interests
        WHERE id = $1
    `,
    [id],
  );

  return results.rows[0];
}

async function createInterest(
  interestInput: CreateInterestInput,
): Promise<void> {
  await pool.query(
    `
        INSERT INTO interests (name, description)
        VALUES ($1, $2)
    `,
    [interestInput.name, interestInput.description],
  );
}
