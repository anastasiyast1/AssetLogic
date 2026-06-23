function adminOnly(req, res, next) {

    if (!req.session.user) {
        return res.status(401).json({
            message: "Не авторизовано"
        });
    }

    if (req.session.user.type !== "Administrator") {
        return res.status(403).json({
            message: "Недостатньо прав"
        });
    }

    next();
}
function authOnly(req, res, next) {

    if (!req.session.user) {
        return res.status(401).json({
            message: "Не авторизовано"
        });
    }

    next();
}

module.exports = { adminOnly, authOnly };