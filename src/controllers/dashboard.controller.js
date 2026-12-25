import * as dashboardService from "../services/dashboard.service.js";

export async function getDashboard(req, res, next) {
  try {
    const data = await dashboardService.getDashboard(req.user.id, req.validatedQuery);
    res.json({ status: "success", data });
  } catch (err) {
    next(err);
  }
}
