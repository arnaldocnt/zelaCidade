const sqlite3 = require('sqlite3')
const { open } = require('sqlite')

const createDatabase = async () => {

    const db = await open({
        filename: './database.db',
        driver: sqlite3.Database
    })

    await db.exec(`
        CREATE TABLE IF NOT EXISTS incidentes(
            id INTEGER PRIMARY KEY,
            tipo_problema TEXT,
            localizacao TEXT,
            descricao TEXT,
            prioridade TEXT,
            nome_solicitante TEXT,
            contato_solicitante TEXT,
            data_registro TEXT,
            hora_registro TEXT,
            situacao TEXT DEFAULT 'Pendente',
            imagem_problema TEXT   

        ) 
        `)

    console.log('Banco de dados configurado: A tabela de registros urbano está pronta!')

    // Verificação de duplicidade
    const verify = await db.get(`SELECT COUNT(*) AS total FROM incidentes`)

    // Condicional de verificação
    if ( verify.total === 0 ) {
        console.log('Inserindo dados')
        await db.exec(`
            INSERT INTO incidentes 
            (tipo_problema, localizacao, descricao, prioridade, nome_solicitante, contato_solicitante, data_registro, hora_registro, imagem_problema)
            
            VALUES
            
            ('Problema de trânsito', 'Rua Carminha, 123', 'Acidente de trânsito', 'Baixa', 'Pedro de Souza', '40028922', '16/03/2026', '10h00', 'https://jscampos.com.br/acoes-decorrentes-de-acidentes-de-transito-e-suasconsequencias/'),

            ('Iluminação pública', 'Avenida Principal, 578', 'Lampada queimada', 'Média', 'João Paulo', '99789977', '18/03/2026', '19h57', 'https://acervo.avozdaserra.com.br/noticias/falta-de-manutencao-de-iluminacao-publica-ja-dura-5-meses')
            `)

            console.log(`Dados inseridos na tabela incidentes`)

    } else {
        console.log(`Dados inserido anteriormente`)
    }

    // SELECT(Read) -- Consultas
    console.log('----------- TOTAL DE INCIDENTES -----------')
    const incidents = await db.all(`SELECT * FROM incidentes`)
    console.log(incidents)
    
    //Exemplo de SELECT especifico: O que alguem reportou
    console.log('----------- FILTRO DE CHAMADOS -----------')
    const reportFilter = await db.all(`SELECT * FROM incidentes WHERE nome_solicitante = 'João Paulo'`)
    console.log(reportFilter)

    //UPDATE em Massa: Mudar a situação de tudo que for Acidente de transito de uma só vez
    await db.run(`
        UPDATE incidentes
        SET situacao = 'Em análise'
        WHERE descricao = 'Acidente de trânsito'
        `)
    
    //Atualizar o id 4 de 'Pendente para resolvido'
    await db.run(`
        UPDATE incidentes
        SET situacao = 'Resolvido'
        WHERE id = 4
        `)    

    //DELETE condicional - Remover tudo o que tem o status 'Resovildo'
    await db.run(`
        DELETE FROM incidentes
        WHERE situacao = 'Resolvido'        
        `)
    console.log('Registros de status Resolvido foram removidos')

    //SELECT FINAL
    console.log('-----RESULTADO FINAL-----')
    const resultadoFinal = await db.all(`SELECT * FROM incidentes`)
    console.log(resultadoFinal)

    return db;  
}

module.exports = { createDatabase }