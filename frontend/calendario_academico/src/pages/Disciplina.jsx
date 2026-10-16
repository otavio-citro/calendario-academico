
import { useState, useEffect } from "react";
import { buscarDisciplinas, adicionarDisciplinas, excluirDisciplinas, atualizarDisciplinas, buscarUsuarios, buscarTurmas } from "../Utils";

export default function Disciplina() {
    const [disciplinas, setDisciplinas] = useState([]);
    const [nome, setNome] = useState("");
    const [cargaHoraria, setCargaHoraria] = useState("");
    const [dataInicio, setDataInicio] = useState("");
    const [dataFim, setDataFim] = useState("");
    const [idTurma, setIdTurma] = useState("");
    const [idInstrutor, setIdInstrutor] = useState("");
    const [usuarios, setUsuarios] = useState([])
    const [turmas, setTurmas] = useState([])
    async function carregarDados() {
        try {
            const dados = await buscarDisciplinas();
            setDisciplinas(dados);
        } catch (error) {
            console.log("Erro ao buscar disciplinas:", error);
        }
    }

    async function buscarUser() {
        try {
            const dados = await buscarUsuarios()
            setUsuarios(dados)
        } catch (error) {
            console.log("Erro ao buscar usuarios: ", error);
            
        }
    }
    
    async function buscarTurma() {
        try {
            const dados = await buscarTurmas()
            setTurmas(dados)
        } catch (error) {
            console.log("Erro ao buscar turmas: ", error);
            
        }
    }


    useEffect(() => {
        carregarDados()
        buscarUser()
        buscarTurma()
    }, [])
    
    async function adicionarDados(event) {
        event.preventDefault();
        try {
            const novaDisciplina = {
                nome: nome,
                carga_horaria: Number(cargaHoraria),
                data_inicio: dataInicio,
                data_fim: dataFim,
                id_turma: Number(idTurma),
                id_instrutor: Number(idInstrutor)
            }
            const dados = await adicionarDisciplinas(novaDisciplina);

            console.log("Disciplina adicionada: ", dados);

            alert("Disciplina cadastrada com sucesso!");

            setNome("");
            setCargaHoraria("");
            setDataInicio("");
            setDataFim("");
            setIdTurma("");
            setIdInstrutor("");

            await carregarDados();


        } catch (error) {
            console.error("Erro ao cadastrar disciplina:", error);
            alert("Não foi possível cadastrar a disciplina.");
        }
    }

console.log(disciplinas);


    return (
        <div>
            <h1>Disciplinas</h1>
            

            {disciplinas.map((disciplina) => (

                <div className="flex flex-col" key={disciplina.id}>
                    <p>
                       nome:  {disciplina.nome}
                    </p>
                    <p>
                       carga horaria: {disciplina.carga_horaria}
                    </p>
                    <p>
                        Data inicial: {disciplina.inicio}
                    </p>
                    <p>
                        Data final: {disciplina.fim}
                    </p>
                </div>
            ))}
            <div>
                <h1>Cadastrar disciplina</h1>
                <form method="post" onSubmit={adicionarDados}>
                    <label>Nome:</label>
                    <input type="text" 
                    value={nome}
                    onChange={(e) => setNome(e.target.value)}
                    />
                    <label>carga horaria:</label>
                    <input type="number" 
                    value={cargaHoraria}
                    onChange={(e) => setCargaHoraria(e.target.value)}
                    />
                    <label>Data incial:</label>
                    <input type="text" 
                    value={dataInicio}
                    onChange={(e) => setDataInicio(e.target.value)}
                    />
                    <label>Data final:</label>
                    <input type="text" 
                    value={dataFim}
                    onChange={(e) => setDataFim(e.target.value)}
                    />
                    <div>
                        <label>Turmas</label>
                             <select
     value={idTurma}
     onChange={(e) => setIdTurma(e.target.value)}
     required
 >
     <option value="">Selecione uma turma</option>

     {turmas.map((turma) => (
         <option key={turma.id_turma} value={turma.id_turma}>
             {turma.nome}
         </option>
     ))}
 </select>
                    </div>
                    <div>
                        <select value={idInstrutor} onChange={(e) => setIdInstrutor(e.target.value)} required>
                            <option >adicionar o instrutor</option>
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
                    <button type="subit" >Enviar</button>
                </form>
            </div>
        </div>
    );
}


// {usuarios
//   .filter((usuario) => usuario.perfil === "instrutor")

//              .map((usuario) => (
    //               <option
    //                 key={usuario.id_usuario}
    //                  value={usuario.id_usuario}
    //                      >
    //                     {usuario.nome}
    //                     </option>
    // ))}
    //    
    
    
    
    // .filter(
    //      (usuario) =>
    //       !usuariosSelecionados.some(
    //        (id) => Number(id) === Number(usuario.id_usuario)
    //           )
    //            )



//     <select
//     value={idTurma}
//     onChange={(e) => setIdTurma(e.target.value)}
//     required
// >
//     <option value="">Selecione uma turma</option>

//     {turmas.map((turma) => (
//         <option key={turma.id_turma} value={turma.id_turma}>
//             {turma.nome}
//         </option>
//     ))}
// </select>


