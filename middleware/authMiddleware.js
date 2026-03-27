async function isAuthenticated(req, res, next) {
  if (req.isAuthenticated()) {
    return next();
  }
  // If not logged in, redirect to login page
  res.redirect("/log-in");
}
async function isAdmin(req, res, next) {
  if (req.isAuthenticated() && req.user.is_admin) {
    return next();
  }
  // If not an admin, send a 403 Forbidden or redirect home
  res.status(403).send("You do not have permission to perform this action.");
}

module.exports = {
  isAuthenticated,
  isAdmin
}