const db = require("../db/queries");
const bcrypt = require("bcryptjs");
const passport = require("passport");

const { body, validationResult } = require("express-validator");

const validateUserSignUp = [
  body("first").trim().notEmpty().withMessage("First name is required.")
    .isLength({ max: 255 }).withMessage("Name must be under 255 characters."),
  body("last").trim().notEmpty().withMessage("Last name is required.")
    .isLength({ max: 255 }).withMessage("Name must be under 255 characters."),
  body("email").notEmpty().withMessage("Email is required.").isEmail().withMessage("Invalid email format."),
  body('password')
    .isLength({ min: 8 }).withMessage('At least 8 characters')
    .matches(/[A-Z]/).withMessage('At least one uppercase letter')
    .matches(/[a-z]/).withMessage('At least one lowercase letter')
    .matches(/[0-9]/).withMessage('At least one number')
    .matches(/[\W_]/).withMessage('At least one special character'),

  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    })
];

const validateUserLogin = [
  body('email').trim().isEmail().withMessage('Enter a valid email address'),
  body('password').notEmpty().withMessage('Password cannot be blank')
];

async function signUpGet (req, res) {
  res.render("sign-up-form", { title: "Sign Up" });
}

async function signUpPost (req, res, next) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.render("sign-up-form", { title: "Sign Up", errors: errors.array(), formData: req.body })
  }
  try {
    const { first, last, email, password } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await db.insertUser(first, last, email, hashedPassword);
    req.logIn(newUser, (err) => {
      if (err) return next(err);
      return res.redirect("/");
    });
  } catch (err) { 
    console.error(err);
    next(err); 
  }
}

async function logInGet(req, res) {
  res.render("log-in-form", { title: "Log In", user: req.user });
}

async function logInPost(req, res, next) {
  console.log(req.user);
  const errors = validationResult(req);
  
  // If form fields are invalid, stop here and show errors
  if (!errors.isEmpty()) {
    return res.render("log-in-form", { 
      title: "Log In",
      errors: errors.array(),
      email: req.body.email // Send email back so they don't have to re-type it
    });
  }

  // 2. Passport Logic (Runs only if form is valid)
  passport.authenticate("local", (err, user, info) => {
    if (err) return next(err);
    if (!user) {
      return res.render("log-in-form", { 
        title: "Log In",
        error: info.message || "Invalid email or password" 
      });
    }
    req.logIn(user, (err) => {
      if (err) return next(err);
      return res.redirect("/");
    });
  })(req, res, next);
}

async function logOutGet(req, res, next) {
  req.logout((err) => {
    if (err) {
      return next(err);
    }
    res.redirect("/");
  });
}


module.exports = {
  validateUserSignUp,
  validateUserLogin,
  signUpGet,
  signUpPost,
  logInGet,
  logInPost,
  logOutGet
}