const db = require("../db/queries");
const { body, validationResult } = require("express-validator");

const validateMessage = [
  body("title").trim().notEmpty().withMessage("Title is required").escape(),
  body("message").trim().notEmpty().withMessage("Message cannot be empty").escape()
];

async function displayAllMessages(req, res, next) {
  try {
    const isMember = req.user ? req.user.is_member : false;
    const messages = await db.getAllMessages(isMember);
    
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

async function createMessageGet(req, res) {
  res.render("new-message", { title: "Create New Message" });
}

async function createMessagePost(req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render("new-message", { 
      title: "Create New Message", 
      errors: errors.array(),
      formData: req.body 
    });
  }

  try {
    const { title, message } = req.body;
    // req.user is automatically populated by Passport
    await db.createMessage(title, message, req.user.id);
    res.redirect("/");
  } catch (err) {
    next(err);
  }
}

async function deleteMessagePost(req, res, next) {
  try {
    const { messageId } = req.body;
    console.log(messageId);
    await db.deleteMessage(messageId);
    res.redirect("/");
  } catch (err) {
    next(err);
  }
}

module.exports = {
  validateMessage,
  displayAllMessages,
  createMessageGet,
  createMessagePost,
  deleteMessagePost
}