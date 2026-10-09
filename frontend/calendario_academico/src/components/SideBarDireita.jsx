
export default function SideBarDireita() {
    const disciplinas = [
        { nome: 'Informática', realizadas: 32, total: 60, cor: 'bg-sky-500' },
        { nome: 'Matemática', realizadas: 18, total: 60, cor: 'bg-green-500' },
        { nome: 'Inglês', realizadas: 12, total: 60, cor: 'bg-orange-400' },
        { nome: 'Projetos', realizadas: 20, total: 60, cor: 'bg-violet-500' },
    ]

    const legenda = [
        { nome: 'Aula', cor: 'bg-sky-400' },
        { nome: 'Reunião', cor: 'bg-orange-300' },
        { nome: 'Evento acadêmico', cor: 'bg-violet-400' },
        { nome: 'Bloqueado', cor: 'bg-red-400' },
        { nome: 'Evento pessoal', cor: 'bg-green-400' },
        { nome: 'Reposição', cor: 'bg-teal-400' },
    ]

    return (
        <aside className="flex flex-col gap-4">

            {/* Carga horária */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="mb-5 text-sm font-bold text-slate-800">
                    Carga horária das disciplinas
                </h2>

                <div className="flex flex-col gap-5">
                    {disciplinas.map((disciplina) => {
                        const porcentagem = Math.min(
                            100,
                            (disciplina.realizadas / disciplina.total) * 100
                        )

                        return (
                            <div key={disciplina.nome}>
                                <div className="mb-2 flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className={`h-2.5 w-2.5 rounded-full ${disciplina.cor}`} />
                                        <span className="text-xs font-medium text-slate-700">
                                            {disciplina.nome}
                                        </span>
                                    </div>

                                    <span className="text-xs text-slate-500">
                                        {disciplina.realizadas}h / {disciplina.total}h
                                    </span>
                                </div>

                                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                    <div
                                        className={`h-full rounded-full ${disciplina.cor}`}
                                        style={{ width: `${porcentagem}%` }}
                                    />
                                </div>
                            </div>
                        )
                    })}
                </div>

                <button
                    type="button"
                    className="mt-5 text-xs font-medium text-cyan-700 hover:text-cyan-900"
                    onClick={() => alert('Conecte este botão à tela de disciplinas.')}
                >
                    Ver todas as disciplinas →
                </button>
            </section>

            {/* Próximos eventos */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-sm font-bold text-slate-800">
                    Próximos eventos
                </h2>

                <p className="text-sm text-slate-500">
                    Os próximos eventos serão exibidos aqui quando conectarmos
                    este painel ao calendário.
                </p>
            </section>

            {/* Legenda */}
            <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <h2 className="mb-4 text-sm font-bold text-slate-800">
                    Legenda
                </h2>

                <div className="grid grid-cols-2 gap-x-3 gap-y-4">
                    {legenda.map((item) => (
                        <div key={item.nome} className="flex items-center gap-2">
                            <span className={`h-4 w-4 shrink-0 rounded ${item.cor}`} />
                            <span className="text-xs text-slate-600">
                                {item.nome}
                            </span>
                        </div>
                    ))}
                </div>
            </section>

        </aside>
    )
}