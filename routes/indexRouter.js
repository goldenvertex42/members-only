const { Router } = require("express");
const indexRouter = Router();
const messageController = require("../controllers/messageController");
const { isAdmin, isAuthenticated } = require("../middleware/authMiddleware");

indexRouter.get("/", messageController.displayAllMessages);
indexRouter.get("/new-message", isAuthenticated, messageController.createMessageGet);
indexRouter.post("/new-message", isAuthenticated, messageController.createMessagePost);
indexRouter.post("/delete-message", isAdmin, messageController.deleteMessagePost);

module.exports = indexRouter;