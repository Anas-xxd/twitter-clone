import express from "express";
import request from "supertest";
import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request, Response } from "express";

import interestRouter from "../../src/routes/interestRouter";
import {
  getInterests,
  getInterestsById,
  addInterest,
} from "../../src/controllers/interestController";

vi.mock("../../src/controllers/interestController", () => ({
  getInterests: vi.fn((_req: Request, res: Response) => {
    res.status(200).json({ message: "All interests" });
  }),

  getInterestsById: vi.fn((req: Request, res: Response) => {
    res.status(200).json({ id: req.params.id });
  }),

  addInterest: vi.fn((_req: Request, res: Response) => {
    res.status(201).json({
      message: "Interest created successfully",
    });
  }),
}));

describe("interestRouter", () => {
  const app = express();

  app.use(express.json());
  app.use("/interests", interestRouter);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("should call getInterests for GET /", async () => {
    const response = await request(app).get("/interests");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ message: "All interests" });
    expect(getInterests).toHaveBeenCalledOnce();
  });

  it("should call getInterestsById for GET /:id", async () => {
    const response = await request(app).get("/interests/5");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ id: "5" });
    expect(getInterestsById).toHaveBeenCalledOnce();
  });

  it("should call addInterest for POST /", async () => {
    const interestInput = {
      name: "Technology",
      description: "Technology and innovation",
    };

    const response = await request(app).post("/interests").send(interestInput);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      message: "Interest created successfully",
    });

    expect(addInterest).toHaveBeenCalledOnce();
  });
});
