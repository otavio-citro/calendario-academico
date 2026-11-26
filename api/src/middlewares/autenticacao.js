
import jwt from 'jsonwebtoken'

const SECRET_KEY = 'sua_chave_secreta';

export function autenticarToken(req, res, next) {
    const cabecalho = req.headers['authorization'];

    const token = cabecalho && cabecalho.split(' ')[1]

    if (!token) {
        return res.status(401).json({
            message: 'token não fornecido'
        })
    }

    jwt.verify(token, SECRET_KEY, (error, usuario) => {
        if (error) {
            return res.status(403).json({
                message: 'Token invalido ou expirado'
            })
        }

        req.usuario = usuario

        next()
    })
}

export function exigirPerfil(...perfisPermitidos) {
    return (req, res, next) => {
        if (!perfisPermitidos.includes(req.usuario.perfil)) {
            return res.status(403).json({
                message: 'Você não tem permissão para realizar esta operação'
            })
        }

        next()
    }
}
