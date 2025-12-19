import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../../hooks';

interface ThemeToggleProps {
    className?: string;
}

/**
 * Dark/Light theme toggle button
 */
const ThemeToggle: React.FC<ThemeToggleProps> = ({ className = '' }) => {
    const [theme, toggleTheme] = useTheme();

    return (
        <button
            onClick={toggleTheme}
            className={`p-2 rounded-lg transition-colors ${theme === 'dark'
                    ? 'bg-slate-700 text-yellow-400 hover:bg-slate-600'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                } ${className}`}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label="Toggle theme"
        >
            {theme === 'dark' ? (
                <Sun className="w-5 h-5" />
            ) : (
                <Moon className="w-5 h-5" />
            )}
        </button>
    );
};

export default ThemeToggle;
