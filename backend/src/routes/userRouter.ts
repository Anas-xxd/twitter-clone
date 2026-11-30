import express from "express";
import { getUserById, addUser } from "../controllers/userController";

const userRouter = express.Router();

userRouter.get("/:id", getUserById);

userRouter.post("/", addUser);

export default userRouter;
