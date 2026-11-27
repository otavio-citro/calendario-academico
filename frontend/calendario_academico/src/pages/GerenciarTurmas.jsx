
import { useEffect, useState } from "react"
import {
    buscarTurmas,
    adicionarTurma,
    atualizarTurma,
    excluirTurma
} from "../Utils"

export default function GerenciarTurmas() {
    const [turmas, setTurmas] = useState([])
    const [carregando, setCarregando] = useState(true)

    const [idTurma, setIdTurma] = useState(null)
    const [nome, setNome] = useState("")
    const [descricao, setDescricao] = useState("")
    const [codigoTurma, setCodigoTurma] = useState("")

    const [mensagem, setMensagem] = useState("")

    async function carregarTurmas() {
        try {
            setCarregando(true)
            const dados = await buscarTurmas()
            setTurmas(dados)
        } catch (error) {
            console.error("Erro ao carregar turmas:", error)
            setMensagem("Não foi possível carregar as turmas.")
        } finally {
            setCarregando(false)
        }
    }

    useEffect(() => {
        carregarTurmas()
    }, [])

    function limparFormulario() {
        setIdTurma(null)
        setNome("")
        setDescricao("")
        setCodigoTurma("")
    }

    function editarTurma(turma) {
        setIdTurma(turma.id_turma)
        setNome(turma.nome)
        setDescricao(turma.descricao)
        setCodigoTurma(turma.codigo_turma)
        setMensagem("")
    }

    async function salvarTurma(e) {
        e.preventDefault()

        if (!nome.trim() || !descricao.trim() || !codigoTurma.trim()) {
            setMensagem("Preencha todos os campos.")
            return
        }

        const turma = {
            nome: nome.trim(),
            descricao: descricao.trim(),
            codigo_turma: codigoTurma.trim()
        }

        let resposta

        if (idTurma) {
            resposta = await atualizarTurma(idTurma, turma)
        } else {
            resposta = await adicionarTurma(turma)
        }

        if (!resposta.ok) {
            setMensagem(
                resposta.dados?.error || "Não foi possível salvar a turma."
            )
            return
        }

        setMensagem(
            idTurma
                ? "Turma atualizada com sucesso!"
                : "Turma cadastrada com sucesso!"
        )

        limparFormulario()
        await carregarTurmas()
    }

    async function removerTurma(id) {
        const confirmar = window.confirm(
            "Deseja realmente excluir esta turma?"
        )

        if (!confirmar) return

        const resposta = await excluirTurma(id)

        if (!resposta.ok) {
            setMensagem(
                resposta.dados?.error ||
                resposta.dados?.message ||
                "Não foi possível excluir a turma."
            )
            return
        }

        setMensagem("Turma excluída com sucesso!")

        if (idTurma === id) {
            limparFormulario()
        }

        await carregarTurmas()
    }

    return (
        <div className="min-h-screen w-full bg-slate-100 p-5 md:p-8">
            <div className="mx-auto grid w-full max-w-[1800px] grid-cols-1 items-start gap-6 xl:grid-cols-5">

                <section className="space-y-6 xl:col-span-3">
                    <div>
                        <h1 className="text-3xl font-bold text-[#0D1B34]">
                            Gerenciar turmas
                        </h1>

                        <p className="mt-2 text-slate-500">
                            Cadastre, consulte, edite e exclua turmas.
                        </p>
                    </div>

                    <div className="rounded-2xl bg-[#0D1B34] p-5 text-white shadow">
                        <p className="text-sm text-slate-300">
                            Total de turmas cadastradas
                        </p>

                        <p className="mt-2 text-3xl font-bold">
                            {turmas.length}
                        </p>
                    </div>

                    {mensagem && (
                        <div className="flex items-center justify-between rounded-xl border border-cyan-200 bg-cyan-50 p-4 text-sm text-[#0D1B34]">
                            <span>{mensagem}</span>

                            <button
                                onClick={() => setMensagem("")}
                                className="ml-3 font-bold text-cyan-700"
                            >
                                Fechar
                            </button>
                        </div>
                    )}

                    <div className="space-y-4">
                        {carregando ? (
                            <div className="rounded-2xl bg-white p-8 text-center shadow">
                                Carregando turmas...
                            </div>
                        ) : turmas.length === 0 ? (
                            <div className="rounded-2xl bg-white p-8 text-center shadow">
                                <p className="text-slate-500">
                                    Nenhuma turma cadastrada.
                                </p>
                            </div>
                        ) : (
                            turmas.map(turma => (
                                <div
                                    key={turma.id_turma}
                                    className="rounded-2xl bg-white p-5 shadow-sm"
                                >
                                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                        <div className="min-w-0">
                                            <h2 className="text-lg font-bold text-[#0D1B34]">
                                                {turma.nome}
                                            </h2>

                                            <p className="mt-1 text-sm text-slate-500">
                                                Código: {turma.codigo_turma}
                                            </p>

                                            <p className="mt-2 text-sm text-slate-600">
                                                {turma.descricao}
                                            </p>
                                        </div>

                                        <div className="flex shrink-0 gap-2">
                                            <button
                                                onClick={() => editarTurma(turma)}
                                                className="rounded-lg bg-cyan-50 px-4 py-2 text-sm font-semibold text-cyan-700 hover:bg-cyan-100"
                                            >
                                                Editar
                                            </button>

                                            <button
                                                onClick={() => removerTurma(turma.id_turma)}
                                                className="rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100"
                                            >
                                                Excluir
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </section>

                <aside className="rounded-2xl bg-white p-6 shadow-sm xl:col-span-2">
                    <div className="mb-6">
                        <h2 className="text-xl font-bold text-[#0D1B34]">
                            {idTurma ? "Editar turma" : "Cadastrar turma"}
                        </h2>

                        <p className="mt-1 text-sm text-slate-500">
                            Informe os dados da turma.
                        </p>
                    </div>

                    <form onSubmit={salvarTurma} className="space-y-5">
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Nome da turma
                            </label>

                            <input
                                type="text"
                                value={nome}
                                onChange={e => setNome(e.target.value)}
                                placeholder="Ex.: Desenvolvimento de Sistemas"
                                className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-cyan-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Código da turma
                            </label>

                            <input
                                type="text"
                                value={codigoTurma}
                                onChange={e => setCodigoTurma(e.target.value)}
                                placeholder="Ex.: DS2026"
                                className="w-full rounded-xl border border-slate-300 p-3 outline-none focus:border-cyan-500"
                            />
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Descrição
                            </label>

                            <textarea
                                value={descricao}
                                onChange={e => setDescricao(e.target.value)}
                                placeholder="Descreva a turma..."
                                rows={4}
                                className="w-full resize-none rounded-xl border border-slate-300 p-3 outline-none focus:border-cyan-500"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full rounded-xl bg-[#0D1B34] px-5 py-3 font-semibold text-white transition hover:bg-cyan-700"
                        >
                            {idTurma ? "Salvar alterações" : "Cadastrar turma"}
                        </button>

                        {idTurma && (
                            <button
                                type="button"
                                onClick={limparFormulario}
                                className="w-full rounded-xl border border-slate-300 px-5 py-3 font-semibold text-slate-600 hover:bg-slate-100"
                            >
                                Cancelar edição
                            </button>
                        )}
                    </form>
                </aside>
            </div>
        </div>
    )
}
