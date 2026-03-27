const { Router } = require("express");
const clubRouter = Router();
const clubController = require("../controllers/clubController");
const { isAuthenticated } = require("../middleware/authMiddleware");

clubRouter.get("/join-club", isAuthenticated, clubController.joinClubGet);
clubRouter.post("/join-club", isAuthenticated, clubController.joinClubPost);
clubRouter.get("/join-admin", isAuthenticated, clubController.joinAdminGet);
clubRouter.post("/join-admin", isAuthenticated, clubController.joinAdminPost);

module.exports = clubRouter;
