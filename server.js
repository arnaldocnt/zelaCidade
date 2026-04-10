const express = require('express');
const { createDatabase } = require('./database');
const cors = require('cors')

const app = express();
app.use(express.json());

app.use(cors())

app.get('/', (req, res) => {
    res.send(`
        <body>
            <h1>Zela Cidade</h1>
            <h2>Gestão de problemas urbanos</h2>
            <p>Endpoint que leva aos incidentes cadastrados: /incidentes</p>
        </body>       
        `)
})

const PORT = process.env.PORT || 3000


app.listen(PORT, () => {
    console.log(`Servidor rodando na porta http://localhost:${PORT}`)
})

app.get('/incidentes', async (req, res) => {
    const db = await createDatabase()
    const listaIncidentes = await db.all(`SELECT * FROM incidentes`)
    res.json(listaIncidentes)
})

// ROTA ESPECIFICA: Busca apenas um incidente pelo numero do ID
app.get('/incidentes/:id', async (req, res) => {
    const { id } = req.params
    const db = await createDatabase()
    const incidenteEspecifico = await db.all(`SELECT * FROM incidentes WHERE id = ?`, [id])
    res.json(incidenteEspecifico)
})

app.post('/incidentes', async (req, res) => {
    const { tipo_problema, localizacao, descricao, prioridade, nome_solicitante, contato_solicitante, data_registro, hora_registro, imagem_problema } = req.body
    const db = await createDatabase()

    await db.run(`INSERT INTO incidentes ( tipo_problema, localizacao, descricao, prioridade, nome_solicitante, contato_solicitante, data_registro, hora_registro, imagem_problema )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?), [tipo_problema, localizacao, descricao, prioridade, nome_solicitante, contato_solicitante, data_registro, hora_registro, imagem_problema]`)

    res.send(`Incidente registrado: ${tipo_problema} registrado na data ${data_registro} por ${nome_solicitante}`)
})

// ROTA DE ATUALIZAÇÃO: Responsavel por editar um incidente já existente no banco
app.put('/incidentes/:id', async (req, res) => {

    // Pega o ID do incidente que vem pela URL
    const { id } = req.params
    const { prioridade, descricao, situacao } = req.body
    // Abre a conexão com o banco de dados
    const db = await createDatabase()

    await db.run(`
        UPDATE incidentes
        SET prioridade = ?, descricao = ?, situacao = ?
        WHERE id = ?        
        `, [prioridade, descricao, situacao, id])

    res.send(`O incidente de ID ${id} foi atualizado com sucesso!`)
})


