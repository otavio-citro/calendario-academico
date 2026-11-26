
import { Navigate } from "react-router-dom"

const RotaPrivada = ({ children, perfisPermitidos }) => {
    const usuarioLogado = localStorage.getItem("UsuarioLogado")

    if (!usuarioLogado) {
        return <Navigate to="/login" replace />
    }

    let usuario

    try {
        usuario = JSON.parse(usuarioLogado)
        // console.log("Usuário logado:", usuario)
        // console.log("Perfil recebido:", usuario.perfil)
    } catch (error) {
        return <Navigate to="/login" replace />
    }

    if (
        perfisPermitidos &&
        !perfisPermitidos.includes(usuario.usuario?.perfil?.toLowerCase())
    ) {
        return <Navigate to="/" replace />
    }

    return children
}

export default RotaPrivada
