const sql = require("mssql");
const bcrypt = require("bcrypt");
const SYSTEM_PASSWORD = "6758AE81B0CA967F"

// =======================
// REGISTER
// =======================

async function register (req, res)  {

    try {

        // Отримати дані з frontend
        const { login, password, sysPassword } = req.body;

        // Перевірка полів
        if (!login || !password || !sysPassword) {
            return res.status(400).json({
                success: false,
                message: "Заповніть усі поля"
            });
        }
        if (!login || !password || !sysPassword) {
            return res.status(400).json({
                success: false,
                message: "Заповніть усі поля"
            });
        }

        if (sysPassword !== SYSTEM_PASSWORD) {
            return res.json({
                success: false,
                message: "Невірний пароль до системи"
            });
        }
        

        // Перевірити чи існує користувач
        const existingUser = await sql.query`
            SELECT * FROM Users
            WHERE login = ${login}
        `;

        if (existingUser.recordset.length > 0) {

            return res.json({
                success: false,
                message: "Користувач вже існує"
            });

        }

        // Хешування пароля
        const hashedPassword = await bcrypt.hash(password, 10);

        // Додати користувача
        await sql.query`
            INSERT INTO Users (login, password, type)
            VALUES (${login}, ${hashedPassword}, 'User')
        `;

        // Успішна відповідь
        res.json({
            success: true,
            message: "Реєстрація успішна"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Помилка сервера"
        });

    }

};

// =======================
// LOGIN
// =======================

async function login(req, res) {

    try {

        const { login, password } = req.body;

        // Знайти користувача
        const result = await sql.query`
            SELECT * FROM Users
            WHERE login = ${login}
        `;

        // Якщо користувача немає
        if (result.recordset.length === 0) {

            return res.json({
                success: false,
                message: "Користувача не знайдено"
            });

        }

        const user = result.recordset[0];

        console.log(user);
        console.log(user.Password);

        // Перевірити пароль
        const passwordMatch = await bcrypt.compare(
            password,
            user.Password
        );

        if (!passwordMatch) {

            return res.json({
                success: false,
                message: "Невірний пароль"
            });

        }

        // Успішний вхід
        req.session.user = {
            id: user.Id,
            login: user.Login,
            type: user.Type,
            longitude: user.Longitude,
            latitude: user.Latitude
        };

        res.json({
            success: true,
            message: "Вхід успішний"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            success: false,
            message: "Помилка сервера"
        });

    }

};

async function logout(req, res) {
    req.session.destroy(err => {
        if (err) {
            return res.status(500).json({
                success: false,
                message: "Не вдалося вийти"
            });
        }

        res.json({
            success: true,
            message: "Вихід успішний"
        });
    });
};

async function me(req, res) {
    if (!req.session.user) {
        return res.status(401).json({
            authenticated: false
        });
    }

    res.json({
        authenticated: true,
        user: req.session.user
    });
};

async function search(req, res) {

    const q = req.query.q || "";

    const result = await sql.query`
        SELECT TOP 10 Id, Name
        FROM Users
        WHERE login LIKE ${'%' + q + '%'}
        OR name LIKE ${'%' + q + '%'}
        OR id LIKE ${'%' + q + '%'}
        OR phone LIKE ${'%' + q + '%'}
        OR email LIKE ${'%' + q + '%'}
        OR adress LIKE ${'%' + q + '%'}
    `;

    res.json(result.recordset);
};

module.exports = {
    register,
    login,
    logout,
    me,
    search
}