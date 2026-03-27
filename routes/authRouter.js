const { Router } = require("express");
const authRouter = Router();
const authController = require('../controllers/authController');

authRouter.get("/sign-up", authController.signUpGet);
authRouter.get("/log-in", authController.logInGet);
authRouter.get("/log-out", authController.logOutGet);
authRouter.post("/sign-up", authController.validateUserSignUp, authController.signUpPost);
authRouter.post('/log-in', authController.validateUserLogin, authController.logInPost);

module.exports = authRouter;