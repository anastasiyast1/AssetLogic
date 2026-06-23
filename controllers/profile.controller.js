const sql = require("mssql");

async function getProfile(req, res) {
    const userId = req.session.user.id;

    const result = await sql.query`
        SELECT Name, Phone, Email, Adress
        FROM Users
        WHERE Id = ${userId}
    `;

    res.json(result.recordset[0]);
};

async function updateProfile(req, res) {
    try {

        const userId = req.session.user.id;

        const {
            name,
            phone,
            email,
            address
        } = req.body;
        
        const geo = await geocodeAddress(address);

        if (!geo) {
            return res.status(400).json({
                success: false,
                message: "Не вдалося знайти координати адреси"
            });
        }

        await sql.query`
            UPDATE Users
            SET
                Name = ${name},
                Phone = ${phone},
                Email = ${email},
                Adress = ${address},
                Latitude = ${geo.lat},
                Longitude = ${geo.lon}
            WHERE Id = ${userId}
        `;
        res.json({
            success: true
        });

    } catch (err) {
        console.error(err);
        res.status(500).json({
            success: false,
            message: "Помилка збереження профілю"
        });
    }
}

async function getAllProfiles(req, res) {
    const result = await sql.query`
        SELECT Id, Name, Phone, Email, Adress
        FROM Users
    `;
    res.json(result.recordset);
};

async function getCoordList(req, res) {
    const result = await sql.query`
        SELECT Id, Longitude, Latitude
        FROM Users
    `;
    res.json(result.recordset);
}

async function geocodeAddress(address) {

    const url =
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(address)}`;

    const response = await fetch(url, {
        headers: {
            "User-Agent": "AssetLogic/1.0"
        }
    });

    const data = await response.json();

    if (!data.length) {
        return null;
    }

    return {
        lat: parseFloat(data[0].lat),
        lon: parseFloat(data[0].lon)
    };
}

module.exports = { getProfile, updateProfile, getAllProfiles }