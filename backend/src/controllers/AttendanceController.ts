import { Request, Response } from "express";
import * as Attendance from "../services/AttendanceService";
import { overview as dashboardOverview } from "../services/AttendanceService/overview";

export const overview = async (req: Request, res: Response): Promise<Response> =>
  res.json(await dashboardOverview(req.user.id, req.user.companyId));

const viewer = (req: Request) => Attendance.viewerOf(req.user.id, req.user.companyId);

export const awaiting = async (req: Request, res: Response): Promise<Response> =>
  res.json(await Attendance.listAwaiting(await viewer(req)));

export const suggestion = async (req: Request, res: Response): Promise<Response> =>
  res.json(await Attendance.suggestReply(await viewer(req), Number(req.params.ticketId) || 0));

export const timeline = async (req: Request, res: Response): Promise<Response> =>
  res.json(await Attendance.contactTimeline(await viewer(req), Number(req.params.contactId) || 0));
