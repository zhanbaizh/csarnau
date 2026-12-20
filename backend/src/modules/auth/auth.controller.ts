import { RequestHandler } from "express";
import { z } from "zod";
import * as authService from "./auth.service";

const signupSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const staffLoginSchema = z.object({
  storeId: z.string().uuid(),
  pin: z.string().min(4),
});

export const signup: RequestHandler = async (req, res, next) => {
  try {
    const body = signupSchema.parse(req.body);
    const result = await authService.signup(body.name, body.email, body.password);
    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
};

export const login: RequestHandler = async (req, res, next) => {
  try {
    const body = loginSchema.parse(req.body);
    const result = await authService.login(body.email, body.password);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

export const staffLogin: RequestHandler = async (req, res, next) => {
  try {
    const body = staffLoginSchema.parse(req.body);
    const result = await authService.staffLogin(body.storeId, body.pin);
    res.json(result);
  } catch (err) {
    next(err);
  }
};
