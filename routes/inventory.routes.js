const express = require("express");
const router = express.Router();
const inventoryController = require("../controllers/inventory.controller");
const sessionLogic = require("../middleware/sessionLogic");

router.post("/set", sessionLogic.adminOnly, inventoryController.set);
router.get("/", sessionLogic.authOnly, inventoryController.getOwnerships);
router.get("/search", sessionLogic.authOnly, inventoryController.searchOwnership);
router.put("/:id", sessionLogic.adminOnly, inventoryController.updateOwnership);
router.delete("/:id", sessionLogic.adminOnly, inventoryController.deleteOwnership);

module.exports = router;