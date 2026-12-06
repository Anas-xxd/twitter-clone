import express from "express";
import request from "supertest";
import feedRouter from "../../src/routes/feedRouter";
import { describe, it, expect, vi } from "vitest";
import type { Request, Response } from "express";

import {
  getForYouFeed,
  getFollowingFeed,
  createNewPost,
} from "../../src/controllers/feedController";

vi.mock("../../src/controllers/feedController", () => ({
  getForYouFeed: vi.fn((_req: Request, res: Response) => {
    res.status(200).json({ message: "For You feed reached" });
  }),
  getFollowingFeed: vi.fn((_req: Request, res: Response) => {
    res.status(200).json({ message: "Following feed reached" });
  }),
  createNewPost: vi.fn((_req: Request, res: Response) => {
    res.status(201).json({ message: "Post created" });
  }),
}));

describe("feedRouter", () => {
  const app = express();
  app.use(express.json());
  app.use("/", feedRouter);

  it("should call getForYouFeed", async () => {
    const response = await request(app).get("/123");

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("For You feed reached");
    expect(getForYouFeed).toHaveBeenCalledOnce();
  });

  it("should call getFollowingFeed", async () => {
    const response = await request(app).get("/123/following");

    expect(response.status).toBe(200);
    expect(response.body.message).toBe("Following feed reached");
    expect(getFollowingFeed).toHaveBeenCalledOnce();
  });

  it("should call createNewPost", async () => {
    const response = await request(app)
      .post("/")
      .send({
        userId: "123",
        post: {
          textContent: "Hello world!",
          mediaUrl: null,
          parentPostId: null,
        },
      });

    expect(response.status).toBe(201);
    expect(response.body.message).toBe("Post created");
    expect(createNewPost).toHaveBeenCalledOnce();
  });
});
