import express from "express";
import request from "supertest";
import { describe, it, expect, vi } from "vitest";
import type { Request, Response } from "express";
import userRouter from "../../src/routes/userRouter";
import { getUserById, addUser } from "../../src/controllers/userController";

vi.mock("../../src/controllers/userController", () => ({
  getUserById: vi.fn((req: Request, res: Response) => {
    res.status(200).json({ id: req.params.id });
  }),
  addUser: vi.fn((_req: Request, res: Response) => {
    res.status(201).json({
      message: "User created successfully",
    });
  }),
}));

describe("userRouter", () => {
  const app = express();

  app.use(express.json());
  app.use("/api/users", userRouter);

  it("should call getUserById for GET /:id", async () => {
    const response = await request(app).get("/api/users/5");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ id: "5" });
    expect(getUserById).toHaveBeenCalledOnce();
  });

  it("should call addUser for POST /", async () => {
    const userInput = {
      username: "test_user",
      firstName: "Test",
      lastName: "User",
      birthdate: "2000-01-01",
      email: "test@example.com",
      phoneNumber: "+966500000000",
      password: "TestPassword123!",
    };

    const response = await request(app).post("/api/users").send(userInput);

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      message: "User created successfully",
    });
    expect(addUser).toHaveBeenCalledOnce();
  });
});
