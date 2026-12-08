import express from "express";
import {
  addInterest,
  getInterests,
  getInterestsById,
} from "../controllers/interestController";

const interestRouter = express.Router();

interestRouter.get("/", getInterests);

interestRouter.get("/:id", getInterestsById);

interestRouter.post("/", addInterest);

export default interestRouter;
