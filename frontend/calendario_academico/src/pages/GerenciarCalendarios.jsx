
import { useEffect, useState } from "react"

import {
    buscarCalendarios,
    buscarUsuarios,
    buscarTurmas,
    adicionarCalendario,
    atualizarCalendario,
    excluirCalendario
} from "../Utils"

export default function GerenciarCalendarios() {
    const [calendarios, setCalendarios] = useState([])
    const [usuarios, setUsuarios] = useState([])
    const [turmas, setTurmas] = useState([])

    const [nome, setNome] = useState("")
    const [idUsuario, setIdUsuario] = useState("")
    const [idTurma, setIdTurma] = useState("")
    const [calendarioEditando, setCalendarioEditando] = useState(null)

    const [carregando, setCarregando] = useState(true)
    const [mensagem, setMensagem] = useState("")

    useEffect(() => {
        carregarDados()
    }, [])

    async function carregarDados() {
        setCarregando(true)

        try {
            const [dadosCalendarios, dadosUsuarios, dadosTurmas] =
                await Promise.all([
                    buscarCalendarios(),
                    buscarUsuarios(),
                    buscarTurmas()
                ])

            setCalendarios(Array.isArray(dadosCalendarios) ? dadosCalendarios : [])
            setUsuarios(Array.isArray(dadosUsuarios) ? dadosUsuarios : [])
            setTurmas(Array.isArray(dadosTurmas) ? dadosTurmas : [])
        } catch (error) {
            console.error("Erro ao carregar dados:", error)
            setMensagem("Erro ao carregar os dados.")
        } finally {
            setCarregando(false)
        }
    }

    function limparFormulario() {
        setNome("")
        setIdUsuario("")
        setIdTurma("")
        setCalendarioEditando(null)
        setMensagem("")
    }

    function editarCalendario(calendario) {
        setCalendarioEditando(calendario)
        setNome(calendario.nome)
        setIdUsuario(String(calendario.id_usuario))
        setIdTurma(String(calendario.id_turma))
        setMensagem("")
    }

    async function salvarCalendario(e) {
        e.preventDefault()
        setMensagem("")

        if (!nome.trim() || !idUsuario || !idTurma) {
            setMensagem("Preencha todos os campos.")
            return
        }

        const dados = {
            nome: nome.trim(),
            id_usuario: Number(idUsuario),
            id_turma: Number(idTurma)
        }

        let resposta

        if (calendarioEditando) {
            resposta = await atualizarCalendario(
                calendarioEditando.id_calendario,
                dados
            )
        } else {
            resposta = await adicionarCalendario(dados)
        }

        if (resposta.ok) {
            setMensagem(
                calendarioEditando
                    ? "Calendário atualizado com sucesso!"
                    : "Calendário cadastrado com sucesso!"
            )

            limparFormulario()
            await carregarDados()
        } else {
            setMensagem(
                resposta.dados?.error ||
                resposta.dados?.message ||
                "Não foi possível salvar o calendário."
            )
        }
    }

    async function removerCalendario(id) {
        const confirmar = window.confirm(
            "Tem certeza que deseja excluir este calendário?"
        )

        if (!confirmar) return

        const resposta = await excluirCalendario(id)

        if (resposta.ok) {
            setMensagem("Calendário excluído com sucesso!")
            await carregarDados()
        } else {
            setMensagem(
                resposta.dados?.message ||
                resposta.dados?.error ||
                "Não foi possível excluir o calendário."
            )
        }
    }

    function nomeUsuario(id) {
        const usuario = usuarios.find(
            (u) => Number(u.id_usuario) === Number(id)
        )

        return usuario?.nome || "Usuário não encontrado"
    }

    function nomeTurma(id) {
        const turma = turmas.find(
            (t) => Number(t.id_turma) === Number(id)
        )

        return turma?.nome || "Turma não encontrada"
    }

    return (
        <div className="min-h-screen bg-slate-100 p-4 md:p-8">

            <h1 className="mb-6 text-2xl font-bold text-slate-800">
                Gerenciar calendários
            </h1>

            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">

                <div className="rounded-xl bg-white p-5 shadow lg:col-span-1">

                    <h2 className="mb-5 text-lg font-semibold text-slate-800">
                        {calendarioEditando
                            ? "Editar calendário"
                            : "Cadastrar calendário"}
                    </h2>

                    <form onSubmit={salvarCalendario} className="flex flex-col gap-4">

                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                Nome do calendário
                            </label>

                            <input
                                type="text"
                                value={nome}
                                onChange={(e) => setNome(e.target.value)}
                                placeholder="Ex: Calendário da turma"
                                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-cyan-700"
                            />
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                Responsável
                            </label>

                            <select
                                value={idUsuario}
                                onChange={(e) => setIdUsuario(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-cyan-700"
                            >
                                <option value="">Selecione um usuário</option>

                                {usuarios.map((usuario) => (
                                    <option
                                        key={usuario.id_usuario}
                                        value={usuario.id_usuario}
                                    >
                                        {usuario.nome}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-1 block text-sm font-medium text-slate-700">
                                Turma
                            </label>

                            <select
                                value={idTurma}
                                onChange={(e) => setIdTurma(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-cyan-700"
                            >
                                <option value="">Selecione uma turma</option>

                                {turmas.map((turma) => (
                                    <option
                                        key={turma.id_turma}
                                        value={turma.id_turma}
                                    >
                                        {turma.nome}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <button
                            type="submit"
                            className="rounded-lg bg-cyan-800 px-4 py-3 font-medium text-white transition hover:bg-cyan-900"
                        >
                            {calendarioEditando
                                ? "Salvar alterações"
                                : "Cadastrar calendário"}
                        </button>

                        {calendarioEditando && (
                            <button
                                type="button"
                                onClick={limparFormulario}
                                className="rounded-lg border border-slate-300 px-4 py-3 text-slate-700 hover:bg-slate-100"
                            >
                                Cancelar edição
                            </button>
                        )}

                    </form>

                    {mensagem && (
                        <p className="mt-4 text-sm text-slate-700">
                            {mensagem}
                        </p>
                    )}

                </div>

                <div className="rounded-xl bg-white p-5 shadow lg:col-span-2">

                    <h2 className="mb-5 text-lg font-semibold text-slate-800">
                        Calendários cadastrados
                    </h2>

                    {carregando ? (
                        <p className="text-slate-500">
                            Carregando calendários...
                        </p>
                    ) : calendarios.length === 0 ? (
                        <p className="text-slate-500">
                            Nenhum calendário cadastrado.
                        </p>
                    ) : (
                        <div className="flex flex-col gap-3">

                            {calendarios.map((calendario) => (
                                <div
                                    key={calendario.id_calendario}
                                    className="flex flex-col justify-between gap-4 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center"
                                >
                                    <div>
                                        <h3 className="font-semibold text-slate-800">
                                            {calendario.nome}
                                        </h3>

                                        <p className="mt-1 text-sm text-slate-500">
                                            Responsável: {nomeUsuario(calendario.id_usuario)}
                                        </p>

                                        <p className="text-sm text-slate-500">
                                            Turma: {nomeTurma(calendario.id_turma)}
                                        </p>
                                    </div>

                                    <div className="flex gap-2">

                                        <button
                                            onClick={() => editarCalendario(calendario)}
                                            className="rounded-lg bg-[#0D1B34] px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-800"
                                        >
                                            Editar
                                        </button>

                                        <button
                                            onClick={() => removerCalendario(calendario.id_calendario)}
                                            className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                                        >
                                            Excluir
                                        </button>

                                    </div>
                                </div>
                            ))}

                        </div>
                    )}

                </div>

            </div>
        </div>
    )
}
