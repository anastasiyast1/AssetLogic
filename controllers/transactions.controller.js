const sql = require("mssql");
const service = require("../service/delivery");
const acoService = require("../service/aco");

async function createOrder(req, res) {

    const userId = req.session.user.id;
    const latitude = req.session.user.latitude;
    const longitude = req.session.user.longitude;
    console.log(userId);
    const {
        partId,
        quantity,
        description
    } = req.body;

    if (!latitude || !longitude) {
        return res.status(400).json({
            message: "Заповніть профіль (адресу)"
        });
    }
    let remaining = quantity;
    const candidates = await service.getCandidatesWithDeliveryTime(
        partId,
        userId
    );
    if (candidates === []) {
        return res.status(400).json({
            success: false,
            message: "Запчастина відсутня"
        });
    } else {
        const availableQuantity = candidates.reduce(
                (sum, c) => sum + c.quantity, 0
            );
        if (availableQuantity < quantity) {
            return res.status(400).json({
                success: false,
                message: "Недостатньо запчастин"
            });
        }
    }
    const result = acoService.optimize(candidates, quantity);
    console.log(result);
    
    const totalAvailable = result.solution.reduce(
        (sum, row) => sum + row.quantity, 0
    );

    if (totalAvailable < quantity) {
        return res.status(400).json({
            success: false,
            message:
                `Доступно лише ${totalAvailable}`
        });
    }

    for (const item of result.solution) {
        if (remaining <= 0) {
            break;
        }
        const amount = Math.min(
            remaining,
            item.quantity
        );
        await sql.query`
            INSERT INTO Transactions
            (
                Ownership_Id,
                To_User_Id,
                Type,
                Created_At,
                Description,
                Quantity
            )
            VALUES
            (
                ${item.ownershipId},
                ${userId},
                'Замовлення',
                GETDATE(),
                ${description},
                ${amount}
            )
        `;
        remaining -= amount;
    }

    if (remaining > 0) {
        return res.status(400).json({
            success: false,
            message: `Недостатньо залишків. Бракує ${remaining}`
        });
    }
    res.json({
        success: true
    });
}

async function getCandidates(req, res) {
    try {
        const partId = parseInt(req.params.partId);

        const receiverUserId = req.session.user.Id;

        const candidates =
            await service.getCandidatesWithDeliveryTime(
                partId,
                receiverUserId
            );

        res.json(candidates);
    }
    catch (error) {
        console.error(error);
        res.status(500).json({
            success: false,
            message: error.message
        });
    }

}

async function getHistory(req, res) {
    try {
        const result = await sql.query`
            SELECT
                t.Id,
                sender.Name AS SenderName,
                receiver.Name AS ReceiverName,
                p.Part_Number,
                po.Serial_Number,
                t.Quantity,
                t.Type,
                t.Created_At,
                t.Description

            FROM Transactions t

            INNER JOIN Part_Ownership po
                ON po.Id = t.Ownership_Id

            INNER JOIN Parts p
                ON p.Id = po.Part_Id

            INNER JOIN Users sender
                ON sender.Id = po.User_Id

            LEFT JOIN Users receiver
                ON receiver.Id = t.To_User_Id


            ORDER BY t.Created_At DESC
        `;
        res.json(result.recordset);
    }
    catch (error) {
        console.error(error);

        res.status(500).json({
            success: false
        });
    }
}

async function getMessageHistory(req, res) {

    try {
        const userId = req.session.user.id;

        const result = await sql.query`

            SELECT
                t.Id,
                sender.Name AS SenderName,
                receiver.Name AS ReceiverName,
                p.Part_Number,
                po.Serial_Number,
                t.Quantity,
                t.Type,
                t.Created_At,
                t.Description

            FROM Transactions t

            INNER JOIN Part_Ownership po
                ON po.Id = t.Ownership_Id

            INNER JOIN Parts p
                ON p.Id = po.Part_Id

            INNER JOIN Users sender
                ON sender.Id = po.User_Id

            LEFT JOIN Users receiver
                ON receiver.Id = t.To_User_Id

            WHERE (
                    t.Type = 'Замовлення'
                    OR
                    t.Type = 'Відправлення'
                ) AND (
                    po.User_Id = ${userId}
                    OR
                    t.To_User_Id = ${userId}
                )

            ORDER BY t.Created_At DESC
        `;
        res.json(result.recordset);
    }
    catch(error){
        console.error(error);
        res.status(500).json({
            success:false
        });
    }
}

async function getMyHistory(req, res) {

    try {
        const userId = req.session.user.id;

        const result = await sql.query`

            SELECT
                t.Id,
                sender.Name AS SenderName,
                receiver.Name AS ReceiverName,
                p.Part_Number,
                po.Serial_Number,
                t.Quantity,
                t.Type,
                t.Created_At,
                t.Description

            FROM Transactions t

            INNER JOIN Part_Ownership po
                ON po.Id = t.Ownership_Id

            INNER JOIN Parts p
                ON p.Id = po.Part_Id

            INNER JOIN Users sender
                ON sender.Id = po.User_Id

            LEFT JOIN Users receiver
                ON receiver.Id = t.To_User_Id

            WHERE
                po.User_Id = ${userId}
                OR
                t.To_User_Id = ${userId}

            ORDER BY t.Created_At DESC
        `;
        res.json(result.recordset);
    }
    catch(error){
        console.error(error);
        res.status(500).json({
            success:false
        });
    }
}

async function transfer(req, res) {

    try {

        const {
            ownershipId,
            toUserId,
            quantity,
            description
        } = req.body;

        const result =
            await service.transferPart({
                ownershipId,
                toUserId,
                quantity,
                description
            });

        res.json(result);

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });
    }
}

async function writeOff(req, res) {

    try {

        const {
            ownershipId,
            quantity,
            description
        } = req.body;

        if(description === "" || description === " ") {
            throw new error("Заповніть поле опису");
        }

        const result =
            await service.writeOffPart({
                ownershipId,
                quantity,
                description
            });

        res.json(result);

    } catch (err) {

        res.status(500).json({
            success: false,
            message: err.message
        });

    }

}

module.exports = { 
    createOrder,
    getCandidates,
    getHistory,
    getMyHistory,
    getMessageHistory,
    transfer,
    writeOff
};