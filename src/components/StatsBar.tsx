import React from 'react';
import { JunctionStats, LightState, PedestrianState } from '../types';
import { Car, Users, Timer, Activity, ShieldCheck } from 'lucide-react';

interface StatsBarProps {
  lightState: LightState;
  pedestrianState: PedestrianState;
  stats: JunctionStats;
  currentPhaseTimeLeft: number;
  totalPhaseDuration: number;
}

export const StatsBar: React.FC<StatsBarProps> = ({
  lightState,
  pedestrianState,
  stats,
  currentPhaseTimeLeft,
  totalPhaseDuration,
}) => {
  const progressPercent = totalPhaseDuration > 0 ? Math.max(0, Math.min(100, (currentPhaseTimeLeft / totalPhaseDuration) * 100)) : 0;

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      
      {/* 1. Status 4 Sinyal Lampu Lalu Lintas (Simpang 4) */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 flex flex-col justify-between shadow-lg">
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Status 4 Lampu Lalu Lintas</span>
          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-800/60">Simpang 4</span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 mt-2">
          {/* Lampu 1 & 2: Utara & Selatan (Lurutan Utama) */}
          <div className="flex items-center justify-between px-2 py-1 bg-slate-950/80 rounded-lg border border-slate-800">
            <span className="text-[10px] font-bold text-slate-300">Utara & Selatan</span>
            <span
              className={`text-[10px] font-extrabold font-mono px-1.5 py-0.5 rounded ${
                lightState === 'RED'
                  ? 'bg-red-500/20 text-red-400 border border-red-500/50'
                  : lightState === 'YELLOW' || lightState === 'FLASHING_YELLOW'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
              }`}
            >
              {lightState === 'RED' ? '● MERAH' : lightState === 'YELLOW' || lightState === 'FLASHING_YELLOW' ? '● KUNING' : '● HIJAU'}
            </span>
          </div>

          {/* Lampu 3 & 4: Timur & Barat (Lurutan Silang) */}
          <div className="flex items-center justify-between px-2 py-1 bg-slate-950/80 rounded-lg border border-slate-800">
            <span className="text-[10px] font-bold text-slate-300">Timur & Barat</span>
            <span
              className={`text-[10px] font-extrabold font-mono px-1.5 py-0.5 rounded ${
                lightState === 'GREEN'
                  ? 'bg-red-500/20 text-red-400 border border-red-500/50'
                  : lightState === 'YELLOW' || lightState === 'FLASHING_YELLOW'
                  ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50'
                  : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50'
              }`}
            >
              {lightState === 'GREEN' ? '● MERAH' : lightState === 'YELLOW' || lightState === 'FLASHING_YELLOW' ? '● KUNING' : '● HIJAU'}
            </span>
          </div>
        </div>
      </div>

      {/* 2. Timer Countdown Ring/Bar */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 flex flex-col justify-between shadow-lg">
        <div className="flex items-center justify-between">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1">
            <Timer className="w-3.5 h-3.5 text-cyan-400" /> Sisa Waktu Fase
          </span>
          <span className="text-sm font-bold font-mono text-cyan-300">{currentPhaseTimeLeft}s</span>
        </div>

        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden mt-2">
          <div
            className="bg-cyan-500 h-full transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* 3. Kendaraan Melintas & Antrean */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 flex items-center gap-3 shadow-lg">
        <div className="p-2.5 rounded-xl bg-cyan-950/80 text-cyan-400 border border-cyan-800/60">
          <Car className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Kendaraan Lolos</span>
          <div className="flex items-baseline gap-2">
            <span className="text-sm font-bold text-slate-100 font-mono">{stats.totalVehiclesPassed}</span>
            <span className="text-[10px] text-amber-400 font-medium">({stats.vehiclesWaiting} Antre)</span>
          </div>
        </div>
      </div>

      {/* 4. Sinyal Pejalan Kaki */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-3.5 flex items-center gap-3 shadow-lg">
        <div
          className={`p-2.5 rounded-xl border ${
            pedestrianState === 'WALK' || pedestrianState === 'FLASHING_WALK'
              ? 'bg-emerald-950 text-emerald-400 border-emerald-700/60'
              : 'bg-red-950 text-red-400 border-red-700/60'
          }`}
        >
          <Users className="w-5 h-5" />
        </div>
        <div>
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 block">Sinyal Penyeberang</span>
          <span className={`text-xs font-bold font-mono ${pedestrianState === 'WALK' || pedestrianState === 'FLASHING_WALK' ? 'text-emerald-300' : 'text-red-300'}`}>
            {pedestrianState === 'WALK' || pedestrianState === 'FLASHING_WALK' ? 'JALAN (WALK)' : 'BERHENTI (STOP)'}
          </span>
        </div>
      </div>

    </div>
  );
};
