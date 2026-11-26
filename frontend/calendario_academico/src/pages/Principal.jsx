
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Calendario from './Calendario'
import Sidebar from '../components/SideBar'
import SideBarDireita from '../components/SideBarDireita'
export default function Principal() {
    const navigate = useNavigate()
    const [dadosLogin, setDadosLogin] = useState(null)

    useEffect(() => {
        const usuarioLogado = localStorage.getItem('UsuarioLogado')

        if (usuarioLogado) {
            try {
                setDadosLogin(JSON.parse(usuarioLogado))
            } catch (error) {
                console.error('Erro ao carregar usuário:', error)
            }
        }
    }, [])

    function botaoSair() {
        localStorage.removeItem('UsuarioLogado')
        setDadosLogin(null)
        navigate('/login')
    }

    function botaoCadastrar() {
        navigate('/cadastro')
    }

    const usuario = dadosLogin?.usuario

    return (
        <div className="min-h-screen bg-slate-100 text-slate-800">

            {/* Cabeçalho */}
            <header className="relative z-10 flex min-h-16 flex-wrap items-center justify-between gap-4 bg-[#111A35] px-5 py-3 text-white shadow-md">

                {/* Logo e nome do sistema */}
                <div className="flex items-center gap-5">
                    <span className="text-2xl font-extrabold tracking-tight text-rose-500">
                        SENAI
                    </span>

                    <div className="hidden h-8 w-px bg-white/20 sm:block" />

                    <h1 className="hidden text-lg font-semibold text-slate-100 md:block">
                        Sistema de Calendário Acadêmico
                    </h1>
                </div>

                {/* Usuário e ações */}
                <div className="flex flex-wrap items-center gap-3 sm:gap-5">

                    <div className="text-right">
                        <p className="text-sm font-semibold">
                            {usuario?.nome || 'Usuário'}
                        </p>

                        <p className="text-xs text-slate-400">
                            {usuario?.perfil || ''}
                            {usuario?.email ? ` · ${usuario.email}` : ''}
                        </p>
                    </div>

                    <button
                        onClick={botaoCadastrar}
                        className="rounded-lg border border-white/20 px-3 py-2 text-sm font-medium text-slate-100 transition hover:bg-white/10"
                    >
                        Cadastrar
                    </button>

                    <button
                        onClick={botaoSair}
                        className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700"
                    >
                        Sair
                    </button>
                </div>
            </header>

            {/* Conteúdo principal */}
            <div className="flex min-h-[calc(100vh-64px)] flex-col md:flex-row">

                {/* Menu lateral */}
                <aside className="w-full shrink-0 bg-[#111A35] text-white md:w-60">
                    <Sidebar />
                </aside>

                {/* Calendário */}
                <div className="flex min-w-0 flex-1 gap-4">
                    <main className="min-w-0 flex-1">
                        <Calendario />
                    </main>

                    <aside className="hidden w-72 shrink-0 xl:block">
                        <SideBarDireita />
                    </aside>
                </div>


            </div>
        </div>
    )
}