import express from "express";
import {
  getFollowingFeed,
  getForYouFeed,
  createNewPost,
} from "../controllers/feedController";

const feedRouter = express.Router();

feedRouter.get("/", getForYouFeed);

feedRouter.get("/following", getFollowingFeed);

feedRouter.post("/", createNewPost);

export default feedRouter;
