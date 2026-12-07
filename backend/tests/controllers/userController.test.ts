import { describe, it, expect, vi, beforeEach } from "vitest";
import type { Request, Response } from "express";
import { pool } from "../../src/database/database";
import { getUserById, addUser } from "../../src/controllers/userController";
import { validateCreateUserInput } from "../../src/utils/validateCreateUserInput";

vi.mock("../../src/database/database", () => ({
  pool: {
    query: vi.fn(),
  },
}));

vi.mock("../../src/utils/validateCreateUserInput", () => ({
  validateCreateUserInput: vi.fn(),
}));

const mockUser = {
  username: "test_user",
  first_name: "Test",
  last_name: "User",
  bio: "A test account",
  birthdate: "2000-01-01",
  avatar_url: "/avatar.svg",
  banner_url: "/banner.svg",
  created_at: new Date("2026-01-01"),
  followers_count: "10",
  following_count: "5",
};

const expectedPublicUser = {
  username: "test_user",
  firstName: "Test",
  lastName: "User",
  bio: "A test account",
  birthdate: "2000-01-01",
  avatarUrl: "/avatar.svg",
  bannerUrl: "/banner.svg",
  createdAt: new Date("2026-01-01"),
  followersCount: "10",
  followingCount: "5",
};

const mockUserInput = {
  username: "test_user",
  firstName: "Test",
  lastName: "User",
  birthdate: "2000-01-01",
  email: "test@example.com",
  phoneNumber: "+966500000000",
  password: "TestPassword123!",
};

const validatedUserInput = {
  username: "test_user",
  first_name: "Test",
  last_name: "User",
  birthdate: "2000-01-01",
  email: "test@example.com",
  phone_number: "+966500000000",
  password_hash: "hashed_password",
};

function createMockResponse() {
  return {
    status: vi.fn().mockReturnThis(),
    json: vi.fn(),
  } as unknown as Response;
}

describe("userController", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getUserById", () => {
    it("should return the public user information", async () => {
      vi.mocked(pool.query).mockResolvedValue({
        rows: [mockUser],
      } as never);

      const req = {
        params: { id: "5" },
      } as unknown as Request;

      const res = createMockResponse();

      await getUserById(req, res);

      expect(pool.query).toHaveBeenCalledOnce();
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining("WHERE u.id = $1"),
        ["5"],
      );
      expect(res.json).toHaveBeenCalledWith(expectedPublicUser);
    });

    it("should return 400 when the ID is invalid", async () => {
      const req = {
        params: { id: ["5"] },
      } as unknown as Request;

      const res = createMockResponse();

      await getUserById(req, res);

      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: { message: "Invalid user ID" },
      });
      expect(pool.query).not.toHaveBeenCalled();
    });

    it("should return 404 when the user does not exist", async () => {
      vi.mocked(pool.query).mockResolvedValue({
        rows: [],
      } as never);

      const req = {
        params: { id: "999" },
      } as unknown as Request;

      const res = createMockResponse();

      await getUserById(req, res);

      expect(res.status).toHaveBeenCalledWith(404);
      expect(res.json).toHaveBeenCalledWith({
        error: { message: "User not found" },
      });
    });
  });

  describe("addUser", () => {
    it("should create a user successfully", async () => {
      vi.mocked(validateCreateUserInput).mockResolvedValue(validatedUserInput);
      vi.mocked(pool.query).mockResolvedValue({
        rows: [],
      } as never);

      const req = {
        body: mockUserInput,
      } as unknown as Request;

      const res = createMockResponse();

      await addUser(req, res);

      expect(validateCreateUserInput).toHaveBeenCalledWith(mockUserInput);
      expect(pool.query).toHaveBeenCalledOnce();
      expect(pool.query).toHaveBeenCalledWith(
        expect.stringContaining("INSERT INTO users"),
        [
          "test_user",
          "Test",
          "User",
          "2000-01-01",
          "test@example.com",
          "+966500000000",
          "hashed_password",
        ],
      );
      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith({
        message: "User created successfully",
      });
    });

    it("should return 400 when user input is invalid", async () => {
      vi.mocked(validateCreateUserInput).mockRejectedValue(
        new Error("Invalid email"),
      );

      const req = {
        body: mockUserInput,
      } as unknown as Request;

      const res = createMockResponse();

      await addUser(req, res);

      expect(pool.query).not.toHaveBeenCalled();
      expect(res.status).toHaveBeenCalledWith(400);
      expect(res.json).toHaveBeenCalledWith({
        error: { message: "Invalid email" },
      });
    });

    it("should return 409 when the username or email already exists", async () => {
      vi.mocked(validateCreateUserInput).mockResolvedValue(validatedUserInput);

      const duplicateError = Object.assign(new Error("Duplicate value"), {
        code: "23505",
      });

      vi.mocked(pool.query).mockRejectedValue(duplicateError);

      const req = {
        body: mockUserInput,
      } as unknown as Request;

      const res = createMockResponse();

      await addUser(req, res);

      expect(res.status).toHaveBeenCalledWith(409);
    });

    it("should return 500 when an unexpected database error occurs", async () => {
      vi.mocked(validateCreateUserInput).mockResolvedValue(validatedUserInput);
      vi.mocked(pool.query).mockRejectedValue(
        new Error("Database connection failed"),
      );

      const req = {
        body: mockUserInput,
      } as unknown as Request;

      const res = createMockResponse();

      await addUser(req, res);

      expect(res.status).toHaveBeenCalledWith(500);
    });
  });
});
