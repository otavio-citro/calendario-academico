import { Router } from "express";
import { BD } from "../../db.js";
import { autenticarToken, exigirPerfil } from '../middlewares/autenticacao.js'


const router = Router();

//Criando o endpoint para listar todos as turmas
router.get('/turmasUsuarios', autenticarToken, async (req, res) => {
    try {
        //cria uma variavel para enviar o comando sql
        const query = `
    SELECT
        tu.id_turma_usuario,
        tu.id_usuario,
        tu.id_turma,
        t.nome AS nome_turma,
        t.descricao AS descricao,
        t.codigo_turma AS codigo_turma,
        u.nome AS nome_usuario
    FROM turmas_usuarios tu
    INNER JOIN turmas t ON tu.id_turma = t.id_turma
    INNER JOIN usuarios u ON tu.id_usuario = u.id_usuario
    ORDER BY t.nome, u.nome
`

        //cria uma variavel para receber o retorno do sql
        const turmas_usuarios = await BD.query(query);

        //retorno para a pagina, o json com os dados 
        //buscados do sql
        return res.status(200).json(turmas_usuarios.rows);//200 ok
    } catch (error) {
        console.error('Erro ao listar usuarios da turma', error.message);
        return res.status(500).json({ error: 'Erro ao listar usuarios da turma'+ error.message })
    }
})

//Endpoint seguro contra sql Injection
router.post('/turmasUsuarios', autenticarToken, exigirPerfil('instrutor'), async (req, res) => {
    const { id_usuario, id_turma } = req.body;

    if (!id_usuario || !id_turma ) {
        return res.status(400).json({
            error: 'Todos os campos obrigatórios devem ser preenchidos'
        });
    }

    try {
        const comando = `INSERT INTO turmas_usuarios(id_usuario, id_turma) VALUES($1, $2)`
        const valores = [id_usuario, id_turma];

        await BD.query(comando, valores)
        console.log(comando, valores);

        return res.status(201).json("usuarios da turma cadastrado.");
    } catch (error) {
        let mensagem = 'Erro desconhecido'
        
        if (error.message.includes('turmas_usuarios_id_usuario_fkey')) {
            mensagem = 'Usuario não existe'
            return res.status(404).json({ error: mensagem})
        }
        if (error.message.includes('turmas_usuarios_id_turma_fkey')) {
            mensagem = 'Turma não existe'
            return res.status(404).json({ error: mensagem})
        }       
        console.error('Erro ao cadastrar usuario da turma', error.message);
        return res.status(500).json({ error: error.message})
        // return res.status(500).json({ error: 'Erro ao cadastrar usuario da turma'+ error.message })
    }
})

// endpoint para atualizar um unico usuário
// recebendo o parametro pelo id e buscando o turma
router.put('/turmasUsuarios/:id_turma_usuario', autenticarToken, exigirPerfil('instrutor'), async (req, res) => {
    // Id recebido via parametro
    const { id_turma_usuario } = req.params;

    // Dados do turma recebido via Corpo da página
    const { id_usuario, id_turma } = req.body;
    try {
        const verificarturma_usuario = await BD.query(`SELECT * FROM turmas_usuarios
            WHERE id_turma_usuario = $1`, [id_turma_usuario])
        if (verificarturma_usuario.rows.length === 0) {
            return res.status(404).json({ message: 'usuário da turma não encontrado' })
        }
        // Atualiza todos os campos da tabela(PUT Substituição completa)
        const comando = `UPDATE turmas_usuarios SET id_usuario = $1, id_turma = $2 WHERE
        id_turma_usuario = $3`;
        const valores = [id_usuario, id_turma, id_turma_usuario];
        await BD.query(comando, valores);

        return res.status(200).json('usuario da turma foi atualizado!');
    } catch (error) {
        console.error('Erro ao atualizar usuario da turma', error.message);
        return res.status(500).json({ error: 'Erro ao atualizar usuario da turma'+ error.message })
    }
})

router.delete('/turmasUsuarios/:id_turma_usuario', autenticarToken, exigirPerfil('instrutor'), async (req, res) => {
    const { id_turma_usuario } = req.params;
    try {
        const verificarturma_usuario = await BD.query(`SELECT * FROM turmas_usuarios
            WHERE id_turma_usuario = $1`, [id_turma_usuario])
        if (verificarturma_usuario.rows.length === 0) {
            return res.status(404).json({ message: 'usuário da turma não encontrado' })
        }
        //Executa o comando de delete
        // const comando = `DELETE FROM turmaS WHERE id_turma = $1`
        const comando = `DELETE from turmas_usuarios WHERE id_turma_usuario = $1 `
        await BD.query(comando, [id_turma_usuario])
        return res.status(200).json({ message: "usuario da turma removido com sucesso" })
    } catch (error) {
        console.error('Erro ao atualizar turma', error.message)
        return res.status(500).json({ message: "Erro interno so servidor" + error.message })
    }
})

export default router
