import express, { Router } from "express";
import { BD } from "../../db.js";
import { autenticarToken } from '../middlewares/autenticacao.js'
import jwt from "jsonwebtoken";

const router = Router();

//Criando o endpoint para listar todos as turmas
router.get('/eventos', autenticarToken, async (req, res) => {
    try {
        //cria uma variavel para enviar o comando sql
        const query = `SELECT
      e.id_evento,
      e.titulo,
      e.tipo,
      TO_CHAR(e.inicio, 'DD/MM/YYYY HH24:MI') AS inicio,
      TO_CHAR(e.fim, 'DD/MM/YYYY HH24:MI') AS fim,
      e.id_calendario,
      e.id_disciplina,
      d.nome AS nome_disciplina,
      e.criado_por,
      e.bloqueado,
      e.nome_recorrencia,
      e.frequencia_recorrencia
      FROM eventos e
      LEFT JOIN disciplinas d
      ON e.id_disciplina = d.id_disciplina
        `
        
        //cria uma variavel para receber o retorno do sql
        const eventos = await BD.query(query);

        //retorno para a pagina, o json com os dados 
        //buscados do sql
        return res.status(200).json(eventos.rows);//200 ok
    } catch (error) {
        console.error('Erro ao listar eventos', error.message);
        return res.status(500).json({ error: 'Erro ao listar eventos' + error.message })
    }
})

//Endpoint seguro contra sql Injection
router.post('/eventos', autenticarToken, async (req, res) => {
    const { titulo, tipo, inicio, fim, id_calendario, id_disciplina, bloqueado, nome_recorrencia, frequencia_recorrencia } = req.body;

    if (!titulo || !tipo || !inicio || !fim || !id_calendario) {
        return res.status(400).json({
            error: 'Todos os campos obrigatórios devem ser preenchidos'
        });
    }

    if (isNaN(Date.parse(inicio))) {
        return res.status(400).json({
            error: 'Data de início inválida'
        });
    }

    if (isNaN(Date.parse(fim))) {
        return res.status(400).json({
            error: 'Data de fim inválida'
        });
    }

    if (new Date(inicio) >= new Date(fim)) {
        return res.status(400).json({
            error: 'A data de início deve ser anterior à data de fim'
        });
    }

    if (req.usuario.perfil !== 'instrutor') {
        return res.status(403).json({
            error: 'Você não possui permissão para criar eventos'
        });
    }

    try {
        const criado_por = req.usuario.id_usuario;
        const comando = `INSERT INTO eventos(titulo, tipo, inicio, fim, id_calendario, id_disciplina, criado_por, bloqueado, nome_recorrencia, frequencia_recorrencia) VALUES($1, $2, $3, $4 , $5, $6, $7, $8, $9, $10) RETURNING id_evento`
        const valores = [titulo, tipo, inicio, fim, id_calendario, id_disciplina, criado_por, bloqueado, nome_recorrencia, frequencia_recorrencia];
       const resultado = await BD.query(comando, valores)
        console.log(comando, valores);

        return res.status(201).json({
           "message": "Evento cadastrado com sucesso",
           "id_evento": resultado.rows[0].id_evento
        });
    } catch (error) {
        let mensagem = 'Erro desconhecido'

        if (error.message.includes('eventos_id_calendario_fkey')) {
            mensagem = 'Calendario não existe'
            return res.status(404).json({ error: mensagem })
        }
        if (error.message.includes('eventos_id_disciplina_fkey')) {
            mensagem = 'Disciplina não existe'
            return res.status(404).json({ error: mensagem })
        }
        if (error.message.includes('eventos_criado_por_fkey')) {
            mensagem = 'Usuario não existe'
            return res.status(404).json({ error: mensagem })
        }
        console.error('Erro ao cadastrar evento', error.message);
        return res.status(500).json({ error: error.message })
    }
})

// endpoint para atualizar um unico usuário
// recebendo o parametro pelo id e buscando o turma
router.put('/eventos/:id_evento', autenticarToken, async (req, res) => {
    // Id recebido via parametro
    const { id_evento } = req.params;

    // Dados do turma recebido via Corpo da página
    const { titulo, tipo, inicio, fim, id_calendario, id_disciplina, bloqueado, nome_recorrencia, frequencia_recorrencia } = req.body;
    try {
        //Verificar se o turma existe
        const verificarevento = await BD.query(`SELECT * FROM eventos
            WHERE id_evento = $1`, [id_evento])
        if (verificarevento.rows.length === 0) {
            return res.status(404).json({ message: 'evento não encontrado' })
        }

        if (verificarevento.rows[0].bloqueado) {
            return res.status(400).json({
                message: 'Evento bloqueado não pode ser alterado'
            })
        }

        if (req.usuario.perfil !== 'instrutor') {
            return res.status(403).json({
                error: 'Você não possui permissão para editar eventos'
            });
        }

        // Atualiza todos os campos da tabela(PUT Substituição completa)
        const comando = `UPDATE eventos SET titulo = $1, tipo = $2, inicio = $3, fim = $4, id_calendario = $5, id_disciplina = $6, bloqueado = $7, nome_recorrencia = $8, frequencia_recorrencia = $9 WHERE
        id_evento = $10`;
        const valores = [titulo, tipo, inicio, fim, id_calendario, id_disciplina, bloqueado, nome_recorrencia, frequencia_recorrencia, id_evento];
        await BD.query(comando, valores);

        
        return res.status(200).json('evento foi atualizado!');
    } catch (error) {
        console.error('Erro ao atualizar evento', error.message);
        return res.status(500).json({ error: 'Erro ao atualizar evento' + error.message })
    }
})

router.delete('/eventos/:id_evento', autenticarToken, async (req, res) => {
    const { id_evento } = req.params;
    try {
        const verificarEvento = await BD.query(`SELECT * FROM eventos
            WHERE id_evento = $1`, [id_evento])
        if (verificarEvento.rows.length === 0) {
            return res.status(404).json({ message: 'evento não encontrado' })
        }

        if (verificarEvento.rows[0].bloqueado) {
            return res.status(400).json({
                message: 'Evento bloqueado não pode ser excluído'
            })
        }

        if (req.usuario.perfil !== 'instrutor') {
            return res.status(403).json({
                error: 'Você não possui permissão para excluir eventos'
            });
        }

        //Executa o comando de delete
        // const comando = `DELETE FROM turmaS WHERE id_turma = $1`
        const comando = `DELETE from eventos WHERE id_evento = $1 `
        await BD.query(comando, [id_evento])
        return res.status(200).json({ message: "evento removido com sucesso" })
    } catch (error) {
        console.error('Erro ao excluir evento', error.message)
        return res.status(500).json({ message: "Erro interno do servidor" + error.message })
    }
})

export default router
