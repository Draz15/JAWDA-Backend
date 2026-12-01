import express from "express";
import {registerAuth , loginAuth} from "../../http/controllers/auth/authController.js"
import { refreshTokenController } from "../../http/controllers/auth/refreshController.js";
import { logoutController } from "../../http/controllers/auth/logoutController.js";

const router = express.Router();

router.post("/register",registerAuth)
router.post("/auth/login",loginAuth)
router.get("/refresh",refreshTokenController)
router.get("/logout",logoutController)

export default router;