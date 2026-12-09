import { registerUser } from "../services/auth.service.js";
import { loginUser } from "../services/auth.service.js";
import { getCurrentUser } from "../services/auth.service.js";
export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const user = await registerUser({ name, email, password });
    res.status(201).json({ status: "success", data: { user } });
  } catch (err) {
    next(err);
  }
}
export async function login(req, res, next) {
  try {
    const result = await loginUser(req.body ?? {});

    res.status(200).json({
      message: "Login successful",
      ...result,
    });
  } catch (err) {
    next(err);
  }
}
export async function me(req, res, next) {
  try {
    const user = await getCurrentUser(req.user.id);
    res.status(200).json({ status: "success", data: { user } });
  } catch (err) {
    next(err);
  }
}
