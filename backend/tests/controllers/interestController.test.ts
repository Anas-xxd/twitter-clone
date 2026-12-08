import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request, Response } from "express";
import { pool } from "../../src/database/database";
import {
  getInterests,
  getInterestsById,
  addInterest,
} from "../../src/controllers/interestController";

vi.mock("../../src/database/database", () => ({
  pool: {
    query: vi.fn(),
  },
}));

const mockInterests = [
  { id: "1", name: "Gaming", description: "Video games" },
  { id: "2", name: "Programming", description: "Software development" },
];

const mockInterestInput = {
  name: "Technology",
  description: "Technology and innovation",
};

function createMockResponse() {
  return {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  } as unknown as Response;
}

describe("interestController", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getInterests", () => {
    it("should return all public interests", async () => {
      vi.mocked(pool.query).mockResolvedValue({
        rows: mockInterests,
      } as never);

      const res = createMockResponse();

      await getInterests({} as Request, res);

      expect(pool.query).toHaveBeenCalledOnce();
      expect(res.json).toHaveBeenCalledWith(mockInterests);
    });

    it("should return an empty array when no interests exist", async () => {
      vi.mocked(pool.query).mockResolvedValue({
        rows: [],
      } as never);

      const res = createMockResponse();

      await getInterests({} as Request, res);

      expect(res.json).toHaveBeenCalledWith([]);
    });
  });

  describe("getInterestsById", () => {
    it("should return the interest matching the requested ID", async () => {
      vi.mocked(pool.query).mockResolvedValue({
        rows: [mockInterests[1]],
      } as never);

      const req = {
        params: { id: "2" },
      } as unknown as Request;

      const res = createMockResponse();

      await getInterestsById(req, res);

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining("WHERE id = $1"),
        ["2"],
      );

      expect(res.json).toHaveBeenCalledWith(mockInterests[1]);
    });

    it("should return 400 when the ID is invalid", async () => {
      const req = {
        params: { id: ["1", "2"] },
      } as unknown as Request;

      const res = createMockResponse();

      await getInterestsById(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: { message: "Invalid interest ID" },
      });

      expect(pool.query).not.toHaveBeenCalled();
    });

    it("should return 404 when the interest does not exist", async () => {
      vi.mocked(pool.query).mockResolvedValue({
        rows: [],
      } as never);

      const req = {
        params: { id: "999" },
      } as unknown as Request;

      const res = createMockResponse();

      await getInterestsById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        error: { message: "Interest not found" },
      });
    });
  });

  describe("addInterest", () => {
    it("should create an interest successfully", async () => {
      vi.mocked(pool.query).mockResolvedValue({
        rows: [],
      } as never);

      const req = {
        body: mockInterestInput,
      } as Request;

      const res = createMockResponse();

      await addInterest(req, res);

      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO interests"),
        ["Technology", "Technology and innovation"],
      );

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: "Interest created successfully",
      });
    });

    it("should return 409 when the interest already exists", async () => {
      const duplicateError = Object.assign(new Error("Duplicate interest"), {
        code: "23505",
      });

      vi.mocked(pool.query).mockRejectedValue(duplicateError);

      const req = {
        body: mockInterestInput,
      } as Request;

      const res = createMockResponse();

      await addInterest(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
      expect(res.json).toHaveBeenCalledWith({
        error: { message: "Interest already exists" },
      });
    });

    it("should return 500 when an unexpected database error occurs", async () => {
      vi.mocked(pool.query).mockRejectedValue(
        new Error("Database connection failed"),
      );

      const req = {
        body: mockInterestInput,
      } as Request;

      const res = createMockResponse();

      await addInterest(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
      expect(res.json).toHaveBeenCalledWith({
        error: { message: "Internal server error" },
      });
    });
  });
});
