import { Router } from "express";
import isAuth from "../middleware/isAuth";
import * as AttendanceController from "../controllers/AttendanceController";

const attendanceRoutes = Router();

attendanceRoutes.get("/attendance/overview", isAuth, AttendanceController.overview);
attendanceRoutes.get("/attendance/awaiting", isAuth, AttendanceController.awaiting);
attendanceRoutes.post("/attendance/tickets/:ticketId/suggestion", isAuth, AttendanceController.suggestion);
attendanceRoutes.get("/attendance/contacts/:contactId/timeline", isAuth, AttendanceController.timeline);

export default attendanceRoutes;
