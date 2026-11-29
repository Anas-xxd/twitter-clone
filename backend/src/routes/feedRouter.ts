import express from "express";
import { getFeed } from "../controllers/feedController";

const feedRouter = express.Router();

feedRouter.get("/", getFeed);

export default feedRouter;
