import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../../hooks';

/**
 * Offline indicator banner
 */
const OfflineIndicator: React.FC = () => {
    const isOnline = useOnlineStatus();

    if (isOnline) return null;

    return (
        <div className="fixed top-0 left-0 right-0 z-[100] bg-amber-500 text-white px-4 py-2 flex items-center justify-center gap-2 text-sm font-medium shadow-lg">
            <WifiOff className="w-4 h-4" />
            <span>Bạn đang offline. Một số tính năng có thể không hoạt động.</span>
        </div>
    );
};

export default OfflineIndicator;
