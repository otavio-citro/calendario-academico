import express, { Router } from "express";
import { BD } from "../../db.js";
import { autenticarToken } from '../middlewares/autenticacao.js'


const router = Router();

async function verificarDisponibilidadeEvento(id_disciplina, inicio, fim, id_instrutor_criador) {
    let id_instrutor = id_instrutor_criador;

    // Se houver disciplina, identifica o instrutor responsável
    if (id_disciplina) {
        const disciplina = await BD.query(
            `SELECT id_instrutor FROM disciplinas WHERE id_disciplina = $1`,
            [id_disciplina]
        );

        if (disciplina.rows.length === 0) {
            return {
                valido: false,
                mensagem: 'Disciplina não encontrada'
            };
        }

        id_instrutor = disciplina.rows[0].id_instrutor;
    }

    if (!id_instrutor) {
        return {
            valido: false,
            mensagem: 'Não foi possível identificar o instrutor do evento'
        };
    }

    // Verifica se existe disponibilidade cobrindo todo o evento
    const resultado = await BD.query(`
        SELECT EXISTS (
            SELECT 1
            FROM disponibilidade_instrutores
            WHERE id_instrutor = $1
            AND ativo = TRUE
            AND dia_semana = CASE EXTRACT(ISODOW FROM $2::timestamp)::INTEGER
                WHEN 1 THEN 'segunda'
                WHEN 2 THEN 'terca'
                WHEN 3 THEN 'quarta'
                WHEN 4 THEN 'quinta'
                WHEN 5 THEN 'sexta'
                WHEN 6 THEN 'sabado'
                WHEN 7 THEN 'domingo'
            END
            AND horario_inicio <= $2::timestamp::time
            AND horario_fim >= $3::timestamp::time
            AND $2::timestamp::date = $3::timestamp::date
        ) AS disponivel
    `, [id_instrutor, inicio, fim]);

    if (!resultado.rows[0].disponivel) {
        return {
            valido: false,
            mensagem: 'O instrutor não possui disponibilidade cadastrada para esse dia e horário'
        };
    }

    return { valido: true };
}

//Criando o endpoint para listar todos as turmas

router.get('/eventos', autenticarToken, async (req, res) => {
    try {
        let query;
        let valores = [];

        if (req.usuario.perfil === 'instrutor' && req.query.id_usuario) {

            const idUsuario = Number(req.query.id_usuario)

            if (!Number.isInteger(idUsuario) || idUsuario <= 0) {
                return res.status(400).json({
                    error: 'ID do aprendiz inválido'
                })
            }

            const verificarAprendiz = await BD.query(
                `SELECT id_usuario FROM usuarios
         WHERE id_usuario = $1
         AND perfil = 'aprendiz'
         AND ativo = true`,
                [idUsuario]
            )

            if (verificarAprendiz.rows.length === 0) {
                return res.status(404).json({
                    error: 'Aprendiz não encontrado'
                })
            }

            query = `
        SELECT
            e.id_evento,
            e.titulo,
            e.tipo,
            TO_CHAR(e.inicio, 'DD/MM/YYYY HH24:MI') AS inicio,
            TO_CHAR(e.fim, 'DD/MM/YYYY HH24:MI') AS fim,
            e.id_calendario,
            e.id_disciplina,
            d.nome AS nome_disciplina,
            e.criado_por,
            e.bloqueado
        FROM eventos e
        LEFT JOIN disciplinas d
            ON e.id_disciplina = d.id_disciplina
        WHERE e.id_calendario IN (
            SELECT c.id_calendario
            FROM calendarios c
            WHERE c.id_usuario = $1
            OR c.id_turma IN (
                SELECT tu.id_turma
                FROM turmas_usuarios tu
                WHERE tu.id_usuario = $1
            )
        )
        OR EXISTS (
            SELECT 1
            FROM participantes_do_evento pe
            WHERE pe.id_evento = e.id_evento
            AND pe.id_usuario = $1
        )
    `

            valores = [idUsuario]

        } else if (req.usuario.perfil === 'instrutor') {
            query = `
                SELECT
                    e.id_evento,
                    e.titulo,
                    e.tipo,
                    TO_CHAR(e.inicio, 'DD/MM/YYYY HH24:MI') AS inicio,
                    TO_CHAR(e.fim, 'DD/MM/YYYY HH24:MI') AS fim,
                    e.id_calendario,
                    e.id_disciplina,
                    d.nome AS nome_disciplina,
                    e.criado_por,
                    e.bloqueado
                FROM eventos e
                LEFT JOIN disciplinas d
                    ON e.id_disciplina = d.id_disciplina
            `;
        } else {

            query = `
    SELECT
        e.id_evento,
        e.titulo,
        e.tipo,
        TO_CHAR(e.inicio, 'DD/MM/YYYY HH24:MI') AS inicio,
        TO_CHAR(e.fim, 'DD/MM/YYYY HH24:MI') AS fim,
        e.id_calendario,
        e.id_disciplina,
        d.nome AS nome_disciplina,
        e.criado_por,
        e.bloqueado
    FROM eventos e
    LEFT JOIN disciplinas d
        ON e.id_disciplina = d.id_disciplina
    WHERE e.id_calendario IN (
        SELECT c.id_calendario
        FROM calendarios c
        WHERE c.id_usuario = $1
        OR c.id_turma IN (
            SELECT tu.id_turma
            FROM turmas_usuarios tu
            WHERE tu.id_usuario = $1
        )
    )
    OR EXISTS (
        SELECT 1
        FROM participantes_do_evento pe
        WHERE pe.id_evento = e.id_evento
        AND pe.id_usuario = $1
    )
`;

            valores = [req.usuario.id_usuario];

        }

        const eventos = await BD.query(query, valores);

        return res.status(200).json(eventos.rows);

    } catch (error) {
        console.error('Erro ao listar eventos', error.message);

        return res.status(500).json({
            error: 'Erro ao listar eventos ' + error.message
        });
    }
});


//Endpoint seguro contra sql Injection
router.post('/eventos', autenticarToken, async (req, res) => {
    const { titulo, tipo, inicio, fim, id_calendario, id_disciplina, bloqueado } = req.body;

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

        if (id_disciplina) {
            const disciplina = await BD.query(
                `SELECT id_instrutor FROM disciplinas WHERE id_disciplina = $1`,
                [id_disciplina]
            );

            if (disciplina.rows.length === 0) {
                return res.status(404).json({
                    error: 'Disciplina não encontrada'
                });
            }

            if (Number(disciplina.rows[0].id_instrutor) !== Number(criado_por)) {
                return res.status(403).json({
                    error: 'Você não pode criar eventos para disciplinas de outro instrutor'
                });
            }
        }

        const verificacao = await verificarDisponibilidadeEvento(
            id_disciplina,
            inicio,
            fim,
            criado_por
        );

        if (!verificacao.valido) {
            return res.status(400).json({
                error: verificacao.mensagem
            });
        }

        const comando = `
        INSERT INTO eventos(
            titulo,
            tipo,
            inicio,
            fim,
            id_calendario,
            id_disciplina,
            criado_por,
            bloqueado
        )
        VALUES($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING id_evento
    `;

        const valores = [
            titulo,
            tipo,
            inicio,
            fim,
            id_calendario,
            id_disciplina,
            criado_por,
            bloqueado
        ];

        const resultado = await BD.query(comando, valores);

        return res.status(201).json({
            message: "Evento cadastrado com sucesso",
            id_evento: resultado.rows[0].id_evento
        });

    } catch (error) {
        let mensagem = 'Erro desconhecido';

        if (error.message.includes('eventos_id_calendario_fkey')) {
            mensagem = 'Calendário não existe';
            return res.status(404).json({ error: mensagem });
        }

        if (error.message.includes('eventos_id_disciplina_fkey')) {
            mensagem = 'Disciplina não existe';
            return res.status(404).json({ error: mensagem });
        }

        if (error.message.includes('eventos_criado_por_fkey')) {
            mensagem = 'Usuário não existe';
            return res.status(404).json({ error: mensagem });
        }

        console.error('Erro ao cadastrar evento', error.message);

        return res.status(500).json({ error: error.message });
    }

})

// endpoint para atualizar um unico usuário
// recebendo o parametro pelo id e buscando o turma

router.put('/eventos/:id_evento', autenticarToken, async (req, res) => {
    const { id_evento } = req.params;

    const { titulo, tipo, inicio, fim, id_calendario, id_disciplina, bloqueado } = req.body;

    try {
        const verificarevento = await BD.query(`
            SELECT * FROM eventos
            WHERE id_evento = $1
        `, [id_evento]);

        if (verificarevento.rows.length === 0) {
            return res.status(404).json({ message: 'evento não encontrado' });
        }

        if (req.usuario.perfil !== 'instrutor') {
            return res.status(403).json({
                error: 'Você não possui permissão para editar eventos'
            });
        }

        if (verificarevento.rows[0].bloqueado && bloqueado !== false) {
            return res.status(400).json({
                message: 'Evento bloqueado não pode ser alterado'
            });
        }

        const comando = `
            UPDATE eventos
            SET titulo = $1,
                tipo = $2,
                inicio = $3,
                fim = $4,
                id_calendario = $5,
                id_disciplina = $6,
                bloqueado = $7
            WHERE id_evento = $8
        `;

        const valores = [
            titulo, tipo, inicio, fim,
            id_calendario, id_disciplina, bloqueado, id_evento
        ];

        await BD.query(comando, valores);

        return res.status(200).json('evento foi atualizado!');
    } catch (error) {
        console.error('Erro ao atualizar evento', error.message);
        return res.status(500).json({
            error: 'Erro ao atualizar evento ' + error.message
        });
    }
});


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
