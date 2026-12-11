const express = require("express");
const { sendContactEmail } = require("../controller/emailController");

const router = express.Router();

router.post("/", sendContactEmail);

module.exports = router;
