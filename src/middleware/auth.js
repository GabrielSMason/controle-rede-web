const jwt = require("jsonwebtoken");
const { SECRET } = require("../config");

function verificaToken(req, res) {
    const auth = req.headers.authorization;

    if (!auth) {
        res.status(401).send("Sem token");
        return null;
    }

    try {
        return jwt.verify(auth.split(" ")[1], SECRET);
    } catch {
        res.status(401).send("Token invalido");
        return null;
    }
}

function autenticar(req, res, next) {
    const decoded = verificaToken(req, res);
    if (!decoded) return;
    req.usuario = decoded.id;
    next();
}

function autenticarAdmin(req, res, next) {
    const decoded = verificaToken(req, res);
    if (!decoded) return;
    if (decoded.role !== "admin") {
        return res.status(403).send("Acesso negado");
    }
    next();
}

module.exports = { autenticar, autenticarAdmin };
