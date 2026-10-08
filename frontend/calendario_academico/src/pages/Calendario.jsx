import { useEffect, useState } from "react"
import { buscarCalendarios, buscarEventos } from "../Utils"
import FormularioEvento from "../components/FormularioEvento"
export default function Calendario() {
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
        setEventos(dadosEventos)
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
                    src="https://i.giphy.com/wq1I3ILdsvYJub8Rwx.webp" alt="livro abrindo"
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

    const sexta = datasSemana[4]
    // console.log("Dia selecionado:", diaSelecionado)
    // console.log("Horário selecionado:", horarioSelecionado)
    return (
        <div className="w-full max-w-[1600px] mx-auto p-4 select-none">

            {/* CABEÇALHO */}
            <div className="flex items-center justify-between mb-4">

                <button
                    onClick={() => mudarSemana(-1)}
                    className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                    &lt;
                </button>

                <h2 className="text-xl font-bold text-gray-800 capitalize">
                    Semana de {formatarData(segunda)} - {formatarData(sexta)}
                </h2>

                <button
                    onClick={() => mudarSemana(1)}
                    className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200"
                >
                    &gt;
                </button>

            </div>


            {/* CALENDÁRIO */}
            <div className="border border-gray-200 rounded-xl overflow-hidden bg-white shadow-sm">

                {/* DIAS */}
                <div className="grid grid-cols-6 bg-gray-50">

                    <div className="p-4 border-r border-b text-sm font-semibold text-gray-500">
                        Horário
                    </div>

                    {dias.map((dia, index) => (
                        <div
                            key={dia.numero}
                            className="p-4 border-r border-b text-center"
                        >
                            <p className="text-sm text-gray-500">
                                {dia.nome}
                            </p>

                            <p className="font-bold">
                                {datasSemana[index].getDate()}
                            </p>
                        </div>
                    ))}

                </div>


                <div className="grid grid-cols-6">

                    {/* HORÁRIOS */}
                    <div className="relative">

                        {horarios.map((horario, index) => (
                            <div
                                key={horario}
                                className="h-24 border-r border-b p-3 text-sm text-gray-500"
                            >
                                {horario}
                            </div>
                        ))}

                    </div>


                    {/* DIAS */}
                    {dias.map((dia, index) => (

                        <div
                            key={dia.numero}
                            className="relative h-[960px] border-r border-b"
                        >

                            {/* LINHAS DOS HORÁRIOS */}
                            {horarios.map((horario, indexHorario) => (
                                <div
                                    key={horario}
                                    className="absolute left-0 right-0 border-b border-gray-200"
                                    style={{
                                        top: `${indexHorario * 96}px`,
                                        height: "96px"
                                    }}
                                    onClick={() => {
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
                            {eventos
                                .filter(evento => eventoDoDia(evento, dia.numero))
                                .filter(evento => eventoNaSemana(evento))
                                .map(evento => {

                                    const inicio = pegarHorario(evento.inicio)
                                    const fim = pegarHorario(evento.fim)

                                    const horaInicio = horarioParaMinutos(inicio)
                                    const horaFim = horarioParaMinutos(fim)

                                    const horaBase = horarioParaMinutos("08:00")

                                    const top =
                                        ((horaInicio - horaBase) / 60) * 96

                                    const altura = 90



                                    const eventosDoMesmoHorario = eventos.filter(outroEvento => {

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
                                                    ? "z-10 absolute rounded-lg bg-neutral-200 border-l-4 border-neutral-500 p-2 overflow-hidden"
                                                    : "z-10 absolute rounded-lg bg-blue-100 border-l-4 border-blue-500 p-2 overflow-hidden"
                                            }
                                            style={{
                                                top: `${top}px`,
                                                height: `${altura}px`,
                                                width: `${largura}%`,
                                                left: `${esquerda}%`
                                            }}
                                            onClick={(e) => {
                                                e.stopPropagation()

                                                if (evento.bloqueado) {
                                                    alert("Este evento está bloqueado e não pode ser alterado.")
                                                    return
                                                }

                                                setEventoSelecionado(evento)
                                                setMostrarFormulario(true)
                                            }}
                                        >

                                            <p className={evento.bloqueado ? "font-semibold text-neutral-600 text-sm leading-tight" : "font-semibold text-blue-900 text-sm leading-tight"}>
                                                {evento.titulo} - {evento.bloqueado && (
                                                    <span title="Evento bloqueado">
                                                        🔒
                                                    </span>
                                                )}
                                            </p>

                                            <p className={evento.bloqueado ? "text-xs text-neutral-600 mt-1" : "font-semibold text-blue-900 text-xs mt-1"}>
                                                {inicio} - {fim}
                                            </p>

                                            {evento.nome_disciplina && (
                                                <p className="text-xs text-gray-600 truncate">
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
            {mostrarFormulario && (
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