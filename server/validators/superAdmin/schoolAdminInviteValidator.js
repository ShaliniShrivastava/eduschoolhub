
const { body, validationResult } = require("express-validator");

// Validate Super Admin sending an invite
const validateSendInvitation = [
  body("adminName")
    .trim()
    .notEmpty()
    .withMessage("Admin name is required.")
    .isLength({ max: 100 })
    .withMessage("Admin name cannot exceed 100 characters."),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required.")
    .isEmail()
    .withMessage("Enter a valid email address.")
    .normalizeEmail(),

  body("phone")
    .optional({ checkFalsy: true })
    .trim()
    .matches(/^[6-9]\d{9}$/)
    .withMessage("Enter a valid 10-digit Indian mobile number."),
];

// Validate invited Admin account creation
const validateAcceptInvitation = [
  body("username")
    .trim()
    .notEmpty()
    .withMessage("Username is required.")
    .isLength({ min: 3, max: 30 })
    .withMessage("Username must be between 3 and 30 characters.")
    .matches(/^[a-zA-Z0-9._]+$/)
    .withMessage(
      "Username can contain letters, numbers, dots and underscores."
    ),

  body("password")
    .notEmpty()
    .withMessage("Password is required.")
    .isLength({ min: 8 })
    .withMessage("Password must contain at least 8 characters."),
];

// Handle validation errors
const validateRequest = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: "Validation failed.",
      errors: errors.array().map((error) => ({
        field: error.path,
        message: error.msg,
      })),
    });
  }

  next();
};

module.exports = {
  validateSendInvitation,
  validateAcceptInvitation,
  validateRequest,
};
