import React from 'react';
import { Shield, CheckCircle, Zap, Users, Bot, FileText, ArrowRight, Star, Github } from 'lucide-react';

interface LandingPageProps {
    onGetStarted: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onGetStarted }) => {
    const features = [
        {
            icon: Shield,
            title: 'OWASP WSTG v4.2',
            description: 'Danh sách đầy đủ 91 bài kiểm tra theo tiêu chuẩn OWASP mới nhất'
        },
        {
            icon: Bot,
            title: 'AI Assistant',
            description: 'Trợ lý AI Gemini hỗ trợ phân tích và tư vấn bảo mật 24/7'
        },
        {
            icon: FileText,
            title: 'Quản lý Project',
            description: 'Tạo và theo dõi tiến độ pentest với báo cáo chuyên nghiệp'
        },
        {
            icon: Zap,
            title: 'Hiệu suất cao',
            description: 'Giao diện nhanh, responsive và hoạt động offline'
        }
    ];

    const stats = [
        { value: '91+', label: 'Test Cases' },
        { value: '11', label: 'Categories' },
        { value: 'AI', label: 'Powered' },
        { value: 'Free', label: 'Forever' }
    ];

    return (
        <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900">
            {/* Hero Section */}
            <div className="relative overflow-hidden">
                {/* Background decoration */}
                <div className="absolute inset-0 overflow-hidden">
                    <div className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl" />
                    <div className="absolute top-40 -left-40 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl" />
                </div>

                <div className="relative max-w-6xl mx-auto px-6 py-20">
                    {/* Header */}
                    <nav className="flex items-center justify-between mb-16">
                        <div className="flex items-center gap-3">
                            <Shield className="w-10 h-10 text-indigo-500" />
                            <div>
                                <span className="text-xl font-bold text-white">OWASP WSTG</span>
                                <span className="text-xs text-slate-500 block">v4.2 Assistant</span>
                            </div>
                        </div>
                        <div className="flex items-center gap-4">
                            <a
                                href="https://github.com"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-2 text-slate-400 hover:text-white transition-colors"
                            >
                                <Github size={20} />
                            </a>
                            <button
                                onClick={onGetStarted}
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium rounded-lg transition-colors"
                            >
                                Bắt đầu ngay
                            </button>
                        </div>
                    </nav>

                    {/* Hero Content */}
                    <div className="text-center max-w-3xl mx-auto">
                        <div className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-500/20 rounded-full text-indigo-300 text-sm mb-8">
                            <Star size={16} className="fill-yellow-400 text-yellow-400" />
                            Công cụ hỗ trợ Pentest theo chuẩn OWASP
                        </div>

                        <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
                            Kiểm tra bảo mật
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400"> Web Applications </span>
                            dễ dàng hơn
                        </h1>

                        <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
                            Công cụ hỗ trợ Penetration Testing theo chuẩn OWASP Web Security Testing Guide v4.2
                            với trợ lý AI thông minh
                        </p>

                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <button
                                onClick={onGetStarted}
                                className="flex items-center gap-2 px-8 py-4 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl transition-all hover:scale-105 shadow-lg shadow-indigo-500/25"
                            >
                                Bắt đầu miễn phí
                                <ArrowRight size={20} />
                            </button>
                            <a
                                href="https://owasp.org/www-project-web-security-testing-guide/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-2 px-8 py-4 border border-slate-600 text-slate-300 hover:text-white hover:border-slate-500 font-medium rounded-xl transition-colors"
                            >
                                Tìm hiểu OWASP WSTG
                            </a>
                        </div>
                    </div>

                    {/* Stats */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-20">
                        {stats.map((stat, idx) => (
                            <div key={idx} className="text-center p-6 bg-slate-800/50 rounded-2xl border border-slate-700/50">
                                <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                                <div className="text-sm text-slate-400">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Features Section */}
            <div className="max-w-6xl mx-auto px-6 py-20">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold text-white mb-4">Tính năng nổi bật</h2>
                    <p className="text-slate-400 max-w-2xl mx-auto">
                        Tất cả những gì bạn cần để thực hiện kiểm tra bảo mật website chuyên nghiệp
                    </p>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                    {features.map((feature, idx) => (
                        <div
                            key={idx}
                            className="group p-8 bg-slate-800/50 rounded-2xl border border-slate-700/50 hover:border-indigo-500/50 transition-all hover:bg-slate-800"
                        >
                            <div className="w-12 h-12 bg-indigo-500/20 rounded-xl flex items-center justify-center mb-4 group-hover:bg-indigo-500/30 transition-colors">
                                <feature.icon className="w-6 h-6 text-indigo-400" />
                            </div>
                            <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                            <p className="text-slate-400">{feature.description}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* WSTG Categories Preview */}
            <div className="max-w-6xl mx-auto px-6 py-20">
                <div className="text-center mb-12">
                    <h2 className="text-3xl font-bold text-white mb-4">11 Danh mục kiểm tra</h2>
                    <p className="text-slate-400">Theo chuẩn OWASP Web Security Testing Guide v4.2</p>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {[
                        'Information Gathering',
                        'Configuration Management',
                        'Identity Management',
                        'Authentication',
                        'Authorization',
                        'Session Management',
                        'Input Validation',
                        'Error Handling',
                        'Cryptography',
                        'Business Logic',
                        'Client-side Testing'
                    ].map((category, idx) => (
                        <div
                            key={idx}
                            className="flex items-center gap-3 p-4 bg-slate-800/30 rounded-xl border border-slate-700/50"
                        >
                            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                            <span className="text-sm text-slate-300">{category}</span>
                        </div>
                    ))}
                </div>
            </div>

            {/* CTA Section */}
            <div className="max-w-4xl mx-auto px-6 py-20">
                <div className="text-center p-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-3xl">
                    <h2 className="text-3xl font-bold text-white mb-4">
                        Sẵn sàng bắt đầu?
                    </h2>
                    <p className="text-indigo-100 mb-8 max-w-xl mx-auto">
                        Khám phá công cụ hỗ trợ pentest mạnh mẽ nhất theo chuẩn OWASP ngay hôm nay
                    </p>
                    <button
                        onClick={onGetStarted}
                        className="inline-flex items-center gap-2 px-8 py-4 bg-white text-indigo-600 font-bold rounded-xl hover:bg-slate-100 transition-colors shadow-lg"
                    >
                        Mở ứng dụng
                        <ArrowRight size={20} />
                    </button>
                </div>
            </div>

            {/* Footer */}
            <footer className="border-t border-slate-800 py-8">
                <div className="max-w-6xl mx-auto px-6 text-center text-slate-500 text-sm">
                    <p>Built with ❤️ for Security Researchers</p>
                    <p className="mt-2">OWASP WSTG v4.2 Assistant © {new Date().getFullYear()}</p>
                </div>
            </footer>
        </div>
    );
};

export default LandingPage;
