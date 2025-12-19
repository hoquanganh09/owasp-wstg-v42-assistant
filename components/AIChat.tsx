
import React, { useState, useRef, useEffect } from 'react';
import { ChatMessage, Attachment, ChatSession } from '../types';
import { generateSecurityAdvice } from '../services/geminiService';
import { Send, Bot, User, Sparkles, Image as ImageIcon, Paperclip, X, Minus, MessageSquare, History, Plus, Trash2, FileText, ArrowLeft } from 'lucide-react';

interface AIChatProps {
    // Optional context string or object
    context?: string;
}

const AIChat: React.FC<AIChatProps> = ({ context }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [currentSessionId, setCurrentSessionId] = useState<string>('default');
    const [sessions, setSessions] = useState<ChatSession[]>([]);
    const [messages, setMessages] = useState<ChatMessage[]>([]);

    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [view, setView] = useState<'chat' | 'history'>('chat');
    const [pendingAttachments, setPendingAttachments] = useState<Attachment[]>([]);

    const messagesEndRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const imageInputRef = useRef<HTMLInputElement>(null);

    // Load history on mount
    useEffect(() => {
        const savedSessions = localStorage.getItem('ai_chat_history');
        if (savedSessions) {
            try {
                const parsed = JSON.parse(savedSessions);
                setSessions(parsed);
                // Load most recent session or create default
                if (parsed.length > 0) {
                    const lastSession = parsed[0];
                    setCurrentSessionId(lastSession.id);
                    setMessages(lastSession.messages);
                } else {
                    createNewSession();
                }
            } catch (e) {
                createNewSession();
            }
        } else {
            createNewSession();
        }
    }, []);

    // Save history whenever messages change
    useEffect(() => {
        if (sessions.length === 0) return;

        const updatedSessions = sessions.map(s =>
            s.id === currentSessionId ? { ...s, messages, updatedAt: Date.now() } : s
        );

        // Check if we need to update state to avoid loops if nothing changed
        // In a real app we might debounce this
        localStorage.setItem('ai_chat_history', JSON.stringify(updatedSessions));
    }, [messages, currentSessionId]);

    const createNewSession = () => {
        const newId = Date.now().toString();
        const initialMsg: ChatMessage = {
            role: 'model',
            text: 'Xin chào! Tôi là trợ lý AI (Gemini). Bạn có thể hỏi tôi bất kỳ điều gì - từ bảo mật, lập trình đến các vấn đề khác. Tôi sẵn sàng giúp đỡ!',
            timestamp: Date.now()
        };
        const newSession: ChatSession = {
            id: newId,
            title: `Cuộc trò chuyện mới ${new Date().toLocaleTimeString()}`,
            messages: [initialMsg],
            updatedAt: Date.now()
        };

        setSessions(prev => [newSession, ...prev]);
        setCurrentSessionId(newId);
        setMessages([initialMsg]);
        setView('chat');
    };

    const switchSession = (sessionId: string) => {
        const session = sessions.find(s => s.id === sessionId);
        if (session) {
            setCurrentSessionId(session.id);
            setMessages(session.messages);
            setView('chat');
        }
    };

    const deleteSession = (e: React.MouseEvent, sessionId: string) => {
        e.stopPropagation();
        const newSessions = sessions.filter(s => s.id !== sessionId);
        setSessions(newSessions);
        localStorage.setItem('ai_chat_history', JSON.stringify(newSessions));

        if (currentSessionId === sessionId) {
            if (newSessions.length > 0) {
                switchSession(newSessions[0].id);
            } else {
                createNewSession();
            }
        }
    };

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        if (isOpen && view === 'chat') {
            scrollToBottom();
        }
    }, [messages, isOpen, view]);

    // --- File Handling ---

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>, type: 'image' | 'file') => {
        const files = e.target.files;
        if (!files || files.length === 0) return;

        const file = files[0];
        const reader = new FileReader();

        reader.onload = (event) => {
            const base64Raw = event.target?.result as string;
            // Gemini needs just the base64 part, split from data:image/png;base64,...
            const base64Data = base64Raw.split(',')[1];

            const newAtt: Attachment = {
                type,
                name: file.name,
                mimeType: file.type,
                url: URL.createObjectURL(file), // for preview
                data: base64Data
            };
            setPendingAttachments(prev => [...prev, newAtt]);
        };
        reader.readAsDataURL(file);
        e.target.value = ''; // Reset input
    };

    const removeAttachment = (index: number) => {
        setPendingAttachments(prev => prev.filter((_, i) => i !== index));
    };

    // --- Send Logic ---

    const handleSend = async () => {
        if ((!input.trim() && pendingAttachments.length === 0) || isLoading) return;

        const currentAttachments = [...pendingAttachments];
        const userMsg: ChatMessage = {
            role: 'user',
            text: input,
            timestamp: Date.now(),
            attachments: currentAttachments
        };

        setMessages(prev => [...prev, userMsg]);
        setInput('');
        setPendingAttachments([]);
        setIsLoading(true);

        try {
            // Prepare attachments for API
            const apiAttachments = currentAttachments.map(att => ({
                mimeType: att.mimeType,
                data: att.data || ''
            }));

            // If this is the first user message in a new session (after greeting), update title
            if (messages.length === 1) {
                const newTitle = input.slice(0, 30) + (input.length > 30 ? '...' : '');
                setSessions(prev => prev.map(s => s.id === currentSessionId ? { ...s, title: newTitle } : s));
            }

            const responseText = await generateSecurityAdvice(context || null, userMsg.text, apiAttachments);

            setMessages(prev => [...prev, {
                role: 'model',
                text: responseText,
                timestamp: Date.now()
            }]);
        } catch (err) {
            setMessages(prev => [...prev, {
                role: 'model',
                text: "Xin lỗi, đã xảy ra lỗi kết nối.",
                timestamp: Date.now()
            }]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    // --- RENDER ---

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-6 right-6 z-50 w-14 h-14 bg-indigo-600 hover:bg-indigo-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-110 active:scale-95 group"
                title="Mở Trợ lý AI"
            >
                <Sparkles size={24} className="group-hover:animate-pulse" />
            </button>
        );
    }

    return (
        <div className="fixed bottom-6 right-6 z-50 w-[400px] h-[600px] max-h-[85vh] max-w-[90vw] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 fade-in duration-300 ring-1 ring-black/5">
            {/* Header */}
            <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 p-4 flex items-center justify-between text-white shadow-md shrink-0">
                <div className="flex items-center gap-2">
                    <Bot size={20} />
                    <h3 className="font-bold text-sm">Trợ lý AI Gemini</h3>
                </div>
                <div className="flex items-center gap-1">
                    <button
                        onClick={createNewSession}
                        className="p-1.5 hover:bg-white/20 rounded transition-colors"
                        title="Cuộc trò chuyện mới"
                    >
                        <Plus size={18} />
                    </button>
                    <button
                        onClick={() => setView(view === 'chat' ? 'history' : 'chat')}
                        className={`p-1.5 hover:bg-white/20 rounded transition-colors ${view === 'history' ? 'bg-white/20' : ''}`}
                        title="Lịch sử trò chuyện"
                    >
                        {view === 'history' ? <MessageSquare size={18} /> : <History size={18} />}
                    </button>
                    <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-white/20 rounded transition-colors" title="Thu nhỏ">
                        <Minus size={18} />
                    </button>
                </div>
            </div>

            {/* BODY */}
            {view === 'history' ? (
                <div className="flex-1 overflow-y-auto bg-slate-50 flex flex-col">
                    <div className="p-4 border-b border-slate-200 bg-white sticky top-0 z-10">
                        <button
                            onClick={createNewSession}
                            className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 font-medium transition-colors shadow-sm"
                        >
                            <Plus size={18} /> Cuộc trò chuyện mới
                        </button>
                    </div>
                    <div className="p-2 space-y-1">
                        {sessions.length === 0 && (
                            <p className="text-center text-slate-400 py-8 text-sm">Chưa có lịch sử trò chuyện.</p>
                        )}
                        {sessions.map(session => (
                            <div
                                key={session.id}
                                onClick={() => switchSession(session.id)}
                                className={`group flex items-center justify-between p-3 rounded-xl cursor-pointer transition-all border ${currentSessionId === session.id
                                    ? 'bg-white border-indigo-200 shadow-sm ring-1 ring-indigo-50'
                                    : 'bg-transparent border-transparent hover:bg-white hover:border-slate-200 hover:shadow-sm'
                                    }`}
                            >
                                <div className="flex items-center gap-3 overflow-hidden">
                                    <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${currentSessionId === session.id ? 'bg-indigo-100 text-indigo-600' : 'bg-slate-200 text-slate-500'
                                        }`}>
                                        <MessageSquare size={14} />
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className={`text-sm font-medium truncate ${currentSessionId === session.id ? 'text-indigo-900' : 'text-slate-700'}`}>
                                            {session.title}
                                        </h4>
                                        <span className="text-[10px] text-slate-400 block">
                                            {new Date(session.updatedAt).toLocaleDateString()} {new Date(session.updatedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </span>
                                    </div>
                                </div>
                                <button
                                    onClick={(e) => deleteSession(e, session.id)}
                                    className="p-2 text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <Trash2 size={16} />
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            ) : (
                <>
                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50 scroll-smooth">
                        {messages.map((msg, idx) => (
                            <div
                                key={idx}
                                className={`flex items-start gap-2 max-w-[90%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : ''
                                    }`}
                            >
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-1 shadow-sm ${msg.role === 'user' ? 'bg-slate-800 text-white' : 'bg-indigo-600 text-white'
                                    }`}>
                                    {msg.role === 'user' ? <User size={12} /> : <Bot size={14} />}
                                </div>

                                <div className={`flex flex-col gap-1 ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                    {/* Attachments Display */}
                                    {msg.attachments && msg.attachments.length > 0 && (
                                        <div className="flex flex-wrap gap-2 mb-1 justify-end">
                                            {msg.attachments.map((att, i) => (
                                                <div key={i} className="relative group overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm">
                                                    {att.type === 'image' ? (
                                                        <img src={att.url} alt="attachment" className="h-20 w-auto object-cover" />
                                                    ) : (
                                                        <div className="h-20 w-20 flex flex-col items-center justify-center bg-slate-100 p-2 text-center">
                                                            <FileText size={20} className="text-slate-400 mb-1" />
                                                            <span className="text-[8px] text-slate-500 truncate w-full">{att.name}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <div className={`px-3 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm whitespace-pre-wrap ${msg.role === 'user'
                                        ? 'bg-white text-slate-800 border border-slate-200 rounded-tr-none'
                                        : 'bg-indigo-600 text-white rounded-tl-none'
                                        }`}>
                                        {msg.text}
                                    </div>
                                </div>
                            </div>
                        ))}

                        {isLoading && (
                            <div className="flex items-center gap-2 text-slate-400 text-xs ml-10 animate-pulse">
                                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                                <div className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                                <span className="ml-1">Gemini đang suy nghĩ...</span>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-3 bg-white border-t border-slate-200 shrink-0">
                        {/* Pending Attachments */}
                        {pendingAttachments.length > 0 && (
                            <div className="flex gap-2 mb-2 overflow-x-auto pb-1 px-1">
                                {pendingAttachments.map((att, idx) => (
                                    <div key={idx} className="relative w-16 h-16 shrink-0 bg-slate-100 rounded-lg border border-slate-200 overflow-hidden group">
                                        {att.type === 'image' ? (
                                            <img src={att.url} alt="preview" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center">
                                                <FileText size={20} className="text-slate-400" />
                                            </div>
                                        )}
                                        <button
                                            onClick={() => removeAttachment(idx)}
                                            className="absolute top-0 right-0 bg-red-500 text-white p-0.5 rounded-bl opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X size={10} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="flex gap-2 items-end">
                            <div className="flex gap-1 pb-2">
                                <input type="file" ref={imageInputRef} accept="image/*" className="hidden" onChange={(e) => handleFileSelect(e, 'image')} />
                                <input type="file" ref={fileInputRef} accept=".txt,.log,.json,.js,.py,.html,.css,.md" className="hidden" onChange={(e) => handleFileSelect(e, 'file')} />

                                <button
                                    onClick={() => imageInputRef.current?.click()}
                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                    title="Gửi hình ảnh"
                                >
                                    <ImageIcon size={20} />
                                </button>
                                <button
                                    onClick={() => fileInputRef.current?.click()}
                                    className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                                    title="Gửi file log/code"
                                >
                                    <Paperclip size={20} />
                                </button>
                            </div>
                            <div className="flex-1 bg-slate-100 rounded-xl flex items-center pr-2 border border-transparent focus-within:border-indigo-300 focus-within:ring-2 focus-within:ring-indigo-100 transition-all">
                                <textarea
                                    value={input}
                                    onChange={(e) => setInput(e.target.value)}
                                    onKeyDown={handleKeyDown}
                                    placeholder="Nhập câu hỏi..."
                                    className="w-full bg-transparent border-none focus:ring-0 text-sm px-3 py-3 max-h-32 resize-none"
                                    rows={1}
                                    style={{ minHeight: '44px' }}
                                />
                                <button
                                    onClick={handleSend}
                                    disabled={isLoading || (!input.trim() && pendingAttachments.length === 0)}
                                    className="p-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:bg-slate-300 text-white rounded-lg transition-colors shadow-sm mb-1"
                                >
                                    <Send size={16} />
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
};

export default AIChat;
