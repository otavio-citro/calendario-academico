
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'

export default function Sidebar() {
    const navigate = useNavigate()

    const [calendariosAberto, setCalendariosAberto] = useState(true)
    const [selecionado, setSelecionado] = useState('painel')

    const usuarioLogado = JSON.parse(
        localStorage.getItem('UsuarioLogado') || '{}'
    )

    const perfil = usuarioLogado?.usuario?.perfil?.toLowerCase()
    const ehInstrutor = perfil === 'instrutor'

    const itens = [
        { id: 'disciplinas', nome: 'Disciplinas', icone: '▤', rota: '/disciplinas' },

        ...(ehInstrutor ? [
            { id: 'gerenciar-turmas', nome: 'Gerenciar turmas', icone: '▦', rota: '/gerenciar-turmas' },
            { id: 'aprendizes', nome: 'Aprendizes e participantes', icone: '♟', rota: '/aprendizes' },
            { id: 'disponibilidade', nome: 'Disponibilidade', icone: '◷', rota: '/disponibilidade' },
            { id: 'relatorios', nome: 'Relatórios', icone: '▥', rota: '/relatorios' },
        ] : [])
    ]

    function navegar(id, rota) {
        setSelecionado(id)
        if (rota) navigate(rota)
    }

    const classeItem = (id) =>
        `flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm transition ${
            selecionado === id
                ? 'bg-cyan-800/50 text-white'
                : 'text-slate-300 hover:bg-white/10 hover:text-white'
        }`

    return (
        <aside className="flex w-full flex-col bg-[#0D1B34] px-2 py-4 text-white">

            <nav className="flex flex-col gap-1">

                <button
                    onClick={() => navegar('painel', '/')}
                    className={classeItem('painel')}
                >
                    <span className="text-lg">▦</span>
                    <span>Painel</span>
                </button>

                <button
                    onClick={() => setCalendariosAberto(!calendariosAberto)}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                    <span className="text-lg">▣</span>
                    <span className="flex-1 text-left">Calendários</span>
                    <span>{calendariosAberto ? '⌄' : '›'}</span>
                </button>

                {calendariosAberto && (
                    <div className="ml-3 flex flex-col gap-1 border-l border-white/10 pl-2">

                        <button
                            onClick={() => navegar('meu-calendario', '/')}
                            className={classeItem('meu-calendario')}
                        >
                            <span>♟</span>
                            <span>Meu calendário</span>
                        </button>

                        <button
                            onClick={() => navegar('calendario-turma', '/calendario-turma')}
                            className={classeItem('calendario-turma')}
                        >
                            <span>♟</span>
                            <span>Calendário da turma</span>
                        </button>

                        {ehInstrutor && (
                            <>
                                <button
                                    onClick={() => navegar('calendario-aluno', '/calendario-aluno')}
                                    className={classeItem('calendario-aluno')}
                                >
                                    <span>♟</span>
                                    <span>Calendário do aluno</span>
                                </button>

                                <button
                                    onClick={() => navegar('gerenciar-calendarios', '/gerenciar-calendarios')}
                                    className={classeItem('gerenciar-calendarios')}
                                >
                                    <span>⚙</span>
                                    <span>Gerenciar calendários</span>
                                </button>
                            </>
                        )}

                    </div>
                )}

                <div className="my-2 border-t border-white/10" />

                {itens.map((item) => (
                    <button
                        key={item.id}
                        onClick={() => navegar(item.id, item.rota)}
                        className={classeItem(item.id)}
                    >
                        <span className="w-5 text-center text-lg">{item.icone}</span>
                        <span>{item.nome}</span>
                    </button>
                ))}

            </nav>
        </aside>
    )
}
