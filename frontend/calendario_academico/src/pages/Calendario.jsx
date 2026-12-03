import { useEffect, useState } from "react"
import { buscarCalendarios, buscarEventos, atualizarEvento } from "../Utils"
import FormularioEvento from "../components/FormularioEvento"
export default function Calendario() {
    const usuarioLogado = JSON.parse(localStorage.getItem("UsuarioLogado"))
    const perfil = usuarioLogado?.usuario?.perfil?.toLowerCase()
    const ehInstrutor = perfil === "instrutor"
    const [calendario, setCalendario] = useState([]);
    const [eventos, setEventos] = useState([]);
    const [loading, setLoading] = useState(false);
    const [semanaAtual, setSemanaAtual] = useState(new Date())
    const [diaSelecionado, setDiaSelecionado] = useState(null)
    const [horarioSelecionado, setHorarioSelecionado] = useState(null)
    const [mostrarFormulario, setMostrarFormulario] = useState(false)
    const [calendarioSelecionado, setCalendarioSelecionado] = useState(null)
    const [eventoSelecionado, setEventoSelecionado] = useState(null)

    const horarios = [
        "08:00",
        "09:00",
        "10:00",
        "11:00",
        "12:00",
        "13:00",
        "14:00",
        "15:00",
        "16:00",
        "17:00"
    ]

    const dias = [
        { nome: "SEG", numero: 1 },
        { nome: "TER", numero: 2 },
        { nome: "QUA", numero: 3 },
        { nome: "QUI", numero: 4 },
        { nome: "SEX", numero: 5 }
    ]

    function eventoDoDia(evento, dia) {
        return descobrirDia(evento.inicio) === dia
    }

    function pegarHorario(data) {
        const partes = data.split(' ')
        return partes[1]
    }

    function horarioParaMinutos(horario) {
        const [hora, minuto] = horario.split(":").map(Number)

        return hora * 60 + minuto
    }

    function descobrirDia(data) {
        const [dataParte] = data.split(' ')
        const [dia, mes, ano] = dataParte.split('/')

        const dataEvento = new Date(
            ano,
            mes - 1,
            dia
        )

        return dataEvento.getDay()
    }

    function pegarSegundaDaSemana(data) {
        const dataCopia = new Date(data)
        const diaSemana = dataCopia.getDay()

        const diferenca = diaSemana === 0 ? -6 : 1 - diaSemana

        dataCopia.setDate(dataCopia.getDate() + diferenca)

        return dataCopia
    }

    function formatarData(data) {
        return data.toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "2-digit"
        })
    }

    function formatarMesAno(data) {
        return data.toLocaleDateString("pt-BR", {
            month: "long",
            year: "numeric"
        })
    }

    function mudarSemana(direcao) {
        const novaSemana = new Date(semanaAtual)

        novaSemana.setDate(
            novaSemana.getDate() + (direcao * 7)
        )

        setSemanaAtual(novaSemana)
    }

    function eventoNaSemana(evento) {
        const [dataParte] = evento.inicio.split(" ")

        const [dia, mes, ano] = dataParte.split("/")

        const dataEvento = new Date(
            ano,
            mes - 1,
            dia
        )

        dataEvento.setHours(0, 0, 0, 0)

        const segunda = pegarSegundaDaSemana(semanaAtual)
        segunda.setHours(0, 0, 0, 0)

        const sexta = new Date(segunda)
        sexta.setDate(segunda.getDate() + 4)
        sexta.setHours(23, 59, 59, 999)

        return dataEvento >= segunda && dataEvento <= sexta
    }

    async function atualizarEventos() {
        const dadosEventos = await buscarEventos()

        console.log("Resposta de buscarEventos:", dadosEventos)
        console.log("É um array?", Array.isArray(dadosEventos))

        if (Array.isArray(dadosEventos)) {
            setEventos(dadosEventos)
        } else if (Array.isArray(dadosEventos?.eventos)) {
            setEventos(dadosEventos.eventos)
        } else {
            console.error("A API não retornou uma lista de eventos:", dadosEventos)
            setEventos([])
        }
    }

    useEffect(() => {

        async function carregarDados() {
            setLoading(true);

            const dadosCalendarios = await buscarCalendarios()

            setCalendario(dadosCalendarios)
            setCalendarioSelecionado(dadosCalendarios[0])

            await atualizarEventos()

            setLoading(false)

        }
        carregarDados()
    }, [])


    if (loading) {
        return (
            <div className="flex flex-col justify-center items-center w-full min-h-screen gap-2">
                <img
                    src="https://cdn.pixabay.com/animation/2023/11/30/10/11/10-11-02-622_512.gif" alt="carregando" className="w-16 h-16"
                />
                <p className="select-none">Carregando...</p>
            </div>
        )
    }

    const segunda = pegarSegundaDaSemana(semanaAtual)

    const datasSemana = dias.map((dia, index) => {
        const data = new Date(segunda)

        data.setDate(segunda.getDate() + index)

        return data
    })

    const eventosDoCalendario = eventos.filter(
        evento =>
            Number(evento.id_calendario) ===
            Number(calendarioSelecionado?.id_calendario)
    )

    const sexta = datasSemana[4]
    // console.log("Dia selecionado:", diaSelecionado)
    // console.log("Horário selecionado:", horarioSelecionado)
    return (
        <div className="w-full max-w-[1600px] mx-auto p-3 select-none h-screen flex flex-col box-border">
            {ehInstrutor && (
                <div className="mb-3 flex items-center gap-3">
                    <label className="text-sm font-semibold text-gray-700">
                        Selecionar calendário:
                    </label>

                    <select
                        value={calendarioSelecionado?.id_calendario || ""}
                        onChange={(e) => {
                            const selecionado = calendario.find(
                                item =>
                                    Number(item.id_calendario) === Number(e.target.value)
                            )

                            setCalendarioSelecionado(selecionado)
                        }}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"
                    >
                        {calendario.map(item => (
                            <option
                                key={item.id_calendario}
                                value={item.id_calendario}
                            >
                                {item.nome}
                            </option>
                        ))}
                    </select>
                </div>
            )}
            
            {/* CABEÇALHO */}
            <div className="flex items-center justify-between mb-3 shrink-0">

                <button
                    onClick={() => mudarSemana(-1)}
                    className="w-9 h-9 flex items-center justify-center bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-gray-700"
                >
                    &lt;
                </button>

                <h2 className="text-lg font-bold text-gray-800 capitalize">
                    Semana de {formatarData(segunda)} - {formatarData(sexta)}
                </h2>

                <button
                    onClick={() => mudarSemana(1)}
                    className="w-9 h-9 flex items-center justify-center bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors text-gray-700"
                >
                    &gt;
                </button>

            </div>


            {/* CALENDÁRIO */}
            <div className="flex-1 min-h-0 flex flex-col border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">

                {/* DIAS */}
                <div className="grid grid-cols-[64px_repeat(5,minmax(0,1fr))] bg-gray-50 shrink-0">

                    <div className="px-2 py-2 border-r border-b text-xs font-semibold text-gray-500 flex items-center justify-center">
                        Horário
                    </div>

                    {dias.map((dia, index) => (
                        <div
                            key={dia.numero}
                            className="px-2 py-2 border-r border-b text-center last:border-r-0"
                        >
                            <p className="text-xs text-gray-500 leading-tight">
                                {dia.nome}
                            </p>

                            <p className="font-bold text-sm leading-tight">
                                {datasSemana[index].getDate()}
                            </p>
                        </div>
                    ))}

                </div>


                <div className="flex-1 min-h-0 grid grid-cols-[64px_repeat(5,minmax(0,1fr))]">

                    {/* HORÁRIOS */}
                    <div className="relative flex flex-col min-h-0">

                        {horarios.map((horario, index) => (
                            <div
                                key={horario}
                                className="flex-1 min-h-0 border-r border-b px-2 pt-1 text-xs text-gray-500 text-center"
                            >
                                {horario}
                            </div>
                        ))}

                    </div>


                    {/* DIAS */}
                    {dias.map((dia, index) => (

                        <div
                            key={dia.numero}
                            className="relative h-full min-h-0 border-r border-b last:border-r-0"
                        >

                            {/* LINHAS DOS HORÁRIOS */}
                            {horarios.map((horario, indexHorario) => (
                                <div
                                    key={horario}
                                    className="absolute left-0 right-0 border-b border-gray-200 hover:bg-gray-50 cursor-pointer transition-colors"
                                    style={{
                                        top: `${(indexHorario * 100) / horarios.length}%`,
                                        height: `${100 / horarios.length}%`
                                    }}
                                    onClick={() => {
                                        if (!ehInstrutor) return

                                        setDiaSelecionado({
                                            ...dia,
                                            data: datasSemana[index]
                                        })
                                        setHorarioSelecionado(horario)
                                        setEventoSelecionado(null)
                                        setMostrarFormulario(true)
                                    }}
                                />
                            ))}


                            {/* EVENTOS */}
                            {eventosDoCalendario
                                .filter(evento => eventoDoDia(evento, dia.numero))
                                .filter(evento => eventoNaSemana(evento))
                                .map(evento => {

                                    const inicio = pegarHorario(evento.inicio)
                                    const fim = pegarHorario(evento.fim)

                                    const horaInicio = horarioParaMinutos(inicio)
                                    const horaFim = horarioParaMinutos(fim)

                                    const horaBase = horarioParaMinutos("08:00")

                                    // posição e altura em % da coluna (cabe em qualquer tela)
                                    const totalMinutos = horarios.length * 60

                                    const top =
                                        ((horaInicio - horaBase) / totalMinutos) * 100

                                    const altura = 100 / horarios.length



                                    const eventosDoMesmoHorario = eventosDoCalendario.filter(outroEvento => {

                                        if (!eventoDoDia(outroEvento, dia.numero)) {
                                            return false
                                        }

                                        if (!eventoNaSemana(outroEvento)) {
                                            return false
                                        }

                                        const outroInicio =
                                            pegarHorario(outroEvento.inicio)

                                        const outroFim =
                                            pegarHorario(outroEvento.fim)

                                        const outroInicioMinutos =
                                            horarioParaMinutos(outroInicio)

                                        const outroFimMinutos =
                                            horarioParaMinutos(outroFim)

                                        return (
                                            horaInicio < outroFimMinutos &&
                                            horaFim > outroInicioMinutos
                                        )
                                    })


                                    const indice =
                                        eventosDoMesmoHorario.findIndex(
                                            outroEvento =>
                                                outroEvento.id_evento === evento.id_evento
                                        )


                                    const espaco = 2

                                    const largura =
                                        100 / eventosDoMesmoHorario.length - espaco

                                    const esquerda =
                                        indice * (100 / eventosDoMesmoHorario.length) + espaco / 2


                                    return (
                                        <div
                                            key={evento.id_evento}
                                            className={
                                                evento.bloqueado
                                                    ? "z-10 absolute rounded-md bg-neutral-200 border-l-4 border-neutral-500 px-1.5 py-1 overflow-hidden cursor-not-allowed shadow-sm"
                                                    : "z-10 absolute rounded-md bg-blue-100 border-l-4 border-blue-500 px-1.5 py-1 overflow-hidden cursor-pointer hover:bg-blue-200 transition-colors shadow-sm"
                                            }
                                            style={{
                                                top: `${top}%`,
                                                height: `calc(${altura}% - 2px)`,
                                                width: `${largura}%`,
                                                left: `${esquerda}%`
                                            }}
                                            onClick={(e) => {
                                                e.stopPropagation()

                                                if (evento.bloqueado || !ehInstrutor) {
                                                    // alert("Este evento está bloqueado e não pode ser alterado.")
                                                    return
                                                }

                                                setEventoSelecionado(evento)
                                                setMostrarFormulario(true)
                                            }}
                                            onDoubleClick={async (e) => {
                                                e.stopPropagation()

                                                if (!evento.bloqueado) return

                                                const converterData = (data) => {
                                                    const [dia, mes, ano, hora] = data.split(/[/ ]/)

                                                    return `${ano}-${mes}-${dia} ${hora}:00`
                                                }

                                                const dadosEvento = {
                                                    titulo: evento.titulo,
                                                    tipo: evento.tipo,
                                                    inicio: converterData(evento.inicio),
                                                    fim: converterData(evento.fim),
                                                    id_calendario: evento.id_calendario,
                                                    id_disciplina: evento.id_disciplina,
                                                    bloqueado: false
                                                }

                                                console.log("Dados enviados:", dadosEvento)

                                                const resposta = await atualizarEvento(evento.id_evento, dadosEvento)

                                                console.log("Resposta da API:", resposta)

                                                if (resposta.ok) {
                                                    await atualizarEventos()
                                                } else {
                                                    alert(resposta.dados?.message || "Erro ao desbloquear evento")
                                                }
                                            }}
                                        >

                                            <p className={evento.bloqueado ? "font-semibold text-neutral-600 text-xs leading-tight truncate" : "font-semibold text-blue-900 text-xs leading-tight truncate"}>
                                                {evento.titulo}  {evento.bloqueado && (
                                                    <span title="Evento bloqueado">
                                                        -🔒
                                                    </span>
                                                )}
                                            </p>

                                            <p className={evento.bloqueado ? "text-[11px] leading-tight text-neutral-600" : "font-semibold text-blue-900 text-[11px] leading-tight"}>
                                                {inicio} - {fim}
                                            </p>

                                            {evento.nome_disciplina && (
                                                <p className="text-[11px] leading-tight text-gray-600 truncate">
                                                    {evento.nome_disciplina}
                                                </p>
                                            )}

                                        </div>
                                    )
                                })}

                        </div>

                    ))}

                </div>
            </div>



            {ehInstrutor && mostrarFormulario && (
                <FormularioEvento
                    dia={diaSelecionado}
                    horario={horarioSelecionado}
                    calendario={calendarioSelecionado}
                    atualizarEventos={atualizarEventos}
                    evento={eventoSelecionado}
                    fechar={() => setMostrarFormulario(false)}
                />
            )}
        </div>
    )
}