
import { BrowserRouter, Routes, Route } from "react-router-dom"

import Principal from './pages/Principal'
import Login from "./pages/Login"
import Cadastro from "./pages/Cadastro"
import RotaPrivada from "./components/RotaPrivada"
import Disciplina from "./pages/Disciplina"
import GerenciarCalendarios from "./pages/GerenciarCalendarios"
import Aprendizes from "./pages/Aprendizes"
import GerenciarTurmas from "./pages/GerenciarTurmas"
import Disponibilidade from './pages/Disponibilidade'

function App() {
    return (
        <BrowserRouter>
            <Routes>

                <Route
                    path="/"
                    element={
                        <RotaPrivada>
                            <Principal />
                        </RotaPrivada>
                    }
                />

                <Route path="/login" element={<Login />} />

                <Route path="/cadastro" element={<Cadastro />} />

                <Route
                    path="/disciplinas"
                    element={
                        <RotaPrivada>
                            <Disciplina />
                        </RotaPrivada>
                    }
                />

                <Route
                    path="/gerenciar-calendarios"
                    element={
                        <RotaPrivada perfisPermitidos={["instrutor"]}>
                            <GerenciarCalendarios />
                        </RotaPrivada>
                    }
                />

                <Route
                    path="/aprendizes"
                    element={
                        <RotaPrivada perfisPermitidos={["instrutor"]}>
                            <Aprendizes />
                        </RotaPrivada>
                    }
                />

                <Route
                    path="/gerenciar-turmas"
                    element={
                        <RotaPrivada perfisPermitidos={["instrutor"]}>
                            <GerenciarTurmas />
                        </RotaPrivada>
                    }
                />

                <Route
                    path="/disponibilidade"
                    element={
                        <RotaPrivada perfisPermitidos={["instrutor"]}>
                            <Disponibilidade />
                        </RotaPrivada>
                    }
                />

            </Routes>
        </BrowserRouter>
    )
}

export default App
