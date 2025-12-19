import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { useTheme } from '../../contexts/ThemeContext';

const ThemeToggleButton: React.FC = () => {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className="p-2 rounded-lg transition-colors hover:bg-slate-100 dark:hover:bg-slate-700"
            title={theme === 'light' ? 'Bật Dark Mode' : 'Bật Light Mode'}
        >
            {theme === 'light' ? (
                <Moon className="w-5 h-5 text-slate-600" />
            ) : (
                <Sun className="w-5 h-5 text-yellow-400" />
            )}
        </button>
    );
};

export default ThemeToggleButton;
