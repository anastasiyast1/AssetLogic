const express = require("express");
const cors = require("cors");
const { connectDB } = require("./db");
const session = require("express-session");
const partsRoutes = require("./routes/parts.routes");
const authRoutes = require("./routes/auth.routes");
const inventoryRoutes = require("./routes/inventory.routes");
const transactionsRoutes = require("./routes/transactions.routes");
const warehouseRoutes = require("./routes/warehouse.routes");


const app = express();


// =======================
// НАЛАШТУВАННЯ
// =======================

app.use(cors());
app.use(session({
    secret: "super_secret_key_change_this", // обов'язково змінити
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24 // 1 день
    }
}));
app.use(express.json());
app.use(express.static("public"));
app.use("/parts", partsRoutes);
app.use("/auth", authRoutes);
app.use("/inventory", inventoryRoutes);
app.use("/transactions", transactionsRoutes);
app.use("/warehouse", warehouseRoutes);

connectDB();

const PORT = 3000;

app.listen(PORT, () => {

    console.log(`Сервер запущено:
http://localhost:${PORT}`);

});
