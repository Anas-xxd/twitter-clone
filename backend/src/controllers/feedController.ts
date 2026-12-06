import { pool } from "../database/database";
import { mapPostInput, mapPostResponse } from "../mappers/postMapper";

import type { Request, Response } from "express";
import type {
  PostResponse,
  PostFeedRow,
  CreatePostInput,
  validatedCreatePostInput,
} from "../types/post";

export async function getForYouFeed(req: Request, res: Response) {
  const userId = req.params.userId as string;

  const forYouFeed: PostFeedRow[] = await getForYouFeedResponse(userId);
  const response: PostResponse[] = mapPostResponse(forYouFeed);

  return res.json(response);
}

export async function getFollowingFeed(req: Request, res: Response) {
  const userId = req.params.userId as string;

  const followingFeed: PostFeedRow[] = await getFollowingFeedResponse(userId);
  const response: PostResponse[] = mapPostResponse(followingFeed);

  return res.json(response);
}

export async function createNewPost(req: Request, res: Response) {
  const userId = req.body.userId;
  const postInput: CreatePostInput = req.body.post;

  const validatedCreatePostInput: validatedCreatePostInput =
    mapPostInput(postInput);
  const newPost: PostFeedRow = await createPost(
    userId,
    validatedCreatePostInput,
  );
  const response: PostResponse = mapPostResponse([newPost])[0];

  return res.status(201).json(response);
}

async function getFollowingFeedResponse(
  userId: string,
  lastPostDate?: Date,
  lastPostId?: number,
): Promise<PostFeedRow[]> {
  const results = await pool.query<PostFeedRow>(
    `
    SELECT p.id, p.user_id, p.text_content, p.media_url, p.likes_count, 
      p.reposts_count, p.comments_count, p.created_at,
      u.username, u.first_name, u.last_name, u.avatar_url,

      EXISTS (
        SELECT 1
        FROM likes l
        WHERE l.user_id = $1
          AND l.post_id = p.id
      ) AS is_liked,
  
      EXISTS (
        SELECT 1
        FROM reposts r
        WHERE r.user_id = $1
          AND r.post_id = p.id
      ) AS is_reposted,

      p.user_id <> $1 AS is_following

    FROM posts p
    JOIN users u 
      ON p.user_id = u.id
    
    WHERE
      p.parent_post_id IS NULL
      AND (
        p.user_id = $1
        OR EXISTS (
          SELECT 1
          FROM follows f
          WHERE f.follower_id = $1
            AND f.following_id = p.user_id
        )
      )
      AND ($2::TIMESTAMPTZ IS NULL OR (p.created_at, p.id) < ($2, $3))

    ORDER BY p.created_at DESC, p.id DESC
      
    LIMIT 20;
    `,
    [userId, lastPostDate, lastPostId],
  );

  return results.rows;
}

async function getForYouFeedResponse(userId: string): Promise<PostFeedRow[]> {
  const results = await pool.query<PostFeedRow>(
    `
    SELECT p.id, p.user_id, p.text_content, p.media_url, p.likes_count, 
      p.reposts_count, p.comments_count, p.created_at,
      u.username, u.first_name, u.last_name, u.avatar_url,

      EXISTS (
        SELECT 1
        FROM likes l
        WHERE l.user_id = $1
          AND l.post_id = p.id
      ) AS is_liked,
  
      EXISTS (
        SELECT 1
        FROM reposts r
        WHERE r.user_id = $1
          AND r.post_id = p.id
      ) AS is_reposted,

      p.user_id <> $1 AS is_following

    FROM posts p
    JOIN users u 
      ON p.user_id = u.id

    ORDER BY p.created_at DESC, p.id DESC
      
    LIMIT 20;
    `,
    [userId],
  );

  return results.rows;
}

async function createPost(
  userId: string,
  validatedCreatePostInput: validatedCreatePostInput,
): Promise<PostFeedRow> {
  try {
    const result = await pool.query(
      `
      WITH new_post AS (
        INSERT INTO posts (
          user_id, text_content, media_url, parent_post_id
        )
        VALUES ($1, $2, $3, $4)
        RETURNING 
          id, user_id, text_content, media_url, likes_count,
          reposts_count, comments_count, parent_post_id,
          created_at, updated_at
      )

      SELECT
        p.id, p.user_id, p.text_content, p.media_url,
        p.likes_count, p.reposts_count, p.comments_count,
        p.created_at,

        u.username, u.first_name, u.last_name, u.avatar_url,

        FALSE AS is_liked,
        FALSE AS is_reposted,
        FALSE AS is_following

      FROM new_post p
      JOIN users u
        ON p.user_id = u.id;
      `,
      [
        userId,
        validatedCreatePostInput.text_content,
        validatedCreatePostInput.media_url,
        validatedCreatePostInput.parent_post_id,
      ],
    );

    return result.rows[0];
  } catch (error: any) {
    console.error("Error creating post:", error);
    throw error;
  }
}
