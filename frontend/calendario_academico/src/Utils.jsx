//criando constantes do endereço da minha API, alterar somente quando preciso
//caso vc queira utilizar sua api, colocar http://localhost:3001
export const enredecoServidor = "https://api-one-gamma-28.vercel.app"

export function obterToken() {
    const usuarioLogado = JSON.parse(
        localStorage.getItem('UsuarioLogado')
    )

    return usuarioLogado?.token
}

export async function buscarUsuario() {
    const UsuarioLogado = await localStorage.getItem('UsuarioLogado')
    if (UsuarioLogado) {
        const usuario = JSON.parse(UsuarioLogado)
        if (usuario.lembrar == true) {
            navigate('/')
        }
    }
}


export async function buscarCalendarios() {

    try {
        const token = obterToken()

        const resposta = await fetch(`${enredecoServidor}/calendarios`, { 
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
        const dados = await resposta.json();

        return dados

    } catch (error) {
        console.log("Erro ao buscar dados");
        return [];
    }
}

export async function buscarEventos() {
    try {
        const token = obterToken()

        const resposta = await fetch(`${enredecoServidor}/eventos`, {
            headers: {
                Authorization: `Bearer ${token}`
            }
        });

        const dados = await resposta.json();

        return dados;

    } catch (error) {
        console.log("Erro ao buscar eventos", error);
        return [];
    }
}