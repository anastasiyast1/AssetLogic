const sql = require("mssql");


async function getWarehouses(req, res) {
    try {
        const user = req.session.user;

        let result =
                await sql.query`
                    SELECT
                        w.Id,

                        u.Name AS UserName,

                        w.Name,

                        u.Adress AS Adress

                    FROM Warehouses w

                    INNER JOIN Users u
                        ON u.Id = w.User_Id
                `;
        res.json(result.recordset);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false
        });
    }
}

async function createWarehouse(req, res) {
    try {
            const {
                userId,
                name,
            } = req.body;

            const adressData = await sql.query`
                SELECT Adress 
                FROM Users
                WHERE Id = ${userId}
            `;
            const adress = adressData.recordset[0].Adress;
            if (!adress) {
                res.status(401).json({
                    success: false,
                    message: "У користувача не задана адреса"
                })
            }
            await sql.query`
                INSERT INTO Warehouses
                (
                    User_Id,
                    Name,
                    Adress
                )
                VALUES
                (
                    ${userId},
                    ${name},
                    ${adress}
                )
            `;
            res.json({
                success: true,
                message: "Склад створено"
            });
        } catch (error) {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Помилка сервера"
            });
        }
}

async function updateWarehouse(req, res) {
    try {
        const id = req.params.id;

        const { userId, name } = req.body;

        const adressData = await sql.query`
                SELECT Adress 
                FROM Users
                WHERE Id = ${userId}
            `;
        if (adressData.recordset.length === 0) {
            res.status(401).json({
                success: false,
                message: "У користувача не задана адреса"
            })
        }
        const adress = adressData.recordset[0].Adress;
        
        await sql.query`
            UPDATE Warehouses
            SET
                User_Id = ${userId},

                Name = ${name},

                Adress = ${adress}

            WHERE Id = ${id}
        `;
        res.json({
            success: true
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false
        });
    }
}

async function deleteWarehouse(req, res) {
    try {
        const id = req.params.id;

        await sql.query`
            DELETE FROM Warehouses
            WHERE Id = ${id}
        `;
        res.json({
            success: true
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false
        });
    }
}

async function searchWarehouse(req, res) {
    const userId = req.session.user.id;

    const query = req.query.q || "";

    const result = await sql.query`
        SELECT
            w.Id,

            u.Name AS UserName,

            w.Name,

            u.Adress AS Adress

        FROM Warehouses w

        INNER JOIN Users u
            ON u.Id = w.User_Id

        WHERE
            u.Name LIKE ${'%' + query + '%'}
        OR
            w.Name LIKE ${'%' + query + '%'}
        OR
            u.Adress LIKE ${'%' + query + '%'}
    `;
    res.json(result.recordset);
}

module.exports = {
    getWarehouses,
    createWarehouse,
    searchWarehouse,
    updateWarehouse,
    deleteWarehouse
}