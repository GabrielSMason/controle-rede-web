const nano = require("nano")(process.env.COUCHDB_URL);

/*
Antes, o campo de dados era assim:
        dados: [
            { aluno: "Ana maria", aulas: [] },
            { aluno: "pedro", aulas: [] },
            { aluno: "cintia", aulas: [] },
Veja que tinha um campo de "aulas: []", possivelmente, pode ser que era para registrar as aulas que o aluno foi?
Mas isso não foi implementado, então retirei
*/
const semestre = [
    {
        disciplina: "dec0007",
        dados: [
            { aluno: "Ana maria" },
            { aluno: "Pedro" },
            { aluno: "Cintia" },
        ],
    },
    {
        disciplina: "dec0020",
        dados: [
            { aluno: "Ana Maria" },
            { aluno: "Pedro" },
            { aluno: "Cintia" },
        ],
    },
];

async function criaBD(nomeBanco) {
    try {
        const listaBancos = await nano.db.list();
        if (listaBancos.includes(nomeBanco)) {
            console.log(`O banco "${nomeBanco}" ja existe.`);
        } else {
            console.log(`O banco "${nomeBanco}" nao existe. Criando...`);
            await nano.db.create(nomeBanco);
            console.log("Banco criado com sucesso.");
        }
    } catch (error) {
        console.error("Erro ao verificar banco:", error.message);
    }
}

async function criaTodosBancosDados() {
    await criaBD("usuarios");

    const dbUsuarios = nano.use("usuarios");

    try {
        await dbUsuarios.createIndex({ index: { fields: ["email"] } });
    } catch {}

    try {
        await dbUsuarios.createIndex({ index: { fields: ["id"] } });
    } catch {}

    let todosProfs = [];

    try {
        const result = await dbUsuarios.list({ include_docs: true });
        todosProfs = result.rows.map((r) => r.doc);
    } catch {}

    for (const prof of todosProfs) {
        for (const disc of prof.disciplinas || []) {
            await criaBD(disc);
        }
    }
}

async function buscaUsuario(email) {
    const db = nano.use("usuarios");
    try {
        const result = await db.find({ selector: { email } });
        return result.docs[0] || null;
    } catch {
        return null;
    }
}

async function buscaUsuarioPorId(id) {
    const db = nano.use("usuarios");
    try {
        const result = await db.find({ selector: { id } });
        return result.docs[0] || null;
    } catch {
        return null;
    }
}

function dadosDisciplina(nome) {
    const entrada = semestre.find((s) => s.disciplina === nome);
    return entrada ? entrada.dados : [];
}

module.exports = { nano, criaBD, criaTodosBancosDados, buscaUsuario, buscaUsuarioPorId, dadosDisciplina };
