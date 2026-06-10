const express = require("express");
const jwt = require("jsonwebtoken");
const { SECRET, ADMIN_ID, ADMIN_SENHA } = require("../config");
const { autenticarAdmin } = require("../middleware/auth");
const { nano } = require("../db");

const router = express.Router();

router.post("/admin/login", (req, res) => {
    const { id, senha } = req.body;

    if (id !== ADMIN_ID || senha !== ADMIN_SENHA) {
        return res.status(401).send("Credenciais invalidas");
    }

    const token = jwt.sign({ role: "admin" }, SECRET, { expiresIn: "8h" });

    res.json({ token });
});

router.get("/admin/disciplinas", autenticarAdmin, async (req, res) => {
    try {
        const db = nano.use("usuarios");
        const result = await db.list({ include_docs: true });
        const profs = result.rows.map((r) => r.doc);
        const discs = [...new Set(profs.flatMap((p) => p.disciplinas || []))];
        res.json(discs);
    } catch (err) {
        console.error(err);
        res.status(500).send("Erro ao buscar disciplinas");
    }
});

router.get("/admin/disciplinas/:disciplina", autenticarAdmin, async (req, res) => {
    const disciplina = req.params.disciplina;
    try {
        const db = nano.use(disciplina);
        const result = await db.list({ include_docs: true });
        const docs = result.rows.map((r) => r.doc);
        const aulas = docs.filter((d) => d.data);

        const freq = {};
        for (const aula of aulas) {
            for (const reg of aula.registros || []) {
                if (!freq[reg.nome]) freq[reg.nome] = { presencas: 0, faltas: 0 };
                if (reg.presente) freq[reg.nome].presencas++;
                else freq[reg.nome].faltas++;
            }
        }

        const alunos = Object.entries(freq).map(([nome, d]) => ({
            nome,
            presencas: d.presencas,
            faltas: d.faltas,
            total: d.presencas + d.faltas,
            frequencia:
                d.presencas + d.faltas > 0
                    ? Math.round((d.presencas / (d.presencas + d.faltas)) * 100)
                    : 0,
        }));

        res.json({ totalAulas: aulas.length, alunos });
    } catch {
        res.json({ totalAulas: 0, alunos: [] });
    }
});

module.exports = router;
