const express = require("express");
const router = express.Router();
const transactionsController = require("../controllers/transactions.controller");
const sessionLogic = require("../middleware/sessionLogic");

router.post("/order", sessionLogic.authOnly, transactionsController.createOrder);
router.get("/candidates", sessionLogic.authOnly, transactionsController.getCandidates);
router.get("/history", sessionLogic.authOnly, transactionsController.getHistory);
router.get("/myHistory", sessionLogic.authOnly, transactionsController.getMyHistory);
router.get("/messageHistory", sessionLogic.authOnly, transactionsController.getMessageHistory);
router.post("/transfer", sessionLogic.authOnly, transactionsController.transfer);
router.post("/writeoff", sessionLogic.authOnly, transactionsController.writeOff);

module.exports = router;