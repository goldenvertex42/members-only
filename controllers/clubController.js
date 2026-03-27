const db = require("../db/queries");

async function joinClubGet(req, res) {
  if (req.user && req.user.isMember) {
    return res.redirect("/");
  }
  res.render("join-club", { title: "Join the Club" });
}

async function joinClubPost(req, res, next) {
  const { passcode } = req.body;
  const SECRET_CODE = process.env.CLUB_CODE;

  try {
    if (passcode === SECRET_CODE) {
      // Update database
      await db.updateUserMembership(req.user.id);
      
      // IMPORTANT: Update the session object so the header changes immediately
      req.user.is_member = true;
      console.log(req.user.is_member);
      res.redirect("/");
    } else {
      // If code is wrong, re-render with an error message
      res.render("join-club", { 
        title: "Join the Club", 
        error: "Incorrect passcode. Hint: It's a common nature feature." 
      });
    }
  } catch (err) {
    next(err);
  }
}

async function joinAdminGet(req, res) {
  if (req.user && req.user.is_admin) return res.redirect("/");
  res.render("join-admin", { title: "Become Admin" });
}

async function joinAdminPost(req, res, next) { 
  const { passcode } = req.body;
  const ADMIN_SECRET = process.env.ADMIN_CODE; // Store this in .env!

  try {
    if (passcode === ADMIN_SECRET) {
      await db.updateUserAdminStatus(req.user.id);
      
      // Update session immediately
      req.user.is_admin = true;
      req.user.is_member = true;

      res.redirect("/");
    } else {
      res.render("join-admin", { 
        title: "Become Admin", 
        error: "Invalid Admin Passcode." 
      });
    }
  } catch (err) {
    next(err);
  }
}

module.exports = {
  joinClubGet,
  joinClubPost,
  joinAdminGet,
  joinAdminPost
}