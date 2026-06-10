require("dotenv").config();
const express = require("express");
const cors = require("cors");

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.static(__dirname + "/public"));

app.use(require("./routes/auth"));
app.use(require("./routes/disciplinas"));
app.use(require("./routes/sync"));
app.use("/api", require("./routes/admin"));

app.listen(7000, () => {
    console.log("Servidor iniciado na porta 7000");
});
