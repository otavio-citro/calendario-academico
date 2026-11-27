
import { useEffect, useState } from "react"
import {
    buscarUsuarios,
    buscarTurmas,
    buscarTurmasUsuarios,
    adicionarTurmaUsuario,
    excluirTurmaUsuario
} from "../Utils"

export default function Aprendizes() {
    const [aprendizes, setAprendizes] = useState([])
    const [turmas, setTurmas] = useState([])
    const [vinculos, setVinculos] = useState([])

    const [aprendizSelecionado, setAprendizSelecionado] = useState("")
    const [turmaSelecionada, setTurmaSelecionada] = useState("")

    const [carregando, setCarregando] = useState(true)
    const [mensagem, setMensagem] = useState("")

    const usuarioLogado = JSON.parse(
        localStorage.getItem("UsuarioLogado") || "{}"
    )

    const perfil = usuarioLogado?.usuario?.perfil?.toLowerCase()
    const ehInstrutor = perfil === "instrutor"

    async function carregarDados() {
        try {
            setCarregando(true)

            const [dadosUsuarios, dadosTurmas, dadosVinculos] =
                await Promise.all([
                    buscarUsuarios(),
                    buscarTurmas(),
                    buscarTurmasUsuarios()
                ])

            setAprendizes(
                dadosUsuarios.filter(
                    usuario => usuario.perfil?.toLowerCase() === "aprendiz"
                )
            )

            setTurmas(dadosTurmas)
            setVinculos(dadosVinculos)
        } catch (error) {
            console.error("Erro ao carregar dados:", error)
            setMensagem("Não foi possível carregar os dados.")
        } finally {
            setCarregando(false)
        }
    }

    useEffect(() => {
        carregarDados()
    }, [])

    async function vincularAprendiz() {
        if (!aprendizSelecionado || !turmaSelecionada) {
            setMensagem("Selecione um aprendiz e uma turma.")
            return
        }

        const jaVinculado = vinculos.some(
            vinculo =>
                String(vinculo.id_usuario) === String(aprendizSelecionado) &&
                String(vinculo.id_turma) === String(turmaSelecionada)
        )

        if (jaVinculado) {
            setMensagem("Esse aprendiz já está vinculado a essa turma.")
            return
        }

        const resposta = await adicionarTurmaUsuario(
            Number(aprendizSelecionado),
            Number(turmaSelecionada)
        )

        if (!resposta.ok) {
            setMensagem("Não foi possível vincular o aprendiz.")
            return
        }

        setMensagem("Aprendiz vinculado com sucesso!")
        setAprendizSelecionado("")
        setTurmaSelecionada("")
        await carregarDados()
    }

    async function removerVinculo(id) {
        const confirmar = window.confirm(
            "Deseja realmente remover esse aprendiz da turma?"
        )

        if (!confirmar) return

        const resposta = await excluirTurmaUsuario(id)

        if (!resposta.ok) {
            setMensagem("Não foi possível remover o vínculo.")
            return
        }

        setMensagem("Vínculo removido com sucesso!")
        await carregarDados()
    }

    if (!ehInstrutor) {
        return (
            <div className="min-h-screen bg-slate-100 p-8">
                <div className="mx-auto max-w-3xl rounded-2xl bg-white p-8 text-center shadow">
                    <h1 className="text-2xl font-bold text-[#0D1B34]">
                        Acesso restrito
                    </h1>
                    <p className="mt-3 text-slate-600">
                        Apenas instrutores podem gerenciar aprendizes e turmas.
                    </p>
                </div>
            </div>
        )
    }

    if (carregando) {
        return (
            <div className="flex flex-col min-h-screen items-center justify-center bg-slate-100">
                <img
                    src="https://cdn.pixabay.com/animation/2023/11/30/10/11/10-11-02-622_512.gif" alt="carregando" className="w-16 h-16"
                />
                <p className="text-lg font-semibold text-[#0D1B34]">
                    Carregando dados...
                </p>
            </div>
        )
    }

    return (
        <div className="min-h-screen w-full bg-slate-100 p-5 md:p-8">
            <div className="mx-auto grid w-full max-w-[1800px] grid-cols-1 items-start gap-6 xl:grid-cols-5">

                <section className="space-y-6 xl:col-span-3">
                    <div>
                        <h1 className="text-3xl font-bold text-[#0D1B34]">
                            Aprendizes e participantes
                        </h1>
                        <p className="mt-2 text-slate-500">
                            Consulte os aprendizes e suas respectivas turmas.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                        <div className="rounded-2xl bg-[#0D1B34] p-5 text-white shadow">
                            <p className="text-sm text-slate-300">
                                Total de aprendizes
                            </p>
                            <p className="mt-2 text-3xl font-bold">
                                {aprendizes.length}
                            </p>
                        </div>

                        <div className="rounded-2xl bg-white p-5 shadow">
                            <p className="text-sm text-slate-500">
                                Vínculos com turmas
                            </p>
                            <p className="mt-2 text-3xl font-bold text-[#0D1B34]">
                                {vinculos.length}
                            </p>
                        </div>
                    </div>

                    {mensagem && (
                        <div className="rounded-xl border border-cyan-200 bg-cyan-50 p-4 text-sm text-[#0D1B34]">
                            {mensagem}
                            <button
                                onClick={() => setMensagem("")}
                                className="ml-3 font-bold text-cyan-700"
                            >
                                Fechar
                            </button>
                        </div>
                    )}

                    <div className="space-y-4">
                        {aprendizes.length === 0 ? (
                            <div className="rounded-2xl bg-white p-8 text-center shadow">
                                <p className="text-slate-500">
                                    Nenhum aprendiz cadastrado.
                                </p>
                            </div>
                        ) : (
                            aprendizes.map(aprendiz => {
                                const turmasDoAprendiz = vinculos.filter(
                                    vinculo =>
                                        Number(vinculo.id_usuario) ===
                                        Number(aprendiz.id_usuario)
                                )

                                return (
                                    <div
                                        key={aprendiz.id_usuario}
                                        className="rounded-2xl bg-white p-5 shadow-sm"
                                    >
                                        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                                            <div>
                                                <h2 className="text-lg font-bold text-[#0D1B34]">
                                                    {aprendiz.nome}
                                                </h2>
                                                <p className="text-sm text-slate-500">
                                                    {aprendiz.email}
                                                </p>
                                            </div>

                                            <span className="w-fit rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-700">
                                                Aprendiz
                                            </span>
                                        </div>

                                        <div className="mt-4 border-t border-slate-100 pt-4">
                                            <p className="mb-3 text-sm font-semibold text-slate-600">
                                                Turmas vinculadas
                                            </p>

                                            {turmasDoAprendiz.length === 0 ? (
                                                <p className="text-sm text-slate-400">
                                                    Nenhuma turma vinculada.
                                                </p>
                                            ) : (
                                                <div className="flex flex-wrap gap-2">
                                                    {turmasDoAprendiz.map(vinculo => (
                                                        <div
                                                            key={vinculo.id_turma_usuario}
                                                            className="flex items-center gap-2 rounded-lg bg-slate-100 px-3 py-2"
                                                        >
                                                            <span className="text-sm font-medium text-[#0D1B34]">
                                                                {vinculo.nome_turma}
                                                            </span>

                                                            <button
                                                                onClick={() =>
                                                                    removerVinculo(vinculo.id_turma_usuario)
                                                                }
                                                                title="Remover vínculo"
                                                                className="font-bold text-red-500 hover:text-red-700"
                                                            >
                                                                ×
                                                            </button>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )
                            })
                        )}
                    </div>
                </section>

                <aside className="rounded-2xl bg-white p-6 shadow-sm xl:col-span-2">
                    <div className="mb-6">
                        <h2 className="text-xl font-bold text-[#0D1B34]">
                            Vincular aprendiz
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Adicione um aprendiz a uma turma.
                        </p>
                    </div>

                    <div className="space-y-5">
                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Aprendiz
                            </label>

                            <select
                                value={aprendizSelecionado}
                                onChange={e => setAprendizSelecionado(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 bg-white p-3 outline-none focus:border-cyan-500"
                            >
                                <option value="">Selecione um aprendiz</option>

                                {aprendizes.map(aprendiz => (
                                    <option
                                        key={aprendiz.id_usuario}
                                        value={aprendiz.id_usuario}
                                    >
                                        {aprendiz.nome}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-semibold text-slate-700">
                                Turma
                            </label>

                            <select
                                value={turmaSelecionada}
                                onChange={e => setTurmaSelecionada(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 bg-white p-3 outline-none focus:border-cyan-500"
                            >
                                <option value="">Selecione uma turma</option>

                                {turmas.map(turma => (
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
                            onClick={vincularAprendiz}
                            className="w-full rounded-xl bg-[#0D1B34] px-5 py-3 font-semibold text-white transition hover:bg-cyan-700"
                        >
                            Vincular à turma
                        </button>
                    </div>
                </aside>
            </div>
        </div>
    )
}
