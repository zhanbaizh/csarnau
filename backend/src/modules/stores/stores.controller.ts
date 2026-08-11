import { RequestHandler } from "express";
import * as storesService from "./stores.service";

export const getPrograms: RequestHandler = async (req, res, next) => {
  try {
    const programs = await storesService.getActivePrograms(req.params.id);
    res.json(programs);
  } catch (err) {
    next(err);
  }
};
