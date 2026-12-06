import express from "express";
import {
  getFollowingFeed,
  getForYouFeed,
  createNewPost,
} from "../controllers/feedController";

const feedRouter = express.Router();

feedRouter.get("/:userId", getForYouFeed);

feedRouter.get("/:userId/following", getFollowingFeed);

feedRouter.post("/", createNewPost);

export default feedRouter;
