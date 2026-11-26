import { Router } from "express";
import { BD } from "../../db.js";
import { autenticarToken, exigirPerfil  } from '../middlewares/autenticacao.js'

const router = Router();

//Criando o endpoint para listar todos as calendarios


router.get('/calendarios', autenticarToken, async (req, res) => {
    try {
        let query;
        let valores = [];

        if (req.usuario.perfil === 'instrutor') {
            query = `SELECT * FROM calendarios`;
        } else {
            query = `
                SELECT DISTINCT c.*
                FROM calendarios c
                WHERE c.id_usuario = $1
                OR c.id_turma IN (
                    SELECT tu.id_turma
                    FROM turmas_usuarios tu
                    WHERE tu.id_usuario = $1
                )
            `;

            valores = [req.usuario.id_usuario];
        }

        const calendario = await BD.query(query, valores);

        return res.status(200).json(calendario.rows);

    } catch (error) {
        console.error('Erro ao listar calendarios', error.message);

        return res.status(500).json({
            error: 'Erro ao listar calendarios ' + error.message
        });
    }
});



//Endpoint seguro contra sql Injection
router.post('/calendarios', autenticarToken, exigirPerfil('instrutor'), async (req, res) => {
    const { nome, id_usuario, id_turma } = req.body;

    if (!nome || !id_usuario || !id_turma ) {
        return res.status(400).json({
            error: 'Todos os campos obrigatórios devem ser preenchidos'
        });
    }

    try {
        const comando = `INSERT INTO calendarios(nome, id_usuario, id_turma) VALUES($1, $2, $3)`
        const valores = [nome, id_usuario, id_turma];

        await BD.query(comando, valores)
        console.log(comando, valores);

        return res.status(201).json("calendario cadastrada.");
    } catch (error) {
        let mensagem = 'Erro desconhecido'
        
        if (error.message.includes('calendarios_id_usuario_fkey')) {
            mensagem = 'Usuario não existe'
            return res.status(404).json({ error: mensagem})
        }
        if (error.message.includes('calendarios_id_turma_fkey')) {
            mensagem = 'Turma não existe'
            return res.status(404).json({ error: mensagem})
        }
        
        console.error('Erro ao cadastrar calendarios', error.message);
        return res.status(500).json({ error: error.message})
        // return res.status(500).json({ error: 'Erro ao cadastrar calendarios'+ error.message })
    }
})

// endpoint para atualizar um unico usuário
// recebendo o parametro pelo id e buscando o calendari0
router.put('/calendarios/:id_calendario', autenticarToken, exigirPerfil('instrutor'), async (req, res) => {
    // Id recebido via parametro
    const { id_calendario } = req.params;

    // Dados do calendario recebido via Corpo da página
    const { nome, id_usuario, id_turma } = req.body;
    try {
        const verificarcalendario = await BD.query(`SELECT * FROM calendarios
            WHERE id_calendario = $1`, [id_calendario])
        if (verificarcalendario.rows.length === 0) {
            return res.status(404).json({ message: 'calendario não encontrado' })
        }
        const comando = `UPDATE calendarios SET nome = $1, id_usuario = $2, id_turma = $3 WHERE
        id_calendario = $4`;
        const valores = [nome, id_usuario, id_turma, id_calendario];
        await BD.query(comando, valores);

        return res.status(200).json('calendario foi atualizada!');
    } catch (error) {
        console.error('Erro ao atualizar calendarios', error.message);
        return res.status(500).json({ error: 'Erro ao atualizar calendarios' + error.message})
    }
})

router.delete('/calendarios/:id_calendario', autenticarToken, exigirPerfil('instrutor'), async (req, res) => {
    const { id_calendario } = req.params;
    try {
        const verificarcalendario = await BD.query(`SELECT * FROM calendarios
            WHERE id_calendario = $1`, [id_calendario])
        if (verificarcalendario.rows.length === 0) {
            return res.status(404).json({ message: 'calendario não encontrado' })
        }
        //Executa o comando de delete
        // const comando = `DELETE FROM calendarioS WHERE id_calendario = $1`
        const comando = `DELETE from calendarios WHERE id_calendario = $1 `
        await BD.query(comando, [id_calendario])
        return res.status(200).json({ message: "calendario removida com sucesso" })
    } catch (error) {
        console.error('Erro ao atualizar calendario', error.message)
        return res.status(500).json({ message: "Erro interno so servidor" + error.message })
    }
})

export default router
