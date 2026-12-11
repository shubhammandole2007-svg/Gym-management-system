const express = require("express");
const router = express.Router();

const { getHomeData } = require("../controller/homeController");

// Public homepage API
router.get("/", getHomeData);
module.exports = router;
