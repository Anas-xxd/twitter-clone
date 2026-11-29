import express from "express";
import { getUserById } from "../controllers/userController";

const userRouter = express.Router();

userRouter.get("/:id", getUserById);

export default userRouter;
