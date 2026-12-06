import request from "supertest";
import app from "../../src/app";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { pool } from "../../src/database/database";

vi.mock("../../src/database/database", () => ({
  pool: {
    query: vi.fn(),
  },
}));

const mockPost = {
  id: "10",
  user_id: "1",
  text_content: "Hello world!",
  media_url: null,
  likes_count: 5,
  reposts_count: 2,
  comments_count: 3,
  created_at: new Date("2026-11-23T12:00:00Z"),
  username: "anas",
  first_name: "Anas",
  last_name: "Example",
  avatar_url: null,
  is_liked: true,
  is_reposted: false,
  is_following: false,
};

const expectedPostResponse = [
  {
    author: {
      authorId: "1",
      username: "anas",
      firstName: "Anas",
      lastName: "Example",
      avatarUrl: null,
    },
    post: {
      postId: "10",
      textContent: "Hello world!",
      mediaUrl: null,
      createdAt: "2026-11-23T12:00:00.000Z",
      engagement: {
        likesCount: 5,
        repostsCount: 2,
        commentsCount: 3,
        isLiked: true,
        isReposted: false,
        isFollowing: false,
      },
    },
  },
];

describe("Feed Controllers", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  // GET /api/feed/:userId

  describe("GET /api/feed/:userId", () => {
    it("should return the mapped For You feed posts", async () => {
      vi.mocked(pool.query).mockResolvedValueOnce({
        rows: [mockPost],
      } as never);

      const response = await request(app).get("/api/feed/1");

      expect(response.status).toBe(200);
      expect(response.body).toEqual(expectedPostResponse);

      expect(pool.query).toHaveBeenCalledOnce();
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining("FROM posts p"),
        ["1"],
      );
    });

    it("should return an empty array when the feed has no posts", async () => {
      vi.mocked(pool.query).mockResolvedValueOnce({
        rows: [],
      } as never);

      const response = await request(app).get("/api/feed/1");

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it("should return 500 when the database query fails", async () => {
      vi.mocked(pool.query).mockRejectedValueOnce(
        new Error("Database connection failed"),
      );

      const response = await request(app).get("/api/feed/1");

      expect(response.status).toBe(500);
      expect(response.body).toEqual({
        error: {
          message: "Internal server error",
        },
      });
    });
  });

  // GET /api/feed/:userId/following

  describe("GET /api/feed/:userId/following", () => {
    it("should return the mapped Following feed posts", async () => {
      vi.mocked(pool.query).mockResolvedValueOnce({
        rows: [mockPost],
      } as never);

      const response = await request(app).get("/api/feed/1/following");

      expect(response.status).toBe(200);
      expect(response.body).toEqual(expectedPostResponse);

      expect(pool.query).toHaveBeenCalledOnce();
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining("FROM posts p"),
        ["1", undefined, undefined],
      );
    });

    it("should return an empty array when the feed has no posts", async () => {
      vi.mocked(pool.query).mockResolvedValueOnce({
        rows: [],
      } as never);

      const response = await request(app).get("/api/feed/1/following");

      expect(response.status).toBe(200);
      expect(response.body).toEqual([]);
    });

    it("should return 500 when the database query fails", async () => {
      vi.mocked(pool.query).mockRejectedValueOnce(
        new Error("Database connection failed"),
      );

      const response = await request(app).get("/api/feed/1/following");

      expect(response.status).toBe(500);
      expect(response.body).toEqual({
        error: {
          message: "Internal server error",
        },
      });
    });
  });
});
