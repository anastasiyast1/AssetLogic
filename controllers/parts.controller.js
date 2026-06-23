const sql = require("mssql");

// GET all parts
async function getAllParts(req, res) {
    try {
        const result = await sql.query`
            SELECT *
            FROM Parts
            ORDER BY Name
        `;

        res.json(result.recordset);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server error" });
    }
}
async function createPart(req, res) {
    try {
        const {
            partNumber,
            name,
            mustHaveSN
        } = req.body;
        console.log(req.body);
        await sql.query`
            INSERT INTO Parts
            (
                Part_Number,
                Name,
                Must_Have_SN
            )
            VALUES
            (
                ${partNumber},
                ${name},
                ${mustHaveSN}
            )
        `;
        res.json({
            success: true,
            message: "Номенклатуру створено"
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: "Помилка сервера"
        });
    }
};

async function search(req, res) {

    const q = req.query.q || "";

    const result = await sql.query`
        SELECT TOP 10 Id, Part_Number, Name
        FROM Parts
        WHERE Name LIKE ${'%' + q + '%'}
           OR Part_Number LIKE ${'%' + q + '%'}
           OR Id LIKE ${'%' + q + '%'}
    `;

    res.json(result.recordset);
};

async function deletePart(req, res) {
    try {
            const id = req.params.id;
    
            await sql.query`
                DELETE FROM Parts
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

async function editPart(req, res) {
    try {
        const id = req.params.id;

        const { partNumber, name } = req.body;

        if (!partNumber || !name) {
            throw new error("Невірні вхідні дані");
        }

        await sql.query`
            UPDATE Parts
            SET
                Part_Number = ${partNumber},

                Name = ${name}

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

module.exports = {
    getAllParts,
    createPart,
    search,
    deletePart,
    editPart
};