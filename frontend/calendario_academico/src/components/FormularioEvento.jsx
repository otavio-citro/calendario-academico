export default function FormularioEvento({ dia, horario, fechar }) {

    return (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">

            <div className="bg-white rounded-xl shadow-lg w-full max-w-md p-6">

                <div className="flex items-center justify-between mb-6">

                    <h2 className="text-xl font-bold text-gray-800">
                        Novo evento
                    </h2>

                    <button
                        onClick={fechar}
                        className="text-gray-500 hover:text-gray-800 text-xl"
                    >
                        ×
                    </button>

                </div>

                <p className="text-sm text-gray-500 mb-4">
                    {dia?.nome} - {horario}
                </p>

            </div>

        </div>
    )
}