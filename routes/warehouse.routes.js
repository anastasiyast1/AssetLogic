const express = require("express");
const router = express.Router();
const warehouseController = require("../controllers/warehouse.controller");
const sessionLogic = require("../middleware/sessionLogic");

router.get("/", sessionLogic.authOnly, warehouseController.getWarehouses);
router.post("/create", sessionLogic.adminOnly, warehouseController.createWarehouse);
router.get("/search", sessionLogic.authOnly, warehouseController.searchWarehouse);
router.put("/:id", sessionLogic.adminOnly, warehouseController.updateWarehouse);
router.delete("/:id", sessionLogic.adminOnly, warehouseController.deleteWarehouse);

module.exports = router;