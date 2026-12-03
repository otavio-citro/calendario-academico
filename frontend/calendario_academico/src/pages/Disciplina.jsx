
import { useState, useEffect } from 'react'
import {
    buscarDisciplinas,
    adicionarDisciplinas,
    excluirDisciplinas,
    atualizarDisciplinas,
    buscarUsuarios,
    buscarTurmas
} from "../Utils"

export default function Disciplina() {
    const usuarioLogado = JSON.parse(localStorage.getItem("UsuarioLogado"))
    const perfil = usuarioLogado?.usuario?.perfil?.toLowerCase()
    const ehInstrutor = perfil === "instrutor"
    const [disciplinas, setDisciplinas] = useState([])
    const [nome, setNome] = useState("")
    const [cargaHoraria, setCargaHoraria] = useState("")
    const [dataInicio, setDataInicio] = useState("")
    const [dataFim, setDataFim] = useState("")
    const [idTurma, setIdTurma] = useState("")
    const [idInstrutor, setIdInstrutor] = useState("")
    const [usuarios, setUsuarios] = useState([])
    const [turmas, setTurmas] = useState([])
    const [disciplinaEditando, setDisciplinaEditando] = useState(null)

    async function carregarDados() {
        try {
            const dados = await buscarDisciplinas()
            setDisciplinas(Array.isArray(dados) ? dados : [])
        } catch (error) {
            console.log("Erro ao buscar disciplinas:", error)
        }
    }

    async function buscarUser() {
        try {
            const dados = await buscarUsuarios()
            setUsuarios(Array.isArray(dados) ? dados : [])
        } catch (error) {
            console.log("Erro ao buscar usuários:", error)
        }
    }

    async function buscarTurma() {
        try {
            const dados = await buscarTurmas()
            setTurmas(Array.isArray(dados) ? dados : [])
        } catch (error) {
            console.log("Erro ao buscar turmas:", error)
        }
    }

    useEffect(() => {
        carregarDados()
        buscarUser()
        buscarTurma()
    }, [])

    function limparFormulario() {
        setNome("")
        setCargaHoraria("")
        setDataInicio("")
        setDataFim("")
        setIdTurma("")
        setIdInstrutor("")
        setDisciplinaEditando(null)
    }

    async function adicionarDados(event) {
        event.preventDefault()

        if (dataFim < dataInicio) {
            alert("A data final não pode ser anterior à data inicial.")
            return
        }

        const novaDisciplina = {
            nome,
            carga_horaria: Number(cargaHoraria),
            data_inicio: dataInicio,
            data_fim: dataFim,
            id_turma: Number(idTurma),
            id_instrutor: Number(idInstrutor)
        }

        try {
            let resposta

            if (disciplinaEditando) {
                resposta = await atualizarDisciplinas(
                    disciplinaEditando.id_disciplina,
                    novaDisciplina
                )
            } else {
                resposta = await adicionarDisciplinas(novaDisciplina)
            }

            if (!resposta.ok) {
                alert(
                    resposta.dados?.error ||
                    resposta.dados?.message ||
                    "Não foi possível salvar a disciplina."
                )
                return
            }

            alert(
                disciplinaEditando
                    ? "Disciplina atualizada com sucesso!"
                    : "Disciplina cadastrada com sucesso!"
            )

            limparFormulario()
            await carregarDados()

        } catch (error) {
            console.error("Erro ao salvar disciplina:", error)
            alert("Não foi possível salvar a disciplina.")
        }
    }

    function editarDisciplina(disciplina) {
        setDisciplinaEditando(disciplina)
        setNome(disciplina.nome)
        setCargaHoraria(String(disciplina.carga_horaria))
        setDataInicio(disciplina.inicio.split("/").reverse().join("-"))
        setDataFim(disciplina.fim.split("/").reverse().join("-"))
        setIdTurma(String(disciplina.id_turma))
        setIdInstrutor(String(disciplina.id_instrutor))
    }

    async function removerDisciplina(id_disciplina) {
        const confirmar = window.confirm(
            "Deseja realmente excluir esta disciplina?"
        )

        if (!confirmar) return

        try {
            const resposta = await excluirDisciplinas(id_disciplina)

            if (!resposta.ok) {
                alert(
                    resposta.dados?.error ||
                    resposta.dados?.message ||
                    "Não foi possível excluir a disciplina."
                )
                return
            }

            alert("Disciplina excluída com sucesso!")

            if (disciplinaEditando?.id_disciplina === id_disciplina) {
                limparFormulario()
            }

            await carregarDados()

        } catch (error) {
            console.error("Erro ao excluir disciplina:", error)
            alert("Não foi possível excluir a disciplina.")
        }
    }

    const classeInput = "w-full rounded-lg border border-slate-300 bg-slate-50 px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-cyan-600 focus:ring-2 focus:ring-cyan-600/20"

    return (
        <div className="min-h-screen w-full bg-slate-100 p-5 md:p-8">

            {/* Cabeçalho */}
            <div className="mb-7 overflow-hidden rounded-2xl bg-[#0D1B34] p-6 text-white shadow-lg">
                <div className="flex items-center gap-4">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-cyan-700/30 text-3xl">
                        ▤
                    </div>

                    <div>
                        <h1 className="text-2xl font-bold">
                            Gerenciar disciplinas
                        </h1>
                        <p className="mt-1 text-sm text-slate-300">
                            Cadastre, edite e organize as disciplinas das turmas.
                        </p>
                    </div>
                </div>

                <div className="mt-5 flex items-center gap-2 text-sm text-cyan-300">
                    <span className="h-2 w-2 rounded-full bg-cyan-400"></span>
                    {disciplinas.length} disciplina(s) cadastrada(s)
                </div>
            </div>

            {/* Conteúdo */}
            <div className={`mx-auto grid w-full max-w-[1800px] grid-cols-1 items-start gap-6 ${ehInstrutor
                    ? "xl:grid-cols-5"
                    : "max-w-4xl"
                }`}>

                {/* Lista de disciplinas */}
                <section className={ehInstrutor ? "xl:col-span-3" : "w-full"}>
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="text-lg font-bold text-[#0D1B34]">
                                Disciplinas cadastradas
                            </h2>
                            <p className="text-sm text-slate-500">
                                Consulte e gerencie suas disciplinas.
                            </p>
                        </div>
                    </div>

                    {disciplinas.length === 0 ? (
                        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center">
                            <div className="mb-3 text-4xl text-slate-300">▤</div>
                            <p className="font-semibold text-slate-600">
                                Nenhuma disciplina cadastrada
                            </p>
                            <p className="mt-1 text-sm text-slate-400">
                                Utilize o formulário para adicionar uma disciplina.
                            </p>
                        </div>
                    ) : (
                        <div className="flex flex-col gap-4">
                            {disciplinas.map((disciplina) => (
                                <div
                                    key={disciplina.id_disciplina}
                                    className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-cyan-600/50 hover:shadow-md"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-3">
                                        <div>
                                            <span className="text-xs font-semibold uppercase tracking-wider text-cyan-700">
                                                Disciplina #{disciplina.id_disciplina}
                                            </span>

                                            <h3 className="mt-1 text-lg font-bold text-[#0D1B34]">
                                                {disciplina.nome}
                                            </h3>
                                        </div>

                                        <span className="rounded-full bg-cyan-50 px-3 py-1 text-xs font-semibold text-cyan-800">
                                            {disciplina.carga_horaria} horas
                                        </span>
                                    </div>

                                    <div className="mt-4 grid grid-cols-1 gap-3 border-t border-slate-100 pt-4 sm:grid-cols-2">
                                        <div>
                                            <p className="text-xs text-slate-400">
                                                Data inicial
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-slate-700">
                                                {disciplina.inicio}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="text-xs text-slate-400">
                                                Data final
                                            </p>
                                            <p className="mt-1 text-sm font-medium text-slate-700">
                                                {disciplina.fim}
                                            </p>
                                        </div>
                                    </div>

                                    {ehInstrutor && (
                                        <div className="mt-4 flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                onClick={() => editarDisciplina(disciplina)}
                                                className="rounded-lg bg-[#0D1B34] px-4 py-2 text-sm font-semibold text-white transition hover:bg-cyan-800"
                                            >
                                                ✎ Editar
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => removerDisciplina(disciplina.id_disciplina)}
                                                className="rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm font-semibold text-red-700 transition hover:bg-red-100"
                                            >
                                                Excluir
                                            </button>
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                {/* Formulário */}
                {ehInstrutor && (
                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm xl:col-span-2">
                        <div className="bg-[#0D1B34] p-5 text-white">
                            <h2 className="text-lg font-bold">
                                {disciplinaEditando ? "Editar disciplina" : "Nova disciplina"}
                            </h2>

                            <p className="mt-1 text-sm text-slate-300">
                                {disciplinaEditando
                                    ? "Altere as informações da disciplina."
                                    : "Preencha os dados para cadastrar."}
                            </p>
                        </div>

                        <form onSubmit={adicionarDados} className="flex flex-col gap-4 p-5">

                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                                    Nome da disciplina
                                </label>
                                <input
                                    type="text"
                                    value={nome}
                                    onChange={(e) => setNome(e.target.value)}
                                    placeholder="Ex: Desenvolvimento Web"
                                    required
                                    className={classeInput}
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                                    Carga horária
                                </label>
                                <input
                                    type="number"
                                    min="1"
                                    value={cargaHoraria}
                                    onChange={(e) => setCargaHoraria(e.target.value)}
                                    placeholder="Ex: 80"
                                    required
                                    className={classeInput}
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                                    Data inicial
                                </label>
                                <input
                                    type="date"
                                    value={dataInicio}
                                    onChange={(e) => setDataInicio(e.target.value)}
                                    required
                                    className={classeInput}
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                                    Data final
                                </label>
                                <input
                                    type="date"
                                    min={dataInicio || undefined}
                                    value={dataFim}
                                    onChange={(e) => setDataFim(e.target.value)}
                                    required
                                    className={classeInput}
                                />
                            </div>

                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                                    Turma
                                </label>
                                <select
                                    value={idTurma}
                                    onChange={(e) => setIdTurma(e.target.value)}
                                    required
                                    className={classeInput}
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

                            <div>
                                <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                                    Instrutor responsável
                                </label>
                                <select
                                    value={idInstrutor}
                                    onChange={(e) => setIdInstrutor(e.target.value)}
                                    required
                                    className={classeInput}
                                >
                                    <option value="">Selecione um instrutor</option>

                                    {usuarios
                                        .filter((usuario) => usuario.perfil === "instrutor")
                                        .map((usuario) => (
                                            <option
                                                key={usuario.id_usuario}
                                                value={usuario.id_usuario}
                                            >
                                                {usuario.nome}
                                            </option>
                                        ))}
                                </select>
                            </div>

                            <div className="mt-2 flex flex-col gap-2">
                                <button
                                    type="submit"
                                    className="w-full rounded-lg bg-[#0D1B34] px-4 py-3 text-sm font-bold text-white transition hover:bg-cyan-800"
                                >
                                    {disciplinaEditando
                                        ? "Salvar alterações"
                                        : "+ Cadastrar disciplina"}
                                </button>

                                {disciplinaEditando && (
                                    <button
                                        type="button"
                                        onClick={limparFormulario}
                                        className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
                                    >
                                        Cancelar edição
                                    </button>
                                )}
                            </div>
                        </form>
                    </section>
                )}
            </div>
        </div>
    )
}
