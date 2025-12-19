import React, { useState } from 'react';
import { Calendar, Clock, AlertTriangle, Check } from 'lucide-react';

interface DeadlinePickerProps {
    value?: number; // Unix timestamp
    onChange: (timestamp: number | undefined) => void;
    showTimeRemaining?: boolean;
}

const formatDate = (timestamp: number): string => {
    return new Date(timestamp).toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    });
};

const getTimeRemaining = (deadline: number): { text: string; isOverdue: boolean; isUrgent: boolean } => {
    const now = Date.now();
    const diff = deadline - now;

    if (diff < 0) {
        const daysOverdue = Math.ceil(Math.abs(diff) / (1000 * 60 * 60 * 24));
        return { text: `Quá hạn ${daysOverdue} ngày`, isOverdue: true, isUrgent: false };
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

    if (days === 0) {
        return { text: `Còn ${hours} giờ`, isOverdue: false, isUrgent: true };
    }
    if (days <= 3) {
        return { text: `Còn ${days} ngày`, isOverdue: false, isUrgent: true };
    }
    return { text: `Còn ${days} ngày`, isOverdue: false, isUrgent: false };
};

const DeadlinePicker: React.FC<DeadlinePickerProps> = ({ value, onChange, showTimeRemaining = true }) => {
    const [isOpen, setIsOpen] = useState(false);

    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const date = new Date(e.target.value);
        if (!isNaN(date.getTime())) {
            // Set to end of day
            date.setHours(23, 59, 59, 999);
            onChange(date.getTime());
        }
    };

    const handleClear = () => {
        onChange(undefined);
        setIsOpen(false);
    };

    const remaining = value ? getTimeRemaining(value) : null;

    return (
        <div className="relative">
            <button
                onClick={() => setIsOpen(!isOpen)}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg border text-sm transition-colors ${value
                        ? remaining?.isOverdue
                            ? 'bg-red-50 border-red-300 text-red-700 dark:bg-red-900/30 dark:border-red-700 dark:text-red-300'
                            : remaining?.isUrgent
                                ? 'bg-yellow-50 border-yellow-300 text-yellow-700 dark:bg-yellow-900/30 dark:border-yellow-700 dark:text-yellow-300'
                                : 'bg-green-50 border-green-300 text-green-700 dark:bg-green-900/30 dark:border-green-700 dark:text-green-300'
                        : 'bg-slate-50 border-slate-300 text-slate-600 hover:border-indigo-400 dark:bg-slate-800 dark:border-slate-600 dark:text-slate-300'
                    }`}
            >
                {remaining?.isOverdue ? (
                    <AlertTriangle className="w-4 h-4" />
                ) : value ? (
                    <Check className="w-4 h-4" />
                ) : (
                    <Calendar className="w-4 h-4" />
                )}
                {value ? (
                    <span>
                        {formatDate(value)}
                        {showTimeRemaining && remaining && (
                            <span className="ml-1 text-xs opacity-75">({remaining.text})</span>
                        )}
                    </span>
                ) : (
                    <span>Đặt deadline</span>
                )}
            </button>

            {isOpen && (
                <div className="absolute z-20 mt-2 p-4 bg-white dark:bg-slate-800 rounded-xl shadow-xl border border-slate-200 dark:border-slate-700">
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-2">
                        Chọn ngày deadline
                    </label>
                    <input
                        type="date"
                        value={value ? new Date(value).toISOString().split('T')[0] : ''}
                        onChange={handleDateChange}
                        className="w-full px-3 py-2 border border-slate-300 dark:border-slate-600 rounded-lg text-sm bg-white dark:bg-slate-700 text-slate-900 dark:text-slate-100 focus:ring-2 focus:ring-indigo-500"
                    />
                    <div className="flex gap-2 mt-3">
                        {value && (
                            <button
                                onClick={handleClear}
                                className="flex-1 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg"
                            >
                                Xóa deadline
                            </button>
                        )}
                        <button
                            onClick={() => setIsOpen(false)}
                            className="flex-1 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                        >
                            Đóng
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DeadlinePicker;
