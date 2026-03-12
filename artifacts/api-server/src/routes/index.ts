import { Router, type IRouter } from "express";
import healthRouter from "./health";
import usersRouter from "./users";
import nutritionRouter from "./nutrition";
import workoutsRouter from "./workouts";
import trackingRouter from "./tracking";
import chatbotRouter from "./chatbot";
import dashboardRouter from "./dashboard";
import authRouter from "./auth";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/nutrition", nutritionRouter);
router.use("/workouts", workoutsRouter);
router.use(trackingRouter);
router.use("/chatbot", chatbotRouter);
router.use("/dashboard", dashboardRouter);

export default router;
