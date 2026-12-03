
import { useEffect, useState } from 'react'
import {
    buscarDisponibilidade,
    adicionarDisponibilidade,
    atualizarDisponibilidade,
    excluirDisponibilidade
} from '../Utils'

const diasSemana = [
    { valor: 'segunda', nome: 'Segunda-feira' },
    { valor: 'terca', nome: 'Terça-feira' },
    { valor: 'quarta', nome: 'Quarta-feira' },
    { valor: 'quinta', nome: 'Quinta-feira' },
    { valor: 'sexta', nome: 'Sexta-feira' },
    { valor: 'sabado', nome: 'Sábado' },
    { valor: 'domingo', nome: 'Domingo' }
]

const formularioInicial = {
    dia_semana: 'segunda',
    horario_inicio: '08:00',
    horario_fim: '12:00'
}

export default function Disponibilidade() {
    const [disponibilidades, setDisponibilidades] = useState([])
    const [formulario, setFormulario] = useState(formularioInicial)
    const [editando, setEditando] = useState(null)
    const [mensagem, setMensagem] = useState('')
    const [carregando, setCarregando] = useState(true)

    async function carregarDisponibilidades() {
        setCarregando(true)

        const resposta = await buscarDisponibilidade()

        if (resposta.ok) {
            setDisponibilidades(resposta.dados)
        } else {
            setMensagem(resposta.dados.error || 'Erro ao carregar disponibilidades')
        }

        setCarregando(false)
    }

    useEffect(() => {
        carregarDisponibilidades()
    }, [])

    function alterarCampo(campo, valor) {
        setFormulario(prev => ({
            ...prev,
            [campo]: valor
        }))
    }

    async function salvarDisponibilidade(e) {
        e.preventDefault()
        setMensagem('')

        if (formulario.horario_fim <= formulario.horario_inicio) {
            setMensagem('O horário final deve ser maior que o inicial')
            return
        }

        const resposta = editando
            ? await atualizarDisponibilidade(editando, {
                ...formulario,
                ativo: disponibilidades.find(d => d.id_disponibilidade === editando)?.ativo ?? true
            })
            : await adicionarDisponibilidade(formulario)

        if (resposta.ok) {
            setMensagem(editando
                ? 'Disponibilidade atualizada com sucesso!'
                : 'Disponibilidade cadastrada com sucesso!')

            setFormulario(formularioInicial)
            setEditando(null)
            await carregarDisponibilidades()
        } else {
            setMensagem(resposta.dados.error || 'Erro ao salvar disponibilidade')
        }
    }

    function editarDisponibilidade(item) {
        setFormulario({
            dia_semana: item.dia_semana,
            horario_inicio: item.horario_inicio,
            horario_fim: item.horario_fim
        })

        setEditando(item.id_disponibilidade)
        setMensagem('')
    }

    async function alternarAtivo(item) {
        const resposta = await atualizarDisponibilidade(item.id_disponibilidade, {
            dia_semana: item.dia_semana,
            horario_inicio: item.horario_inicio,
            horario_fim: item.horario_fim,
            ativo: !item.ativo
        })

        if (resposta.ok) {
            setMensagem('Disponibilidade atualizada!')
            await carregarDisponibilidades()
        } else {
            setMensagem(resposta.dados.error || 'Erro ao atualizar disponibilidade')
        }
    }

    async function removerDisponibilidade(id) {
        if (!window.confirm('Deseja realmente excluir esta disponibilidade?')) {
            return
        }

        const resposta = await excluirDisponibilidade(id)

        if (resposta.ok) {
            setMensagem('Disponibilidade excluída com sucesso!')
            await carregarDisponibilidades()
        } else {
            setMensagem(resposta.dados.error || 'Erro ao excluir disponibilidade')
        }
    }

    return (
        <div className="min-h-screen bg-slate-100 p-4 md:p-8">
            <div className="mx-auto max-w-6xl">

                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-[#0D1B34]">
                        Minha disponibilidade
                    </h1>

                    <p className="mt-2 text-slate-600">
                        Cadastre os dias e horários em que você está disponível para ministrar aulas.
                    </p>
                </div>

                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">

                    <form
                        onSubmit={salvarDisponibilidade}
                        className="rounded-xl bg-white p-6 shadow-md lg:col-span-1"
                    >
                        <h2 className="mb-5 text-xl font-bold text-[#0D1B34]">
                            {editando ? 'Editar horário' : 'Novo horário'}
                        </h2>

                        <div className="mb-4">
                            <label className="mb-2 block font-medium text-slate-700">
                                Dia da semana
                            </label>

                            <select
                                value={formulario.dia_semana}
                                onChange={e => alterarCampo('dia_semana', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-cyan-500"
                            >
                                {diasSemana.map(dia => (
                                    <option key={dia.valor} value={dia.valor}>
                                        {dia.nome}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="mb-4">
                            <label className="mb-2 block font-medium text-slate-700">
                                Horário inicial
                            </label>

                            <input
                                type="time"
                                required
                                value={formulario.horario_inicio}
                                onChange={e => alterarCampo('horario_inicio', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-cyan-500"
                            />
                        </div>

                        <div className="mb-5">
                            <label className="mb-2 block font-medium text-slate-700">
                                Horário final
                            </label>

                            <input
                                type="time"
                                required
                                value={formulario.horario_fim}
                                onChange={e => alterarCampo('horario_fim', e.target.value)}
                                className="w-full rounded-lg border border-slate-300 p-3 outline-none focus:border-cyan-500"
                            />
                        </div>

                        <button
                            type="submit"
                            className="w-full rounded-lg bg-[#0D1B34] px-4 py-3 font-semibold text-white transition hover:bg-cyan-700"
                        >
                            {editando ? 'Salvar alterações' : 'Cadastrar horário'}
                        </button>

                        {editando && (
                            <button
                                type="button"
                                onClick={() => {
                                    setFormulario(formularioInicial)
                                    setEditando(null)
                                }}
                                className="mt-2 w-full rounded-lg border border-slate-300 px-4 py-3 font-semibold text-slate-600 hover:bg-slate-100"
                            >
                                Cancelar edição
                            </button>
                        )}
                    </form>

                    <section className="rounded-xl bg-white p-6 shadow-md lg:col-span-2">
                        <h2 className="mb-5 text-xl font-bold text-[#0D1B34]">
                            Horários cadastrados
                        </h2>

                        {carregando ? (
                            <p className="text-slate-500">Carregando horários...</p>
                        ) : disponibilidades.length === 0 ? (
                            <p className="rounded-lg bg-slate-50 p-5 text-center text-slate-500">
                                Nenhum horário cadastrado.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {disponibilidades.map(item => (
                                    <div
                                        key={item.id_disponibilidade}
                                        className="flex flex-col justify-between gap-4 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center"
                                    >
                                        <div>
                                            <h3 className="font-bold capitalize text-[#0D1B34]">
                                                {diasSemana.find(d => d.valor === item.dia_semana)?.nome}
                                            </h3>

                                            <p className="mt-1 text-slate-600">
                                                {item.horario_inicio} até {item.horario_fim}
                                            </p>

                                            <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-semibold ${
                                                item.ativo
                                                    ? 'bg-green-100 text-green-700'
                                                    : 'bg-slate-200 text-slate-600'
                                            }`}>
                                                {item.ativo ? 'Ativo' : 'Inativo'}
                                            </span>
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                onClick={() => editarDisponibilidade(item)}
                                                className="rounded-lg bg-cyan-100 px-3 py-2 text-sm font-semibold text-cyan-800 hover:bg-cyan-200"
                                            >
                                                Editar
                                            </button>

                                            <button
                                                onClick={() => alternarAtivo(item)}
                                                className="rounded-lg bg-amber-100 px-3 py-2 text-sm font-semibold text-amber-800 hover:bg-amber-200"
                                            >
                                                {item.ativo ? 'Desativar' : 'Ativar'}
                                            </button>

                                            <button
                                                onClick={() => removerDisponibilidade(item.id_disponibilidade)}
                                                className="rounded-lg bg-red-100 px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-200"
                                            >
                                                Excluir
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </section>

                </div>

                {mensagem && (
                    <div className="mt-5 rounded-lg bg-white p-4 text-center font-medium text-[#0D1B34] shadow">
                        {mensagem}
                    </div>
                )}

            </div>
        </div>
    )
}
