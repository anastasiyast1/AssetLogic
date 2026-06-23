const express = require("express");
const router = express.Router();
const partsController = require("../controllers/parts.controller");
const sessionLogic = require("../middleware/sessionLogic");

router.get("/get", sessionLogic.authOnly, partsController.getAllParts);
router.post("/create", sessionLogic.adminOnly, partsController.createPart);
router.get("/search", sessionLogic.authOnly, partsController.search);
router.delete("/:id", sessionLogic.adminOnly, partsController.deletePart);
router.put("/:id", sessionLogic.adminOnly, partsController.editPart);

module.exports = router;