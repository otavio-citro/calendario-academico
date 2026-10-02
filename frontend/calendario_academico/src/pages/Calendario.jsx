import { useEffect, useState } from "react"
import { buscarCalendarios, buscarEventos } from "../Utils"
export default function Calendario() {
    const [calendario, setCalendario] = useState([])
    const [eventos, setEventos] = useState([])
    const [loading, setLoading] = useState(false);

    

    useEffect(() => {

        async function carregarDados() {
            setLoading(true);

            const dadosCalendarios = await buscarCalendarios()
            const dadosEventos = await buscarEventos()

            setCalendario(dadosCalendarios)
            setEventos(dadosEventos)

            dadosEventos.forEach(evento => {
            console.log(
                evento.titulo,
                "→ dia:",
                descobrirDia(evento.inicio)
            )
        })

            setLoading(false)
        }
        carregarDados()
    }, [])
    
    // console.log('Calendarios:', calendario);
    // console.log('eventos:', eventos);
    
    function pegarHorario(data) {
    const partes = data.split(' ')
    return partes[1]
}

    if (loading) {
        return (
            <div>
                <img src="https://cdn.pixabay.com/animation/2023/01/23/03/21/03-21-33-590_512.gif" alt="livro abrindo" />
                <p>Carregando...</p>
            </div>
    )
    }

    function descobrirDia(data) {
        const [dia, mes, anoHora] = data.split('/')
        const [ano, hora] = anoHora.split(' ')

        const dataEvento = new Date(
            ano,
            mes -1,
            dia
        )
        return dataEvento.getDay()
    }

    

    return (
           <div className="w-full max-w-7xl mx-auto p-4">

            {/* CABEÇALHO */}
            <div className="flex items-center justify-between mb-4">

                <button className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200">
                    &lt;
                </button>

                <h2 className="text-xl font-bold text-gray-800">
                    Semana de 14 - 18 Abril 2025
                </h2>

                <button className="px-4 py-2 bg-gray-100 rounded-lg hover:bg-gray-200">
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

                    <div className="p-4 border-r border-b text-center">
                        <p className="text-sm text-gray-500">SEG</p>
                        <p className="font-bold">14</p>
                    </div>

                    <div className="p-4 border-r border-b text-center">
                        <p className="text-sm text-gray-500">TER</p>
                        <p className="font-bold">15</p>
                    </div>

                    <div className="p-4 border-r border-b text-center">
                        <p className="text-sm text-gray-500">QUA</p>
                        <p className="font-bold">16</p>
                    </div>

                    <div className="p-4 border-r border-b text-center">
                        <p className="text-sm text-gray-500">QUI</p>
                        <p className="font-bold">17</p>
                    </div>

                    <div className="p-4 border-b text-center">
                        <p className="text-sm text-gray-500">SEX</p>
                        <p className="font-bold">18</p>
                    </div>

                </div>


                {/* 08:00 */}
                <div className="grid grid-cols-6 min-h-24">

                    <div className="p-3 border-r border-b text-sm text-gray-500">
                        08:00
                    </div>

                    {/* SEG */}
                    <div className="border-r border-b p-1">
                        <div className="h-full rounded-lg bg-blue-100 border-l-4 border-blue-500 p-3">

                            <p className="font-semibold text-blue-900">
                                Circuitos Elétricos
                            </p>

                            <p className="text-xs text-blue-700 mt-1">
                                08:00 - 10:00
                            </p>

                        </div>
                    </div>

                    {/* TER */}
                    <div className="border-r border-b">
                    </div>

                    {/* QUA */}
                    <div className="border-r border-b p-1">
                        <div className="h-full rounded-lg bg-green-100 border-l-4 border-green-500 p-3">

                            <p className="font-semibold text-green-900">
                                Metrologia
                            </p>

                            <p className="text-xs text-green-700 mt-1">
                                08:00 - 10:00
                            </p>

                        </div>
                    </div>

                    {/* QUI */}
                    <div className="border-r border-b">
                    </div>

                    {/* SEX */}
                    <div className="border-b p-1">
                        <div className="h-full rounded-lg bg-yellow-100 border-l-4 border-yellow-500 p-3">

                            <p className="font-semibold text-yellow-900">
                                Projeto Engenharia
                            </p>

                            <p className="text-xs text-yellow-700 mt-1">
                                08:00 - 09:00
                            </p>

                        </div>
                    </div>

                </div>


                {/* 09:00 */}
                <div className="grid grid-cols-6 min-h-24">

                    <div className="p-3 border-r border-b text-sm text-gray-500">
                        09:00
                    </div>

                    <div className="border-r border-b"></div>
                    <div className="border-r border-b"></div>
                    <div className="border-r border-b"></div>
                    <div className="border-r border-b"></div>
                    <div className="border-b"></div>

                </div>


                {/* 10:00 */}
                <div className="grid grid-cols-6 min-h-24">

                    <div className="p-3 border-r border-b text-sm text-gray-500">
                        10:00
                    </div>

                    <div className="border-r border-b"></div>
                    <div className="border-r border-b"></div>
                    <div className="border-r border-b"></div>
                    <div className="border-r border-b"></div>
                    <div className="border-b"></div>

                </div>


                {/* 11:00 */}
                <div className="grid grid-cols-6 min-h-24">

                    <div className="p-3 border-r border-b text-sm text-gray-500">
                        11:00
                    </div>

                    <div className="border-r border-b"></div>
                    <div className="border-r border-b"></div>
                    <div className="border-r border-b"></div>
                    <div className="border-r border-b"></div>
                    <div className="border-b"></div>

                </div>

            </div>

        </div>
    )
}