import React, { useEffect, useState } from 'react';
import { Pause, Play, RotateCcw, Timer } from 'lucide-react';

export const PomodoroTimer: React.FC = () => {
  const [isBreak, setIsBreak] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          const nextBreak = !isBreak;
          setIsBreak(nextBreak);
          setRunning(false);
          return nextBreak ? 5 * 60 : 25 * 60;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running, isBreak]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="hidden sm:inline-flex items-center gap-1.5 h-8 px-2.5 rounded-xs bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700/80 text-xs shrink-0">
      <Timer className={`w-3.5 h-3.5 ${isBreak ? 'text-emerald-600 dark:text-emerald-400' : 'text-indigo-600 dark:text-indigo-400'}`} />
      <span className="font-mono font-semibold tabular-nums leading-none">
        {mins}:{secs}
      </span>
      <span className="text-[10px] font-mono uppercase tracking-wider font-semibold text-slate-500 dark:text-slate-400 leading-none">
        {isBreak ? 'Break' : 'Focus'}
      </span>
      <div className="flex items-center gap-0.5 pl-1 ml-0.5 border-l border-slate-300/70 dark:border-slate-700">
        <button
          type="button"
          onClick={() => setRunning((r) => !r)}
          title={running ? 'Pause Pomodoro' : 'Start Pomodoro'}
          className="p-1 rounded-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
        >
          {running ? <Pause className="w-3 h-3" /> : <Play className="w-3 h-3" />}
        </button>
        <button
          type="button"
          onClick={() => {
            setRunning(false);
            setIsBreak(false);
            setSecondsLeft(25 * 60);
          }}
          title="Reset Pomodoro"
          className="p-1 rounded-xs hover:bg-slate-200 dark:hover:bg-slate-700 transition cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
        </button>
      </div>
    </div>
  );
};
