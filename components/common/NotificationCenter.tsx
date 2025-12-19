import React, { useState, useEffect, useMemo } from 'react';
import { Bell, X, Clock, AlertTriangle, CheckCircle, Info, Trash2 } from 'lucide-react';
import { Project, TestStatus } from '../../types';

interface NotificationCenterProps {
    projects: Project[];
}

interface Notification {
    id: string;
    type: 'deadline' | 'reminder' | 'achievement' | 'warning';
    title: string;
    message: string;
    timestamp: number;
    read: boolean;
    projectId?: string;
}

const NOTIFICATION_KEY = 'wstg_notifications';

const NotificationCenter: React.FC<NotificationCenterProps> = ({ projects }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);

    // Load notifications from localStorage
    useEffect(() => {
        const saved = localStorage.getItem(NOTIFICATION_KEY);
        if (saved) {
            try {
                setNotifications(JSON.parse(saved));
            } catch (e) {
                console.error(e);
            }
        }
    }, []);

    // Save notifications to localStorage
    useEffect(() => {
        localStorage.setItem(NOTIFICATION_KEY, JSON.stringify(notifications));
    }, [notifications]);

    // Check for deadline notifications
    useEffect(() => {
        const checkDeadlines = () => {
            const now = Date.now();
            const oneDayMs = 24 * 60 * 60 * 1000;
            const threeDaysMs = 3 * oneDayMs;

            projects.forEach(project => {
                if (project.deadline) {
                    const timeLeft = project.deadline - now;
                    const existingNotif = notifications.find(n =>
                        n.projectId === project.id && n.type === 'deadline'
                    );

                    if (timeLeft > 0 && timeLeft < threeDaysMs && !existingNotif) {
                        const daysLeft = Math.ceil(timeLeft / oneDayMs);
                        addNotification({
                            type: 'deadline',
                            title: 'Deadline sắp đến',
                            message: `Project "${project.name}" còn ${daysLeft} ngày`,
                            projectId: project.id
                        });
                    } else if (timeLeft < 0 && (!existingNotif || !existingNotif.message.includes('quá hạn'))) {
                        addNotification({
                            type: 'warning',
                            title: 'Deadline đã quá hạn!',
                            message: `Project "${project.name}" đã quá hạn`,
                            projectId: project.id
                        });
                    }
                }
            });
        };

        checkDeadlines();
        const interval = setInterval(checkDeadlines, 60 * 60 * 1000); // Check every hour
        return () => clearInterval(interval);
    }, [projects]);

    // Check for achievements
    useEffect(() => {
        projects.forEach(project => {
            const completedCount = project.testCases.filter(tc =>
                tc.status === TestStatus.COMPLETED
            ).length;
            const totalCount = project.testCases.length;

            if (totalCount > 0 && completedCount === totalCount) {
                const existingNotif = notifications.find(n =>
                    n.projectId === project.id && n.type === 'achievement'
                );
                if (!existingNotif) {
                    addNotification({
                        type: 'achievement',
                        title: 'Hoàn thành project! 🎉',
                        message: `Đã hoàn thành tất cả test cases trong "${project.name}"`,
                        projectId: project.id
                    });
                }
            }
        });
    }, [projects]);

    const addNotification = (notif: Omit<Notification, 'id' | 'timestamp' | 'read'>) => {
        const newNotif: Notification = {
            ...notif,
            id: Date.now().toString(),
            timestamp: Date.now(),
            read: false
        };
        setNotifications(prev => [newNotif, ...prev].slice(0, 50));

        // Request browser notification permission
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(notif.title, { body: notif.message });
        }
    };

    const markAsRead = (id: string) => {
        setNotifications(prev => prev.map(n =>
            n.id === id ? { ...n, read: true } : n
        ));
    };

    const markAllAsRead = () => {
        setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    };

    const deleteNotification = (id: string) => {
        setNotifications(prev => prev.filter(n => n.id !== id));
    };

    const clearAll = () => {
        setNotifications([]);
    };

    const unreadCount = notifications.filter(n => !n.read).length;

    const getIcon = (type: Notification['type']) => {
        switch (type) {
            case 'deadline':
                return <Clock className="w-4 h-4 text-orange-500" />;
            case 'warning':
                return <AlertTriangle className="w-4 h-4 text-red-500" />;
            case 'achievement':
                return <CheckCircle className="w-4 h-4 text-green-500" />;
            default:
                return <Info className="w-4 h-4 text-blue-500" />;
        }
    };

    const formatTime = (timestamp: number) => {
        const diff = Date.now() - timestamp;
        const minutes = Math.floor(diff / (1000 * 60));
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));

        if (minutes < 1) return 'Vừa xong';
        if (minutes < 60) return `${minutes} phút trước`;
        if (hours < 24) return `${hours} giờ trước`;
        return `${days} ngày trước`;
    };

    // Request notification permission on mount
    useEffect(() => {
        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }, []);

    // Ref for positioning
    const buttonRef = React.useRef<HTMLButtonElement>(null);
    const [dropdownPosition, setDropdownPosition] = React.useState({ top: 0, left: 0 });

    // Calculate position when opening
    React.useEffect(() => {
        if (isOpen && buttonRef.current) {
            const rect = buttonRef.current.getBoundingClientRect();
            setDropdownPosition({
                top: rect.bottom + 8,
                left: Math.max(8, rect.left - 280 + rect.width) // Align to right edge of button, but ensure min 8px from left
            });
        }
    }, [isOpen]);

    return (
        <div className="relative">
            {/* Bell Button */}
            <button
                ref={buttonRef}
                onClick={() => setIsOpen(!isOpen)}
                className="relative p-2 rounded-lg hover:bg-slate-700 transition-colors"
            >
                <Bell className="w-5 h-5 text-slate-400" />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center">
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                )}
            </button>

            {/* Dropdown - Fixed positioned to avoid overflow clipping */}
            {isOpen && (
                <>
                    <div
                        className="fixed inset-0 z-[100]"
                        onClick={() => setIsOpen(false)}
                    />
                    <div
                        className="fixed w-80 bg-white dark:bg-slate-800 rounded-xl shadow-2xl border border-slate-200 dark:border-slate-700 z-[101] overflow-hidden"
                        style={{
                            top: dropdownPosition.top,
                            left: dropdownPosition.left,
                        }}
                    >
                        {/* Header */}
                        <div className="p-3 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                            <span className="font-medium text-slate-800 dark:text-slate-200">Thông báo</span>
                            <div className="flex gap-2">
                                {unreadCount > 0 && (
                                    <button
                                        onClick={markAllAsRead}
                                        className="text-xs text-indigo-600 hover:underline"
                                    >
                                        Đánh dấu đã đọc
                                    </button>
                                )}
                                {notifications.length > 0 && (
                                    <button
                                        onClick={clearAll}
                                        className="text-xs text-red-500 hover:underline"
                                    >
                                        Xóa tất cả
                                    </button>
                                )}
                            </div>
                        </div>

                        {/* Notifications List */}
                        <div className="max-h-80 overflow-y-auto">
                            {notifications.length === 0 ? (
                                <div className="p-8 text-center text-slate-400">
                                    Không có thông báo
                                </div>
                            ) : (
                                notifications.map(notif => (
                                    <div
                                        key={notif.id}
                                        onClick={() => markAsRead(notif.id)}
                                        className={`p-3 border-b border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/50 cursor-pointer ${!notif.read ? 'bg-indigo-50/50 dark:bg-indigo-900/20' : ''
                                            }`}
                                    >
                                        <div className="flex items-start gap-3">
                                            {getIcon(notif.type)}
                                            <div className="flex-1 min-w-0">
                                                <div className="font-medium text-sm text-slate-800 dark:text-slate-200">
                                                    {notif.title}
                                                </div>
                                                <div className="text-sm text-slate-500 dark:text-slate-400 truncate">
                                                    {notif.message}
                                                </div>
                                                <div className="text-xs text-slate-400 mt-1">
                                                    {formatTime(notif.timestamp)}
                                                </div>
                                            </div>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); deleteNotification(notif.id); }}
                                                className="p-1 text-slate-400 hover:text-red-500"
                                            >
                                                <X className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default NotificationCenter;
