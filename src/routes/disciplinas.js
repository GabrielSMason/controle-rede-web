const express = require("express");
const { autenticar } = require("../middleware/auth");
const { nano, buscaUsuarioPorId, dadosDisciplina, criaTodosBancosDados } = require("../db");

const router = express.Router();

router.get("/init", async (req, res) => {
    await criaTodosBancosDados();
    res.end();
});

router.get("/disciplinas", autenticar, async (req, res) => {
    const prof = await buscaUsuarioPorId(req.usuario);

    if (!prof) {
        return res.status(404).send("Usuario nao encontrado");
    }

    res.json(prof.disciplinas || []);
});

router.get("/disciplinas/:disciplina", autenticar, async (req, res) => {
    const disciplina = req.params.disciplina;

    try {
        const db = nano.use(disciplina);
        const result = await db.list({ include_docs: true });
        const alunos = result.rows
            .map((r) => r.doc)
            .filter((d) => d.tipo === "aluno")
            .map((d) => ({ aluno: d.aluno }));

        if (alunos.length > 0) {
            return res.json(alunos);
        }
    } catch {}

    res.json(dadosDisciplina(disciplina));
});

module.exports = router;
