import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import Calendario from './Calendario'
const Principal = () => {
    const navigate = useNavigate()
    const [dadosLogin, setDadosLogin] = useState(null)

    useEffect(() => {
      async  function buscarUsuario() {
            const UsuarioLogado = await localStorage.getItem('UsuarioLogado')
            if (UsuarioLogado) {
                setDadosLogin(JSON.parse(UsuarioLogado))
            }
        }
        buscarUsuario()
    }, [])

    function botaoSair() {
        localStorage.removeItem('UsuarioLogado')
        setDadosLogin(null)
        navigate('/login')
    }

    function botaoCadastrar(){
        navigate('/cadastro')
    }

    return (
        <div>

            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px', borderBottom: '1px solid #ccc', backgroundColor: '#1a192e' }}>
                <p className='text-lg font-bold text-rose-600'>SENAI</p>
                <p className='text-lg font-normal opacity-50 text-sky-100 '>Sistema de calendário acadêmico</p>
                <p style={{ fontSize: '18px', color: 'white' }}> {dadosLogin?.usuario?.perfil} Usuário: {dadosLogin?.usuario?.nome || ''} ({dadosLogin?.usuario?.email  || ''}) </p>
                <button className='text-sky-100' onClick={botaoSair}>sair</button>
                <button className='text-sky-100' onClick={botaoCadastrar}>Cadastrar</button>
            </div>
            <h2>Principal</h2>
            <Calendario/>
        </div>
    )
}

export default Principal