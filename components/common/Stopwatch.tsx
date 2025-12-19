import React, { useState, useRef, useEffect } from 'react';
import { Play, Pause, RotateCcw, Clock } from 'lucide-react';

interface StopwatchProps {
    onTimeUpdate?: (seconds: number) => void;
    initialTime?: number;
    autoStart?: boolean;
}

const formatTime = (totalSeconds: number): string => {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    if (hours > 0) {
        return `${hours}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
};

const Stopwatch: React.FC<StopwatchProps> = ({ onTimeUpdate, initialTime = 0, autoStart = false }) => {
    const [time, setTime] = useState(initialTime);
    const [isRunning, setIsRunning] = useState(autoStart);
    const intervalRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        if (isRunning) {
            intervalRef.current = setInterval(() => {
                setTime(prev => {
                    const newTime = prev + 1;
                    onTimeUpdate?.(newTime);
                    return newTime;
                });
            }, 1000);
        } else {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        }
        return () => {
            if (intervalRef.current) {
                clearInterval(intervalRef.current);
            }
        };
    }, [isRunning, onTimeUpdate]);

    const handleStart = () => setIsRunning(true);
    const handlePause = () => setIsRunning(false);
    const handleReset = () => {
        setIsRunning(false);
        setTime(0);
        onTimeUpdate?.(0);
    };

    return (
        <div className="flex items-center gap-2 text-sm">
            <Clock className="w-4 h-4 text-slate-400 dark:text-slate-500" />
            <span className={`font-mono font-medium min-w-[60px] ${isRunning ? 'text-green-600 dark:text-green-400' : 'text-slate-600 dark:text-slate-300'}`}>
                {formatTime(time)}
            </span>
            <div className="flex gap-1">
                {isRunning ? (
                    <button
                        onClick={handlePause}
                        className="p-1 text-yellow-600 hover:bg-yellow-50 dark:hover:bg-yellow-900/30 rounded"
                        title="Tạm dừng"
                    >
                        <Pause className="w-4 h-4" />
                    </button>
                ) : (
                    <button
                        onClick={handleStart}
                        className="p-1 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/30 rounded"
                        title="Bắt đầu"
                    >
                        <Play className="w-4 h-4" />
                    </button>
                )}
                <button
                    onClick={handleReset}
                    className="p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                    title="Reset"
                >
                    <RotateCcw className="w-4 h-4" />
                </button>
            </div>
        </div>
    );
};

export default Stopwatch;
