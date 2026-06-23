const express = require("express");
const router = express.Router();
const sessionLogic = require("../middleware/sessionLogic");
const authController = require("../controllers/auth.controller");
const profileController = require("../controllers/profile.controller");

router.post("/register", authController.register);
router.post("/login", authController.login);
router.get("/logout", authController.logout);
router.get("/me", authController.me);
router.get("/search", authController.search);

router.get("/getProfile", sessionLogic.authOnly, profileController.getProfile);
router.get("/allProfiles", sessionLogic.authOnly, profileController.getAllProfiles);
router.post("/profile", sessionLogic.authOnly, profileController.updateProfile);

module.exports = router;