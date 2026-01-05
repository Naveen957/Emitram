import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import router from "./route.js";
import authRouter from "./routes/authRoutes.js"
import uploadrouter from "./routes/uploadRoute.js";
import paymentsRouter from "./routes/paymentsRoutes.js";
import galleryRouter from "./routes/galleryRoutes.js";
import aboutbannerRouter from "./routes/aboutbannerRoutes.js";
import certificateRouter from "./routes/ceritificateRoutes.js";
import userRouter from "./routes/userRoutes.js"
import morgan from "morgan";
import adminService from "./routes/adminserviceRoute.js"
import userService from "./routes/userService.js";
import categoryRouter from "./routes/categoryRoutes.js";
import messageRouter from "./routes/messageRoutes.js"
import NotificationBannerrouter from './routes/notificationbannerRoutes.js'
import StaffRouter from './routes/staffRoutes.js'
import dotenv from "dotenv";
import roleRouter from "./routes/rolesRoutes.js";
import designationRoutes from "./routes/designationRoutes.js";
import notification from "./routes/notificationRoutes.js"
import auth from "./routes/auth.js"
import "./services/expireUsers.js"
import posterRouter from "./routes/posterRoutes.js";
import favoriteRoutes from './routes/favorites.js'
import trainingRoutes from "./routes/trainingRoutes.js";
import path from "path";
import AgreementRoutes from "./routes/agreementRoutes.js"
import scrollRoutes from "./routes/scrollRoutes.js"
import ToolsRouter from './routes/sidebarRoutes.js'
import posterCategoryRouter from './routes/posterCategoryRouter.js'
import ratechartRoutes from './routes/ratechartRoute.js'
dotenv.config();



const app = express();
const PORT = process.env.PORT || 4000;

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use("/uploads", express.static(path.join(process.cwd(), "uploads")));


app.use(morgan("dev"));
app.use("/api", router);
app.use("/api/auth", authRouter);
app.use("/api", adminService);
app.use("/api", userService);
app.use('/api', uploadrouter)
app.use('/api', paymentsRouter)
app.use('/api', galleryRouter)
app.use('/api', aboutbannerRouter)
app.use('/api', certificateRouter)
app.use("/api/user", userRouter);
app.use('/api/category', categoryRouter)
app.use("/api", roleRouter);
app.use('/api/notification', messageRouter)
app.use('/api', NotificationBannerrouter)
app.use('/api/staff', StaffRouter)
app.use("/api/designation", designationRoutes);
app.use("/api/notifications", notification);
app.use('/api', posterRouter)
app.use("/api/auth", auth);
app.use("/api/training", trainingRoutes);
app.use("/api/agreement", AgreementRoutes);
app.use("/api/scroll", scrollRoutes);
app.use('/api/favorites',favoriteRoutes)
app.use('/api',ToolsRouter)
app.use('/api',posterCategoryRouter)
app.use('/api/ratechart',ratechartRoutes);


const connectDb = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected");
  } catch (error) {
    console.error("MongoDB connection failed:", error.message);
  }
};

app.listen(PORT, async () => {
  await connectDb();
  console.log(`Server is running at http://localhost:${PORT}`);
});
