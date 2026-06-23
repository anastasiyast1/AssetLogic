const sql = require("mssql");

async function getOwnerships(req, res) {
    try {
        const user = req.session.user;

        let result;

        if (user.type === "Administrator") {
            result =
                await sql.query(`
                    SELECT
                        po.Id,

                        u.Name AS UserName,

                        p.Part_Number,

                        p.Name AS PartName,

                        po.Quantity,

                        po.Serial_Number

                    FROM Part_Ownership po

                    INNER JOIN Users u
                        ON u.Id = po.User_Id

                    INNER JOIN Parts p
                        ON p.Id = po.Part_Id

                    ORDER BY po.Id DESC
                `);
        } else {
            result =
                await sql.query`
                    SELECT
                        po.Id,

                        u.Name AS UserName,

                        p.Part_Number,

                        p.Name AS PartName,

                        po.Quantity,

                        po.Serial_Number

                    FROM Part_Ownership po

                    INNER JOIN Users u
                        ON u.Id = po.User_Id

                    INNER JOIN Parts p
                        ON p.Id = po.Part_Id

                    WHERE po.User_Id =
                        ${user.id}

                    ORDER BY po.Id DESC
                `;
        }
        res.json(result.recordset);
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false
        });
    }
}

async function updateOwnership(req, res) {
    try {
        const id = req.params.id;

        let { quantity, serialNumber } = req.body;

        const hasSN = await sql.query`
            SELECT p.Must_have_SN
            FROM Part_Ownership po
            INNER JOIN Parts p
            ON p.Id = po.Part_Id
            WHERE po.Id = ${id}
        `
        console.log(id + " Has SN: " + hasSN.recordset[0].Must_have_SN);
        if (hasSN.recordset[0].Must_have_SN) {
            quantity = 1;
        } else {
            serialNumber = "";
        }
        await sql.query`
            UPDATE Part_Ownership

            SET
                Quantity =
                    ${quantity},

                Serial_Number =
                    ${serialNumber}

            WHERE Id =
                ${id}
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

async function deleteOwnership(req, res) {
    try {
        const id =
            req.params.id;

        await sql.query`
            UPDATE Part_Ownership
            SET Quantity = 0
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

async function searchOwnership(req, res) {
    const userId = req.session.user.id;

    const query = req.query.q || "";

    const result =
        await sql.query`
            SELECT

                po.Id,

                po.Quantity,

                po.Serial_Number,

                p.Part_Number,

                p.Name

            FROM Part_Ownership po

            INNER JOIN Parts p
                ON p.Id = po.Part_Id

            WHERE

                po.User_Id =
                    ${userId}

                AND

                po.Quantity > 0

                AND (

                    p.Part_Number LIKE ${'%' + query + '%'}
                    OR

                    p.Name LIKE ${'%' + query + '%'}
                    OR

                    po.Serial_Number LIKE ${'%' + query + '%'}
                )
        `;
    res.json(result.recordset);
}

async function set(req, res) {
    try {   // Отримання даних
        const {
            userId,
            partId,
            quantity,
            serialNumber
        } = req.body;

        // Перевірка серійного номера
        const responseSN = await sql.query`
                SELECT * FROM Parts 
                WHERE Id = ${partId}
            `;
        const part = responseSN.recordset[0];
        if (part.Must_Have_SN === 1 && serialNumber === "") {
            console.error(error);
            res.status(500).json({
                success: false,
                message: "Потрібен серійний номер"
            });
        } else if (part.Must_Have_SN === 0) {
            serialNumber = null;
        }

        // Перевірка наявності запису про володіння у БД
        const responseOwn = await sql.query`
                SELECT * FROM Part_Ownership 
                WHERE User_Id = ${userId} AND Part_Id = ${partId}
            `;
        if (responseOwn.recordset.length > 0) {
            const newQuantity = parseInt(responseOwn.recordset[0].Quantity) + parseInt(quantity)
            await sql.query`
                UPDATE Part_Ownership SET
                Quantity = ${newQuantity}
                WHERE Id = ${responseOwn.recordset[0].Id}
            `
            res.json({
                success: true,
                message: "Запчастини додано"
            });
        } else {
            await sql.query`
                INSERT INTO Part_Ownership
                (
                    User_Id,
                    Part_Id,
                    Quantity,
                    Serial_Number
                )
                VALUES
                (
                    ${userId},
                    ${partId},
                    ${quantity},
                    ${serialNumber}
                )
            `;
            res.json({
                success: true,
                message: "Запчастини створено"
            });
        }
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Помилка сервера"
        });

    }
}

module.exports = {
    set,
    getOwnerships,
    updateOwnership,
    deleteOwnership,
    searchOwnership
};