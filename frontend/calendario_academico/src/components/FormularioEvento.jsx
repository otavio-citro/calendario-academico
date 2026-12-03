import { useState, useEffect } from "react"
import { enredecoServidor, obterToken, atualizarEvento, excluirEvento, buscarDisciplinas, buscarParticipantes, excluirParticipantes, buscarUsuarios, adicionarParticipante } from "../Utils"


export default function FormularioEvento({ dia, horario, calendario, atualizarEventos, evento, fechar }) {
    const [data, setData] = useState(
        dia?.data
            ? dia.data.toISOString().split("T")[0]
            : ""
    )
    const [horaInicio, setHoraInicio] = useState(horario || "")
    const [horaFim, setHoraFim] = useState(
        calcularHoraFim(horario)
    )
    const [titulo, setTitulo] = useState("")
    const [tipo, setTipo] = useState("AULA")
    const [bloqueado, setBloqueado] = useState(false)
    const [disciplinaSelecionada, setDisciplinaSelecionada] = useState(null)
    const [disciplinas, setDisciplinas] = useState([])
    const [participantes, setParticipantes] = useState([])
    const [usuarios, setUsuarios] = useState([])
    const [usuariosSelecionados, setUsuariosSelecionados] = useState([])

    const usuarioLogado = JSON.parse(
        localStorage.getItem("UsuarioLogado") || "{}"
    )

    const idInstrutorLogado = Number(usuarioLogado?.usuario?.id)

    const disciplinasDoInstrutor = disciplinas.filter(
        (disciplina) =>
            Number(disciplina.id_instrutor) === idInstrutorLogado
    )

    const participantesDoEvento = participantes.filter(
        (p) => Number(p.id_evento) === Number(evento?.id_evento)
    )

    const participantesExibidos = [
        ...participantesDoEvento
            .filter((p) => !usuariosSelecionados.some(
                (id) => Number(id) === Number(p.id_usuario)
            ))
            .map((p) => ({
                id_usuario: Number(p.id_usuario),
                nome: p.nome_usuario ?? p.nome,
                id_participante: p.id_participante,
                salvo: true
            })),
        ...usuariosSelecionados
            .map((id) => {
                const usuario = usuarios.find(
                    (u) => Number(u.id_usuario) === Number(id)
                )

                return usuario
                    ? {
                        id_usuario: Number(usuario.id_usuario),
                        nome: usuario.nome,
                        salvo: participantesDoEvento.some(
                            (p) => Number(p.id_usuario) === Number(id)
                        ),
                        id_participante: participantesDoEvento.find(
                            (p) => Number(p.id_usuario) === Number(id)
                        )?.id_participante
                    }
                    : null
            })
            .filter(Boolean)
    ]

    function calcularHoraFim(hora) {
        if (!hora) return ""

        const [horaNumero, minuto] = hora.split(":").map(Number)

        const novaHora = horaNumero + 1

        return `${String(novaHora).padStart(2, "0")}:${String(minuto).padStart(2, "0")}`
    }

    async function criarEvento() {
        if (!titulo.trim() || !horaInicio.trim() || !data.trim() || !horaFim.trim() || !disciplinaSelecionada) {
            alert("Digite todos os campos para criar um novo evento")
            return
        }

        const token = obterToken()
        const inicio = `${data} ${horaInicio}:00`
        const fim = `${data} ${horaFim}:00`

        const evento = {
            titulo,
            tipo,
            inicio,
            fim,
            id_calendario: calendario.id_calendario,
            id_disciplina: disciplinaSelecionada,
            bloqueado
        }

        try {
            // 1. Cadastrar o evento
            const resposta = await fetch(`${enredecoServidor}/eventos`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`
                },
                body: JSON.stringify(evento)
            })

            const dados = await resposta.json()

            console.log("STATUS:", resposta.status)
            console.log("RESPOSTA:", dados)

            if (!resposta.ok) {
                alert(dados.message || "Não foi possível criar o evento.")
                return
            }

            // 2. Obter o ID do evento recém-criado
            const idEvento = dados.id_evento


            // 3. Vincular os aprendizes selecionados ao evento
            console.log("ID do evento criado:", idEvento);
            console.log("Aprendizes selecionados:", usuariosSelecionados);

            if (!idEvento) {
                alert("O evento foi criado, mas a API não retornou seu ID.");
                return;
            }

            if (usuariosSelecionados.length === 0) {
                console.warn("Nenhum aprendiz foi selecionado.");
            }

            for (const idUsuario of usuariosSelecionados) {
                const resultado = await adicionarParticipante(
                    idUsuario,
                    idEvento
                );

                console.log("Resultado do vínculo:", {
                    idUsuario,
                    idEvento,
                    status: resultado.status,
                    ok: resultado.ok,
                    dados: resultado.dados
                });
                console.log("Mensagem detalhada do erro:", resultado.dados);
                if (!resultado.ok) {
                    alert(
                        "O evento foi criado, mas não foi possível vincular o aprendiz " +
                        idUsuario +
                        ". Confira o Console."
                    );
                    return;
                }
            }

            // 4. Atualizar o calendário
            await atualizarEventos();

            // alert("Evento criado com sucesso!");
            fechar();

        } catch (error) {
            console.error("Erro ao criar evento:", error);
            alert("Ocorreu um erro ao criar o evento.");
        }
    }



    async function editarEvento() {
        if (!titulo.trim() || !horaInicio.trim() || !data.trim() || !horaFim.trim() || !disciplinaSelecionada) {
            alert("Digite todos os campos obrigatórios.");
            return;
        }

        const inicio = `${data} ${horaInicio}:00`;
        const fim = `${data} ${horaFim}:00`;

        const eventoAtualizado = {
            titulo,
            tipo,
            inicio,
            fim,
            id_calendario: calendario.id_calendario,
            id_disciplina: disciplinaSelecionada,
            bloqueado
        };

        try {
            // 1. Atualizar os dados do evento
            const resultadoEdicao = await atualizarEvento(
                evento.id_evento,
                eventoAtualizado
            );

            console.log("Resultado da edição:", resultadoEdicao);

            if (!resultadoEdicao.ok) {
                alert("Não foi possível atualizar o evento.");
                return;
            }

            // 2. Buscar os participantes já cadastrados
            const participantesAtuais = await buscarParticipantes();

            const idsJaVinculados = participantesAtuais
                .filter(p => Number(p.id_evento) === Number(evento.id_evento))
                .map(p => Number(p.id_usuario));

            // 3. Vincular somente os novos aprendizes
            const novosUsuarios = usuariosSelecionados.filter(
                idUsuario => !idsJaVinculados.includes(Number(idUsuario))
            );

            for (const idUsuario of novosUsuarios) {
                const resultado = await adicionarParticipante(
                    idUsuario,
                    evento.id_evento
                );

                console.log("Resultado do vínculo:", {
                    idUsuario,
                    idEvento: evento.id_evento,
                    status: resultado.status,
                    dados: resultado.dados
                });

                if (!resultado.ok) {
                    alert(
                        `O evento foi atualizado, mas não foi possível vincular o aprendiz ${idUsuario}.`
                    );
                    return;
                }
            }

            // 4. Atualizar os dados exibidos
            await atualizarEventos();
            setParticipantes(await buscarParticipantes());

            alert("Evento atualizado com sucesso!");
            fechar();

        } catch (error) {
            console.error("Erro ao editar evento:", error);
            alert("Ocorreu um erro ao atualizar o evento.");
        }
    }



    async function deletarEvento() {

        const confirmar = window.confirm(
            "Tem certeza que deseja excluir este evento?"
        )

        if (!confirmar) {
            return
        }

        const resposta = await excluirEvento(evento.id_evento)

        console.log("STATUS EXCLUSÃO:", resposta.status)
        console.log("RESPOSTA EXCLUSÃO:", resposta.dados)

        if (resposta.ok) {
            await atualizarEventos()
            fechar()
        } else {
            alert(
                resposta.dados?.message ||
                resposta.dados?.error ||
                "Erro ao excluir evento"
            )
        }
    }


    async function removerParticipante(participante) {
        const resposta = await excluirParticipantes(
            participante.id_participante
        )

        if (!resposta.ok) {
            alert("Não foi possível remover o participante.")
            return
        }

        // Remove da lista de participantes carregada do banco
        setParticipantes((anteriores) =>
            anteriores.filter(
                (item) =>
                    item.id_participante !== participante.id_participante
            )
        )

        // Remove também da lista de usuários selecionados
        setUsuariosSelecionados((anteriores) =>
            anteriores.filter(
                (idUsuario) =>
                    Number(idUsuario) !== Number(participante.id_usuario)
            )
        )
    }

    useEffect(() => {
        if (evento) {
            setTitulo(evento.titulo || "")
            setTipo(evento.tipo || "AULA")
            setBloqueado(evento.bloqueado || false)
            setDisciplinaSelecionada(evento.id_disciplina || null)

            if (evento.inicio) {
                const [dataEvento, horaEvento] = evento.inicio.split(" ")

                let dataFormatada = dataEvento

                // Se vier como DD/MM/YYYY, converte para YYYY-MM-DD
                if (dataEvento.includes("/")) {
                    const [dia, mes, ano] = dataEvento.split("/")
                    dataFormatada = `${ano}-${mes}-${dia}`
                }

                setData(dataFormatada)
                setHoraInicio(horaEvento?.slice(0, 5) || "")
            }

            if (evento.fim) {
                const [, horaEvento] = evento.fim.split(" ")
                setHoraFim(horaEvento?.slice(0, 5) || "")
            }

        } else {
            setTitulo("")
            setTipo("AULA")
            setBloqueado(false)

            setData(
                dia?.data
                    ? dia.data.toISOString().split("T")[0]
                    : ""
            )

            setHoraInicio(horario || "")
            setHoraFim(calcularHoraFim(horario))
        }
    }, [evento, dia, horario])

    useEffect(() => {
        async function carregarDisciplinas() {
            const dados = await buscarDisciplinas()
            setDisciplinas(dados)
        }

        carregarDisciplinas()
    }, [])


    useEffect(() => {
        async function carregarParticipantes() {
            const dados = await buscarParticipantes()
            setParticipantes(dados)

            if (evento) {
                const ids = dados
                    .filter(
                        (participante) =>
                            Number(participante.id_evento) ===
                            Number(evento.id_evento)
                    )
                    .map((participante) => Number(participante.id_usuario))

                setUsuariosSelecionados(ids)
            }
        }

        carregarParticipantes()
    }, [evento])


    useEffect(() => {
        async function carregarUsuarios() {
            const dados = await buscarUsuarios()
            setUsuarios(dados)
            console.log("Usuários carregados:", dados)
        }

        carregarUsuarios()
    }, [])



    return (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">

            <div className="bg-[#292a28] text-white w-full max-w-5xl max-h-[90vh] rounded-xl shadow-2xl overflow-hidden flex flex-col">

                {/* CABEÇALHO */}
                <div className="flex items-center justify-between bg-[#17182b] px-6 py-4">

                    <div className="flex items-center gap-3">

                        <div className="w-9 h-9 rounded-lg bg-[#5b1230] flex items-center justify-center">
                            📅
                        </div>

                        <div>
                            <h2 className="font-bold text-base">
                                Novo evento
                            </h2>

                            <p className="text-xs text-gray-400">
                                Instrutor: Carlos Menezes · SENAI CIC
                            </p>
                        </div>

                    </div>

                    <button
                        onClick={fechar}
                        className="w-8 h-8 rounded-md border border-gray-600 text-gray-400 hover:text-white hover:bg-gray-700"
                    >
                        ×
                    </button>

                </div>


                {/* CONTEÚDO */}
                <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-1 md:grid-cols-[1fr_280px]">

                    {/* COLUNA ESQUERDA */}
                    <div className="p-6">

                        <h3 className="text-xs font-bold text-gray-400 mb-3">
                            TIPO DE EVENTO
                        </h3>

                        <div className="grid grid-cols-4 gap-2">

                            <button onClick={() => setTipo("AULA")}
                                className={`border rounded-lg py-4 ${tipo === "AULA"
                                    ? "border-red-400 bg-red-50 text-gray-800"
                                    : "border-gray-600 hover:bg-gray-700"
                                    }`}>
                                <div className="text-lg">📘</div>
                                <div className="text-xs font-semibold">
                                    Aula
                                </div>
                            </button>

                            <button onClick={() => setTipo("EVENTO")}
                                className={`border rounded-lg py-4 ${tipo === "EVENTO"
                                    ? "border-red-400 bg-red-50 text-gray-800"
                                    : "border-gray-600 hover:bg-gray-700"
                                    }`}>
                                <div className="text-lg">🎯</div>
                                <div className="text-xs font-semibold">
                                    Evento
                                </div>
                            </button>

                            <button onClick={() => setTipo("PESSOAL")}
                                className={`border rounded-lg py-4 ${tipo === "PESSOAL"
                                    ? "border-red-400 bg-red-50 text-gray-800"
                                    : "border-gray-600 hover:bg-gray-700"
                                    }`}>
                                <div className="text-lg">👤</div>
                                <div className="text-xs font-semibold">
                                    Pessoal
                                </div>
                            </button>

                            <button onClick={() => setTipo("REPOSICAO")}
                                className={`border rounded-lg py-4 ${tipo === "REPOSICAO"
                                    ? "border-red-400 bg-red-50 text-gray-800"
                                    : "border-gray-600 hover:bg-gray-700"
                                    }`}>
                                <div className="text-lg">🔄</div>
                                <div className="text-xs font-semibold">
                                    Reposição
                                </div>
                            </button>

                        </div>


                        {/* TÍTULO */}
                        <div className="mt-6">

                            <label className="block text-xs font-bold text-gray-400 mb-2">
                                TÍTULO DO EVENTO
                            </label>

                            <input
                                type="text"
                                value={titulo}
                                onChange={(e) => setTitulo(e.target.value)}
                                placeholder="Ex: Aula — Circuitos Elétricos módulo 3"
                                className="w-full bg-[#171717] border border-transparent rounded-lg px-4 py-3 text-sm outline-none focus:border-red-500"
                            />

                        </div>


                        {/* DATA E HORÁRIO */}
                        <div className="mt-5">

                            <label className="block text-xs font-bold text-gray-400 mb-2">
                                DATA E HORÁRIO
                            </label>

                            <div className="grid grid-cols-3 gap-2">

                                <div>
                                    <span className="block text-xs text-gray-400 mb-1">
                                        Data
                                    </span>

                                    <input
                                        type="date"
                                        className="w-full bg-[#171717] rounded-lg px-3 py-3 text-sm"
                                        value={data}
                                        onChange={(e) => setData(e.target.value)}
                                    />
                                </div>

                                <div>
                                    <span className="block text-xs text-gray-400 mb-1">
                                        Início
                                    </span>

                                    <input
                                        type="time"
                                        value={horaInicio}
                                        onChange={(e) => {
                                            const novaHora = e.target.value
                                            setHoraInicio(novaHora)
                                            setHoraFim(calcularHoraFim(novaHora))
                                        }}
                                        className="w-full bg-[#171717] rounded-lg px-3 py-3 text-sm"
                                    />
                                </div>

                                <div>
                                    <span className="block text-xs text-gray-400 mb-1">
                                        Término
                                    </span>

                                    <input
                                        type="time"
                                        value={horaFim}
                                        onChange={(e) => setHoraFim(e.target.value)}
                                        className="w-full bg-[#171717] rounded-lg px-3 py-3 text-sm"
                                    />
                                </div>

                            </div>

                        </div>


                        {/* PARTICIPANTES */}
                        <div className="mt-5">

                            <label className="block text-xs font-bold text-gray-400 mb-2">
                                PARTICIPANTES
                            </label>

                            <div className="border border-gray-600 rounded-lg p-3">

                                <div className="flex flex-wrap gap-2 mb-2">
                                    {participantesExibidos.map((participante) => (
                                        <span
                                            key={participante.id_usuario}
                                            className="bg-gray-700 text-white text-sm px-3 py-1 rounded-full"
                                        >
                                            {participante.nome}  {("")}

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    if (participante.salvo) {
                                                        removerParticipante(participante)
                                                    } else {
                                                        setUsuariosSelecionados((anteriores) =>
                                                            anteriores.filter(
                                                                (id) => Number(id) !== participante.id_usuario
                                                            )
                                                        )
                                                    }
                                                }}
                                                className="text-gray-300 hover:text-red-400"
                                            >
                                                ×
                                            </button>
                                        </span>
                                    ))}
                                </div>



                                <select
                                    value=""
                                    onChange={(e) => {
                                        const idUsuario = Number(e.target.value)

                                        if (!idUsuario) return

                                        console.log("ID selecionado:", idUsuario)

                                        setUsuariosSelecionados((anteriores) => {
                                            if (anteriores.includes(idUsuario)) {
                                                return anteriores
                                            }

                                            return [...anteriores, idUsuario]
                                        })
                                    }}
                                    className="w-full bg-[#30302e] border border-gray-600 rounded-lg p-3 text-sm text-white"
                                >
                                    <option value="">Adicionar aprendiz...</option>


                                    {usuarios
                                        .filter((usuario) => usuario.perfil === "aprendiz")
                                        .filter(
                                            (usuario) =>
                                                !usuariosSelecionados.some(
                                                    (id) => Number(id) === Number(usuario.id_usuario)
                                                )
                                        )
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

                            <p className="text-xs text-gray-500 mt-2">
                                Pode incluir aprendizes de outras turmas
                            </p>

                        </div>


                        {/* OBSERVAÇÕES
                        <div className="mt-5">

                            <label className="block text-xs font-bold text-gray-400 mb-2">
                                OBSERVAÇÕES
                            </label>

                            <textarea
                                rows="3"
                                placeholder="Descrição, local, materiais necessários..."
                                className="w-full bg-[#171717] rounded-lg px-4 py-3 text-sm resize-none outline-none"
                            />

                        </div> */}


                        {/* CONFIGURAÇÕES */}
                        <div className="mt-6">

                            <h3 className="text-xs font-bold text-gray-400 mb-4">
                                CONFIGURAÇÕES
                            </h3>

                            <div className="flex items-center justify-between py-3 border-b border-gray-700">

                                <div>
                                    <p className="text-sm font-semibold">
                                        Bloquear evento
                                    </p>

                                    <p className="text-xs text-gray-500">
                                        Impede reocação sem desbloqueio manual
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={() => setBloqueado(!bloqueado)}
                                    className={`w-10 h-6 rounded-full p-1 transition ${bloqueado
                                        ? "bg-red-500"
                                        : "bg-gray-500"
                                        }`}
                                >
                                    <div
                                        className={`w-4 h-4 bg-white rounded-full transition ${bloqueado
                                            ? "translate-x-4"
                                            : "translate-x-0"
                                            }`}
                                    />
                                </button>

                            </div>


                            {/* <div className="flex items-center justify-between py-3">

                                <div>
                                    <p className="text-sm font-semibold">
                                        Evento recorrente
                                    </p>

                                    <p className="text-xs text-gray-500">
                                        Repetir automaticamente em datas definidas
                                    </p>
                                </div>

                                <div className="w-10 h-6 bg-red-600 rounded-full p-1 flex justify-end">
                                    <div className="w-4 h-4 bg-white rounded-full" />
                                </div>

                            </div> 


                            {/* RECORRÊNCIA
                            <div className="border border-gray-600 rounded-lg p-4 mt-2">
'
                                <p className="text-sm font-semibold mb-3">
                                    Configurar recorrência
                                </p>

                                <p className="text-xs text-gray-400 mb-2">
                                    Dias da semana
                                </p>

                                <div className="flex gap-2">

                                    {["Seg", "Ter", "Qua", "Qui", "Sex"].map((dia) => (
                                        <button
                                            key={dia}
                                            className="w-9 h-9 rounded-full border border-gray-600 text-xs hover:bg-gray-700"
                                        >
                                            {dia}
                                        </button>
                                    ))}

                                </div>

                                <div className="grid grid-cols-2 gap-3 mt-4">

                                    <div>
                                        <label className="text-xs text-gray-400">
                                            Repetir até
                                        </label>

                                        <input
                                            type="date"
                                            className="w-full bg-[#171717] rounded-lg px-3 py-2 mt-1 text-sm"
                                        />
                                    </div>

                                    <div>
                                        <label className="text-xs text-gray-400">
                                            Ou quantidade
                                        </label>

                                        <input
                                            type="number"
                                            placeholder="Ex: 12 ocorrências"
                                            className="w-full bg-[#171717] rounded-lg px-3 py-2 mt-1 text-sm"
                                        />
                                    </div>

                                </div>

                            </div> */}

                        </div>

                    </div>


                    {/* COLUNA DIREITA */}
                    <div className="border-l border-gray-700 p-5">

                        <h3 className="text-xs font-bold text-gray-400 mb-3">
                            MATÉRIA VINCULADA
                        </h3>

                        <div className="space-y-2">

                            {disciplinasDoInstrutor.length === 0 ? (

                                <p className="text-xs text-gray-500">
                                    Nenhuma disciplina encontrada.
                                </p>

                            ) : (

                                disciplinasDoInstrutor.map((disciplina) => (

                                    <button
                                        key={disciplina.id_disciplina}
                                        type="button"
                                        onClick={() =>
                                            setDisciplinaSelecionada(disciplina.id_disciplina)
                                        }
                                        className={`w-full text-left border rounded-lg p-3 ${disciplinaSelecionada === disciplina.id_disciplina
                                            ? "border-red-500 bg-[#30302e]"
                                            : "border-gray-600 hover:bg-gray-700"
                                            }`}
                                    >

                                        <p className="text-sm font-semibold">
                                            📘 {disciplina.nome}
                                        </p>

                                        <p className="text-xs text-gray-400">
                                            Carga horária: {disciplina.carga_horaria}h
                                        </p>

                                    </button>

                                ))

                            )}
                        </div>


                        {/* PRÉ-VISUALIZAÇÃO */}
                        <h3 className="text-xs font-bold text-gray-400 mt-7 mb-3">
                            PRÉ-VISUALIZAÇÃO
                        </h3>

                        <div className="border border-gray-600 rounded-lg p-3">

                            <p className="text-xs text-gray-500 mb-3">
                                Como aparecerá no calendário:
                            </p>

                            <div className="bg-blue-100 text-blue-700 border-l-4 border-blue-500 rounded px-3 py-3 text-sm font-semibold">
                                Circuitos Elétricos: 08:00–10:00
                            </div>

                            <p className="text-xs text-gray-400 mt-3">
                                22 abr 2025 · Seg/Qua/Qui · até 30 jun
                            </p>

                        </div>

                    </div>

                </div>


                {/* RODAPÉ */}
                <div className="border-t border-gray-700 px-6 py-4 flex items-center justify-between">

                    <p className="text-xs text-gray-500">
                        * Campos obrigatórios · Conflitos serão exibidos antes de confirmar
                    </p>

                    <div className="flex gap-2">

                        {evento !== null && (
                            <button
                                type="button"
                                onClick={deletarEvento}
                                className="px-5 py-2 border border-red-500 text-red-400 rounded-lg text-sm font-semibold hover:bg-red-500 hover:text-white"
                            >
                                Excluir evento
                            </button>
                        )}

                        <button
                            onClick={fechar}
                            className="px-5 py-2 border border-gray-600 rounded-lg text-sm font-semibold hover:bg-gray-700"
                        >
                            Cancelar
                        </button>

                        <button
                            className="px-5 py-2 bg-red-600 rounded-lg text-sm font-semibold hover:bg-red-700"
                            onClick={evento === null ? criarEvento : editarEvento}
                        >
                            {evento === null ? "Criar evento ↗" : "Editar evento ↗"}
                        </button>

                    </div>

                </div>

            </div>

        </div>
    )
}