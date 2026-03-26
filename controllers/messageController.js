const messageDb = require("../db/messageQueries");

async function displayAllMessages(req, res, next) {
  try {
    const isMember = req.user ? req.user.isMember : false;
    const messages = await messageDb.getAllMessages(isMember);
    
    // We render the 'index' or 'history' view and pass the data
    res.render("index", { 
      title: "Welcome", 
      messages: messages 
    });
  } catch (err) {
    // If the database connection fails, pass it to your global error handler
    next(err);
  }
}

module.exports = {
  displayAllMessages
}