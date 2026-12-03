//criando constantes do endereço da minha API, alterar somente quando preciso
//caso vc queira utilizar sua api, colocar http://localhost:3001
export const enredecoServidor = "https://api-one-gamma-28.vercel.app"

export function obterToken() {
    const usuarioLogado = JSON.parse(
        localStorage.getItem('UsuarioLogado')
    )

    return usuarioLogado?.token
}

export async function buscarUsuarios() {
    try {
        const token = obterToken()
        
        const resposta = await fetch(`${enredecoServidor}/usuarios`, {
            headers: {
                Authorization: `Bearer ${token}`
            }

        })
        const dados = await resposta.json()
        return dados
    } catch (error) {
        console.log("Erro ao buscar dados");
        return [];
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

export async function adicionarCalendario(calendario) {
    try {
        const token = obterToken()

        const resposta = await fetch(`${enredecoServidor}/calendarios`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(calendario)
        })

        const dados = await resposta.json()

        return {
            status: resposta.status,
            dados,
            ok: resposta.ok
        }
    } catch (error) {
        console.error("Erro ao adicionar calendário:", error)

        return {
            status: 500,
            dados: null,
            ok: false
        }
    }
}

export async function atualizarCalendario(id_calendario, calendario) {
    try {
        const token = obterToken()

        const resposta = await fetch(
            `${enredecoServidor}/calendarios/${id_calendario}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(calendario)
            }
        )

        const dados = await resposta.json()

        return {
            status: resposta.status,
            dados,
            ok: resposta.ok
        }
    } catch (error) {
        console.error("Erro ao atualizar calendário:", error)

        return {
            status: 500,
            dados: null,
            ok: false
        }
    }
}

export async function excluirCalendario(id_calendario) {
    try {
        const token = obterToken()

        const resposta = await fetch(
            `${enredecoServidor}/calendarios/${id_calendario}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )

        const dados = await resposta.json()

        return {
            status: resposta.status,
            dados,
            ok: resposta.ok
        }
    } catch (error) {
        console.error("Erro ao excluir calendário:", error)

        return {
            status: 500,
            dados: null,
            ok: false
        }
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

export async function atualizarEvento(idEvento, evento) {
    try {
        const token = obterToken()

        const resposta = await fetch(
            `${enredecoServidor}/eventos/${idEvento}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(evento)
            }
        )

        const dados = await resposta.json()

        return {
            status: resposta.status,
            dados: dados,
            ok: resposta.ok
        }

    } catch (error) {
        console.log("Erro ao atualizar evento:", error)

        return {
            status: 500,
            dados: null,
            ok: false
        }
    }
}

export async function excluirEvento(idEvento) {
    try {
        const token = obterToken()

        const resposta = await fetch(
            `${enredecoServidor}/eventos/${idEvento}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )

        const dados = await resposta.json()

        return {
            status: resposta.status,
            dados: dados,
            ok: resposta.ok
        }

    } catch (error) {
        console.log("Erro ao excluir evento:", error)

        return {
            status: 500,
            dados: null,
            ok: false
        }
    }
}

export async function buscarDisciplinas() {
    try {
        const token = obterToken()

        const resposta = await fetch(
            `${enredecoServidor}/disciplinas`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )

        const dados = await resposta.json()

        return dados

    } catch (error) {
        console.log("Erro ao buscar disciplinas:", error)
        return []
    }
}


export async function adicionarDisciplinas(disciplina) {
    try {
        const token = obterToken()

        const resposta = await fetch(`${enredecoServidor}/disciplinas`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(disciplina)
        })

        const dados = await resposta.json()

        return {
            status: resposta.status,
            dados,
            ok: resposta.ok
        }
    } catch (error) {
        console.error("Erro ao adicionar disciplina:", error)

        return {
            status: 500,
            dados: null,
            ok: false
        }
    }
}


export async function atualizarDisciplinas(id_disciplina, disciplina) {
    try {
        const token = obterToken()

        const resposta = await fetch(
            `${enredecoServidor}/disciplinas/${id_disciplina}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(disciplina)
            }
        )

        const dados = await resposta.json()

        return {
            status: resposta.status,
            dados: dados,
            ok: resposta.ok
        }

    } catch (error) {
        console.log("Erro ao atualizar disciplina:", error)

        return {
            status: 500,
            dados: null,
            ok: false
        }
    }
}

export async function excluirDisciplinas(id_disciplina) {
    try {
        const token = obterToken()

        const resposta = await fetch(
            `${enredecoServidor}/disciplinas/${id_disciplina}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )

        const dados = await resposta.json()

        return {
            status: resposta.status,
            dados: dados,
            ok: resposta.ok
        }

    } catch (error) {
        console.log("Erro ao excluir Disciplina:", error)

        return {
            status: 500,
            dados: null,
            ok: false
        }
    }
}

export async function buscarParticipantes() {
    try {
        const token = obterToken()
        const resposta = await fetch(`${enredecoServidor}/participantes`,{
            headers: {
                Authorization: `Bearer ${token}`
            }

        })
        const dados = await resposta.json()
        return dados
    } catch (error) {
        console.log('erro ao buscar participantes', error);
        return []
    }
}

export async function excluirParticipantes(idParticipantes) {
    try {
        const token = obterToken()

        const resposta = await fetch(
            `${enredecoServidor}/participantes/${idParticipantes}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )

        const dados = await resposta.json()

        return {
            status: resposta.status,
            dados: dados,
            ok: resposta.ok
        }

    } catch (error) {
        console.log("Erro ao excluir Participante:", error)

        return {
            status: 500,
            dados: null,
            ok: false
        }
    }
}

export async function adicionarParticipante(id_usuario, id_evento) {
    try {
        const token = obterToken()

        const resposta = await fetch(`${enredecoServidor}/participantes`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                id_usuario,
                id_evento
            })
        })

        const dados = await resposta.json()

        return {
            status: resposta.status,
            dados,
            ok: resposta.ok
        }
    } catch (error) {
        console.error("Erro ao adicionar participante:", error)

        return {
            status: 500,
            dados: null,
            ok: false
        }
    }
}

export async function buscarTurmasUsuarios() {
    
    try {
        
        const token = obterToken()
    
        const resposta = await fetch(`${enredecoServidor}/turmasUsuarios`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )
        const dados = await resposta.json()
        return dados
    } catch (error) {
        console.log('erro ao buscar turmas usuarios', error);
        return []
    }


}


export async function adicionarTurmaUsuario(id_usuario, id_turma) {
    try {
        const token = obterToken()

        const resposta = await fetch(`${enredecoServidor}/turmasUsuarios`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify({
                id_usuario,
                id_turma
            })
        })

        const dados = await resposta.json()

        return {
            status: resposta.status,
            dados,
            ok: resposta.ok
        }
    } catch (error) {
        console.error("Erro ao adicionar aprendiz à turma:", error)

        return {
            status: 500,
            dados: null,
            ok: false
        }
    }
}


export async function excluirTurmaUsuario(id_turma_usuario) {
    try {
        const token = obterToken()

        const resposta = await fetch(
            `${enredecoServidor}/turmasUsuarios/${id_turma_usuario}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )

        const dados = await resposta.json()

        return {
            status: resposta.status,
            dados,
            ok: resposta.ok
        }
    } catch (error) {
        console.error("Erro ao remover aprendiz da turma:", error)

        return {
            status: 500,
            dados: null,
            ok: false
        }
    }
}


export async function buscarTurmas() {
    
    try {
        
        const token = obterToken()
    
        const resposta = await fetch(`${enredecoServidor}/turmas`,
            {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )
        const dados = await resposta.json()
        return dados
    } catch (error) {
        console.log('erro ao buscar turmas', error);
        return []
    }


}


export async function adicionarTurma(turma) {
    try {
        const token = obterToken()

        const resposta = await fetch(`${enredecoServidor}/turmas`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(turma)
        })

        const dados = await resposta.json()

        return {
            status: resposta.status,
            dados,
            ok: resposta.ok
        }
    } catch (error) {
        console.error("Erro ao cadastrar turma:", error)
        return { status: 500, dados: null, ok: false }
    }
}

export async function atualizarTurma(id_turma, turma) {
    try {
        const token = obterToken()

        const resposta = await fetch(
            `${enredecoServidor}/turmas/${id_turma}`,
            {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(turma)
            }
        )

        const dados = await resposta.json()

        return {
            status: resposta.status,
            dados,
            ok: resposta.ok
        }
    } catch (error) {
        console.error("Erro ao atualizar turma:", error)
        return { status: 500, dados: null, ok: false }
    }
}

export async function excluirTurma(id_turma) {
    try {
        const token = obterToken()

        const resposta = await fetch(
            `${enredecoServidor}/turmas/${id_turma}`,
            {
                method: "DELETE",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            }
        )

        const dados = await resposta.json()

        return {
            status: resposta.status,
            dados,
            ok: resposta.ok
        }
    } catch (error) {
        console.error("Erro ao excluir turma:", error)
        return { status: 500, dados: null, ok: false }
    }
}



export async function buscarDisponibilidade() {
    const resposta = await fetch(`${enredecoServidor}/disponibilidade`, {
        headers: {
            Authorization: `Bearer ${obterToken()}`
        }
    })

    const dados = await resposta.json()

    return {
        status: resposta.status,
        dados,
        ok: resposta.ok
    }
}

export async function adicionarDisponibilidade(disponibilidade) {
    const resposta = await fetch(`${enredecoServidor}/disponibilidade`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${obterToken()}`
        },
        body: JSON.stringify(disponibilidade)
    })

    const dados = await resposta.json()

    return {
        status: resposta.status,
        dados,
        ok: resposta.ok
    }
}

export async function atualizarDisponibilidade(id_disponibilidade, disponibilidade) {
    const resposta = await fetch(`${enredecoServidor}/disponibilidade/${id_disponibilidade}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${obterToken()}`
        },
        body: JSON.stringify(disponibilidade)
    })

    const dados = await resposta.json()

    return {
        status: resposta.status,
        dados,
        ok: resposta.ok
    }
}

export async function excluirDisponibilidade(id_disponibilidade) {
    const resposta = await fetch(`${enredecoServidor}/disponibilidade/${id_disponibilidade}`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${obterToken()}`
        }
    })

    const dados = await resposta.json()

    return {
        status: resposta.status,
        dados,
        ok: resposta.ok
    }
}
