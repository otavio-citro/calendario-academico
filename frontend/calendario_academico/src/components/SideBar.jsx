const Sidebar = () => {
  return (
    <aside className="w-64 min-h-screen bg-[#111936] text-white flex flex-col">

      {/* CONTEÚDO */}
      <div className="px-3 py-5 flex-1 overflow-hidden">

        {/* CALENDÁRIOS */}
        <p className="px-3 mb-2 text-[9px] font-semibold uppercase tracking-wider text-gray-500">
          Calendários
        </p>

        {/* Meu Calendário */}
        <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-[#581743] text-white">
          <span className="text-sm">▣</span>

          <span className="text-xs font-medium">
            Meu Calendário
          </span>
        </div>

        {/* TURMAS */}
        <p className="px-3 mt-6 mb-2 text-[9px] font-semibold uppercase tracking-wider text-gray-500">
          Turmas
        </p>

        <div className="space-y-1">

          <div className="flex items-center gap-2 px-3 py-2 rounded-md text-xs text-gray-300 hover:bg-white/5">
            <span className="text-blue-400">▣</span>
            <span>Turma ELE-2024-A</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-2 rounded-md text-xs text-gray-300 hover:bg-white/5">
            <span className="text-blue-400">▣</span>
            <span>Turma ELE-2024-B</span>
          </div>

          <div className="flex items-center gap-2 px-3 py-2 rounded-md text-xs text-gray-300 hover:bg-white/5">
            <span className="text-blue-400">▣</span>
            <span>Turma MEC-2024-A</span>
          </div>

        </div>

        {/* APRENDIZES */}
        <p className="px-3 mt-6 mb-2 text-[9px] font-semibold uppercase tracking-wider text-gray-500">
          Aprendizes
        </p>

        <div className="space-y-3">

          {/* Ana */}
          <div className="flex items-center gap-2 px-3">
            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-[9px] font-bold">
              AF
            </div>

            <span className="text-xs text-gray-300">
              Ana Ferreira
            </span>
          </div>

          {/* Bruno */}
          <div className="flex items-center gap-2 px-3">
            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-[9px] font-bold">
              BL
            </div>

            <span className="text-xs text-gray-300">
              Bruno Lima
            </span>
          </div>

          {/* Camila */}
          <div className="flex items-center gap-2 px-3">
            <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center text-[9px] font-bold">
              CS
            </div>

            <span className="text-xs text-gray-300">
              Camila Silva
            </span>
          </div>

        </div>

      </div>

    </aside>
  );
};

export default Sidebar;
