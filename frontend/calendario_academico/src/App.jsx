import { BrowserRouter, Routes, Route } from "react-router-dom"
import Principal from './pages/Principal'
import Login from "./pages/Login"
import Cadastro from "./pages/Cadastro"
import RotaPrivada from "./components/RotaPrivada"
import Disciplina from "./pages/Disciplina"

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={
                  <RotaPrivada>
                    <Principal />
                  </RotaPrivada>
                  } />
                <Route path="/login" element={<Login />} />
                <Route path="/cadastro" element={<Cadastro />} />
                <Route path="/disciplinas" element={<Disciplina />} />

            </Routes>
        </BrowserRouter>
    )
}

export default App