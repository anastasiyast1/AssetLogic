require("dotenv").config();
const sql = require("mssql");

async function getCandidatesWithDeliveryTime(partId, receiverUserId) {

    console.log("getting candidates started...");
    // Отримати координати замовника
    const receiverResult = await sql.query`
        SELECT Latitude, Longitude
        FROM Users
        WHERE Id = ${receiverUserId}
    `;
    console.log("got reciever coords!");
    if (receiverResult.recordset.length === 0) {
        throw new Error("Користувача не знайдено");
    }

    const receiver =
        receiverResult.recordset[0];

    if (
        receiver.Latitude == null ||
        receiver.Longitude == null
    ) {
        throw new Error(
            "У профілі замовника відсутні координати"
        );
    }
    console.log("trying to get ownerships...")
    // Отримати всіх можливих відправників
    const ownerships = await sql.query`
        SELECT
            po.Id,
            po.User_Id,
            po.Quantity,
            u.Latitude,
            u.Longitude
        FROM Part_Ownership po
        INNER JOIN Users u
            ON u.Id = po.User_Id
        WHERE
            po.Part_Id = ${partId}
            AND po.Quantity > 0
            AND po.User_Id <> ${receiverUserId}
            AND u.Latitude IS NOT NULL
            AND u.Longitude IS NOT NULL
    `;
    console.log("recieved query result!");
    if (ownerships.recordset.length === 0) {
        console.log("query is empty!");
        return [];
    }
    console.log("query result contains values! building location list...");
    // Перший елемент - замовник
    const locations = [
        [
            receiver.Longitude,
            receiver.Latitude
        ]
    ];

    ownerships.recordset.forEach(o => {

        locations.push([
            o.Longitude,
            o.Latitude
        ]);

    });
    console.log("location list formed!:" + locations);
    const sources = ownerships.recordset.map(
        (_, index) => index + 1
    );
    console.log("trying to fetch from MatrixAPI...");
    const response = await fetch(
        "https://api.openrouteservice.org/v2/matrix/driving-car",
        {
            method: "POST",
            headers: {
                Authorization: process.env.ORS_API_KEY,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                locations,
                metrics: ["duration"],
                sources,
                destinations: [0]
            })
        }
    );
    console.log("response recieved! validating result...");
    if (!response.ok) {

        const errorText =
            await response.text();

        throw new Error(
            `ORS error: ${errorText}`
        );

    }
    console.log("result is OK! mapping results for returning...");
    const matrix = await response.json();

    const result = ownerships.recordset.map(
            (ownership, index) => ({
                ownershipId:
                    ownership.Id,

                senderUserId:
                    ownership.User_Id,

                quantity:
                    ownership.Quantity,

                deliveryTime:
                    matrix.durations[index][0]
            })
        );

    result.sort((a, b) =>
            a.deliveryTime -
            b.deliveryTime
    );
    console.log("result formed! providing to sender.");
    return result;
}

async function transferPart({ownershipId, toUserId, quantity, description}) {
    const transaction =
        new sql.Transaction();

    await transaction.begin();
    try {
        const request = new sql.Request(transaction);

        // 1. Отримати ownership відправника
        const sourceResult = await request
                .input("ownershipId", sql.Int, ownershipId)
                .query(`
                    SELECT *
                    FROM Part_Ownership
                    WHERE Id = @ownershipId
                `);

        const source = sourceResult.recordset[0];

        if (!source) {
            throw new Error("Ownership not found");
        }

        if (source.Quantity < quantity) {
            throw new Error("Not enough quantity");
        }

        // 2. Отримати Part
        const partResult =
            await request
                .input("partId", sql.Int, source.Part_Id)
                .query(`
                    SELECT *
                    FROM Parts
                    WHERE Id = @partId
                `);

        const part =
            partResult.recordset[0];

        // 3. Пошук у отримувача
        let targetResult;

        if (part.Must_have_SN === 1) {

            targetResult =
                await request
                    .input("toUserId", sql.Int, toUserId)
                    .input("partId1", sql.Int, source.Part_Id)
                    .input("sn", sql.NVarChar, source.Serial_Number)
                    .query(`
                        SELECT *
                        FROM Part_Ownership
                        WHERE User_Id = @toUserId
                        AND Part_Id = @partId1
                        AND Serial_Number = @sn
                    `);

        } else {

            targetResult =
                await request
                    .input("toUserId", sql.Int, toUserId)
                    .input("partId1", sql.Int, source.Part_Id)
                    .query(`
                        SELECT *
                        FROM Part_Ownership
                        WHERE User_Id = @toUserId
                        AND Part_Id = @partId1
                        AND (Serial_Number = ''
                            OR Serial_Number IS NULL)
                    `);

        }

        const target =
            targetResult.
            recordset[0];

        // 4. Оновлення або створення ownership у отримувача
        if (target) {

            await request
                .input("targetId", sql.Int, target.Id)
                .input("qty", sql.Int, quantity)
                .query(`
                    UPDATE Part_Ownership
                    SET Quantity = Quantity + @qty
                    WHERE Id = @targetId
                `);

        } else {

            await request
                .input("toUserId1", sql.Int, toUserId)
                .input("partId2", sql.Int, source.Part_Id)
                .input("qty", sql.Int, quantity)
                .input("sn", sql.NVarChar, source.Serial_Number)
                .query(`
                    INSERT INTO Part_Ownership
                    (User_Id, Part_Id, Quantity, Serial_Number)
                    VALUES
                    (@toUserId1, @partId2, @qty, @sn)
                `);

        }

        // 5. Зменшити у відправника
        await request
            .input("srcId", sql.Int, ownershipId)
            .input("qty1", sql.Int, quantity)
            .query(`
                UPDATE Part_Ownership
                SET Quantity = Quantity - @qty1
                WHERE Id = @srcId
            `);

        // 6. Transaction log
        await request
            .input("desc", sql.NVarChar, description)
            .input("qty2", sql.Int, quantity)
            .input("toUserId2", sql.Int, toUserId)
            .query(`
                INSERT INTO Transactions
                (Ownership_Id, To_User_Id, Type, Created_At, Description, Quantity)
                VALUES
                (@ownershipId, @toUserId2, 'Відправка', GETDATE(), @desc, @qty2)
            `);

        await transaction.commit();

        return { success: true };

    } catch (err) {

        await transaction.rollback();
        throw err;

    }
}

async function writeOffPart({ownershipId, quantity, description}) {
    const transaction = new sql.Transaction();

    await transaction.begin();
    try {
        const request = new sql.Request(transaction);

        const result = await request
                .input("id", sql.Int, ownershipId)
                .query(`
                    SELECT *
                    FROM Part_Ownership
                    WHERE Id = @id
                `);

        const ownership = result.recordset[0];

        if (!ownership) {
            throw new Error("Not found");
        }
        if (ownership.Quantity < quantity) {
            throw new Error("Not enough stock");
        }
        if (ownership.Quantity === quantity) {
            await request
                .input("id2", sql.Int, ownershipId)
                .query(`
                    UPDATE Part_Ownership
                    SET Quantity = 0
                    WHERE Id = @id2
                `);
        } else {
            await request
                .input("id3", sql.Int, ownershipId)
                .input("qty", sql.Int, quantity)
                .query(`
                    UPDATE Part_Ownership
                    SET Quantity = Quantity - @qty
                    WHERE Id = @id3
                `);
        }

        await request
            .input("desc", sql.NVarChar, description)
            .input("qty2", sql.Int, quantity)
            .query(`
                INSERT INTO Transactions
                (Ownership_Id, To_User_Id, Type, Created_At, Description, Quantity)
                VALUES
                (@id, NULL, 'Списання', GETDATE(), @desc, @qty2)
            `);

        await transaction.commit();

        return { success: true };

    } catch (err) {

        await transaction.rollback();
        throw err;

    }
}

module.exports = {
    getCandidatesWithDeliveryTime,
    transferPart,
    writeOffPart
};