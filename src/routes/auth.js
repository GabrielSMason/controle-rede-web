const express = require("express");
const jwt = require("jsonwebtoken");
const { SECRET, ADMIN_ID, ADMIN_SENHA } = require("../config");
const { buscaUsuario, criaBD, nano } = require("../db");

const router = express.Router();

router.post("/login", async (req, res) => {
    const { email, senha } = req.body;

    const prof = await buscaUsuario(email);

    if (!prof || prof.senha !== senha) {
        return res.status(401).send("Login invalido");
    }

    const token = jwt.sign({ id: prof.id }, SECRET, { expiresIn: "8h" });

    res.json({ token, id: prof.id, disciplinas: prof.disciplinas });
});

router.post("/cadastro", async (req, res) => {
    const { id, email, senha, disciplinas } = req.body;

    if (!id || !email || !senha) {
        return res.status(400).send("Campos obrigatorios: id, email, senha");
    }

    const existente = await buscaUsuario(email);

    if (existente) {
        return res.status(409).send("Email ja cadastrado");
    }

    try {
        const db = nano.use("usuarios");

        await db.insert({ id, email, senha, disciplinas: disciplinas || [] });

        for (const disc of disciplinas || []) {
            await criaBD(disc);
        }

        res.send("Cadastro realizado");
    } catch (err) {
        console.error(err);
        res.status(500).send("Erro ao cadastrar");
    }
});

module.exports = router;
