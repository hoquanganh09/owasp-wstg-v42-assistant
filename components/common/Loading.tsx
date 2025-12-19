import React from 'react';
import { Loader2 } from 'lucide-react';

interface SpinnerProps {
    size?: 'sm' | 'md' | 'lg';
    className?: string;
}

/**
 * Loading Spinner component
 */
export const Spinner: React.FC<SpinnerProps> = ({ size = 'md', className = '' }) => {
    const sizes = {
        sm: 'w-4 h-4',
        md: 'w-6 h-6',
        lg: 'w-8 h-8'
    };

    return (
        <Loader2 className={`animate-spin text-indigo-600 ${sizes[size]} ${className}`} />
    );
};

interface LoadingOverlayProps {
    message?: string;
}

/**
 * Full-screen loading overlay
 */
export const LoadingOverlay: React.FC<LoadingOverlayProps> = ({ message = 'Đang tải...' }) => {
    return (
        <div className="fixed inset-0 bg-white/80 backdrop-blur-sm z-50 flex items-center justify-center">
            <div className="flex flex-col items-center gap-4">
                <Spinner size="lg" />
                <p className="text-slate-600 font-medium">{message}</p>
            </div>
        </div>
    );
};

interface SkeletonProps {
    className?: string;
    variant?: 'text' | 'circular' | 'rectangular';
    width?: string | number;
    height?: string | number;
}

/**
 * Skeleton loading placeholder
 */
export const Skeleton: React.FC<SkeletonProps> = ({
    className = '',
    variant = 'text',
    width,
    height
}) => {
    const baseClasses = 'animate-pulse bg-slate-200';

    const variantClasses = {
        text: 'rounded h-4',
        circular: 'rounded-full',
        rectangular: 'rounded-lg'
    };

    const style: React.CSSProperties = {};
    if (width) style.width = typeof width === 'number' ? `${width}px` : width;
    if (height) style.height = typeof height === 'number' ? `${height}px` : height;

    return (
        <div
            className={`${baseClasses} ${variantClasses[variant]} ${className}`}
            style={style}
        />
    );
};

/**
 * Card skeleton for loading states
 */
export const CardSkeleton: React.FC = () => {
    return (
        <div className="bg-white rounded-lg border border-slate-200 p-4 space-y-3">
            <div className="flex items-center gap-3">
                <Skeleton variant="circular" width={40} height={40} />
                <div className="flex-1 space-y-2">
                    <Skeleton width="60%" />
                    <Skeleton width="40%" />
                </div>
            </div>
            <Skeleton variant="rectangular" height={60} />
            <div className="flex gap-2">
                <Skeleton width={80} height={24} className="rounded-full" />
                <Skeleton width={60} height={24} className="rounded-full" />
            </div>
        </div>
    );
};

/**
 * Table row skeleton
 */
export const TableRowSkeleton: React.FC<{ columns?: number }> = ({ columns = 5 }) => {
    return (
        <tr className="border-b border-slate-100">
            {Array.from({ length: columns }).map((_, i) => (
                <td key={i} className="px-4 py-3">
                    <Skeleton width={i === 0 ? '80%' : i === columns - 1 ? 60 : '70%'} />
                </td>
            ))}
        </tr>
    );
};

/**
 * List skeleton
 */
export const ListSkeleton: React.FC<{ count?: number }> = ({ count = 5 }) => {
    return (
        <div className="space-y-2">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-3 bg-white rounded-lg border border-slate-100">
                    <Skeleton variant="circular" width={32} height={32} />
                    <div className="flex-1 space-y-1">
                        <Skeleton width={`${70 + Math.random() * 20}%`} />
                        <Skeleton width={`${40 + Math.random() * 20}%`} />
                    </div>
                </div>
            ))}
        </div>
    );
};

export default Spinner;
