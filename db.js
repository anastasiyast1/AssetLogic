const sql = require("mssql");


// =======================
// ПІДКЛЮЧЕННЯ ДО MS SQL
// =======================

const dbConfig = {

    user: "sa",
    password: "11111",

    server: "localhost",

    database: "AssetLogic_DB",

    options: {
        trustServerCertificate: true
    }

};


// =======================
// ПІДКЛЮЧЕННЯ ДО БАЗИ
// =======================

async function connectDB() {

    try {

        await sql.connect(dbConfig);

        console.log("Підключено до MS SQL");

    } catch (err) {

        console.error("Помилка підключення:", err);

    }

}


module.exports = {
    sql,
    connectDB
};