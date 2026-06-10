const express = require("express");
const { autenticar } = require("../middleware/auth");
const { nano, buscaUsuarioPorId, criaBD } = require("../db");

const router = express.Router();

router.post("/sync/:disciplina", autenticar, async (req, res) => {
    const disciplina = req.params.disciplina;

    const prof = await buscaUsuarioPorId(req.usuario);

    if (!prof) {
        return res.status(404).send("Usuario nao encontrado");
    }

    if (!prof.disciplinas.includes(disciplina)) {
        return res.status(403).send("Professor sem acesso a esta disciplina");
    }

    try {
        await criaBD(disciplina);

        const db = nano.use(disciplina);
        const docs = req.body.docs;

        for (const doc of docs) {
            try {
                const existente = await db.get(doc._id);
                await db.insert({ ...doc, _rev: existente._rev });
            } catch (err) {
                if (err.statusCode === 404 || err.status === 404) {
                    const novoDoc = { ...doc };
                    delete novoDoc._rev;
                    await db.insert(novoDoc);
                } else {
                    throw err;
                }
            }
        }

        res.send("Sincronizacao realizada");
    } catch (err) {
        console.error(err);
        res.status(500).send("Erro");
    }
});

module.exports = router;
