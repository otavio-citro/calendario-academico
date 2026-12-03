
import { Router } from 'express'
import { BD } from '../../db.js'
import { autenticarToken, exigirPerfil } from '../middlewares/autenticacao.js'

const router = Router()

// Listar disponibilidades
router.get('/disponibilidade', autenticarToken, async (req, res) => {
    try {
        let query
        let valores = []

        if (req.usuario.perfil === 'instrutor') {
            query = `
                SELECT
                    d.id_disponibilidade,
                    d.id_instrutor,
                    u.nome AS nome_instrutor,
                    d.dia_semana,
                    TO_CHAR(d.horario_inicio, 'HH24:MI') AS horario_inicio,
                    TO_CHAR(d.horario_fim, 'HH24:MI') AS horario_fim,
                    d.ativo
                FROM disponibilidade_instrutores d
                INNER JOIN usuarios u
                    ON d.id_instrutor = u.id_usuario
                WHERE d.id_instrutor = $1
                ORDER BY
                    CASE d.dia_semana
                        WHEN 'segunda' THEN 1
                        WHEN 'terca' THEN 2
                        WHEN 'quarta' THEN 3
                        WHEN 'quinta' THEN 4
                        WHEN 'sexta' THEN 5
                        WHEN 'sabado' THEN 6
                        WHEN 'domingo' THEN 7
                    END,
                    d.horario_inicio
            `
            valores = [req.usuario.id_usuario]
        } else {
            query = `
                SELECT
                    d.id_disponibilidade,
                    d.id_instrutor,
                    u.nome AS nome_instrutor,
                    d.dia_semana,
                    TO_CHAR(d.horario_inicio, 'HH24:MI') AS horario_inicio,
                    TO_CHAR(d.horario_fim, 'HH24:MI') AS horario_fim,
                    d.ativo
                FROM disponibilidade_instrutores d
                INNER JOIN usuarios u
                    ON d.id_instrutor = u.id_usuario
                WHERE d.ativo = TRUE
                ORDER BY u.nome, d.dia_semana, d.horario_inicio
            `
        }

        const resultado = await BD.query(query, valores)

        return res.status(200).json(resultado.rows)

    } catch (error) {
        console.error('Erro ao listar disponibilidades:', error.message)
        return res.status(500).json({ error: error.message })
    }
})

// Cadastrar disponibilidade
router.post(
    '/disponibilidade',
    autenticarToken,
    exigirPerfil('instrutor'),
    async (req, res) => {
        const { dia_semana, horario_inicio, horario_fim } = req.body

        if (!dia_semana || !horario_inicio || !horario_fim) {
            return res.status(400).json({
                error: 'Todos os campos são obrigatórios'
            })
        }

        try {
            const comando = `
                INSERT INTO disponibilidade_instrutores (
                    id_instrutor,
                    dia_semana,
                    horario_inicio,
                    horario_fim
                )
                VALUES ($1, $2, $3, $4)
                RETURNING id_disponibilidade
            `

            const valores = [
                req.usuario.id_usuario,
                dia_semana,
                horario_inicio,
                horario_fim
            ]

            const resultado = await BD.query(comando, valores)

            return res.status(201).json({
                message: 'Disponibilidade cadastrada com sucesso',
                id_disponibilidade: resultado.rows[0].id_disponibilidade
            })

        } catch (error) {
            console.error('Erro ao cadastrar disponibilidade:', error.message)
            return res.status(500).json({ error: error.message })
        }
    }
)

// Atualizar disponibilidade
router.put(
    '/disponibilidade/:id_disponibilidade',
    autenticarToken,
    exigirPerfil('instrutor'),
    async (req, res) => {
        const { id_disponibilidade } = req.params
        const { dia_semana, horario_inicio, horario_fim, ativo } = req.body

        if (!dia_semana || !horario_inicio || !horario_fim || typeof ativo !== 'boolean') {
            return res.status(400).json({
                error: 'Todos os campos são obrigatórios'
            })
        }

        try {
            const comando = `
                UPDATE disponibilidade_instrutores
                SET
                    dia_semana = $1,
                    horario_inicio = $2,
                    horario_fim = $3,
                    ativo = $4
                WHERE id_disponibilidade = $5
                AND id_instrutor = $6
                RETURNING id_disponibilidade
            `

            const valores = [
                dia_semana,
                horario_inicio,
                horario_fim,
                ativo,
                id_disponibilidade,
                req.usuario.id_usuario
            ]

            const resultado = await BD.query(comando, valores)

            if (resultado.rows.length === 0) {
                return res.status(404).json({
                    error: 'Disponibilidade não encontrada'
                })
            }

            return res.status(200).json({
                message: 'Disponibilidade atualizada com sucesso'
            })

        } catch (error) {
            console.error('Erro ao atualizar disponibilidade:', error.message)
            return res.status(500).json({ error: error.message })
        }
    }
)

// Excluir disponibilidade
router.delete(
    '/disponibilidade/:id_disponibilidade',
    autenticarToken,
    exigirPerfil('instrutor'),
    async (req, res) => {
        const { id_disponibilidade } = req.params

        try {
            const comando = `
                DELETE FROM disponibilidade_instrutores
                WHERE id_disponibilidade = $1
                AND id_instrutor = $2
                RETURNING id_disponibilidade
            `

            const resultado = await BD.query(comando, [
                id_disponibilidade,
                req.usuario.id_usuario
            ])

            if (resultado.rows.length === 0) {
                return res.status(404).json({
                    error: 'Disponibilidade não encontrada'
                })
            }

            return res.status(200).json({
                message: 'Disponibilidade excluída com sucesso'
            })

        } catch (error) {
            console.error('Erro ao excluir disponibilidade:', error.message)
            return res.status(500).json({ error: error.message })
        }
    }
)

export default router
