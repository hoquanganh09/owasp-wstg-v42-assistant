import React, { useState, useMemo } from 'react';
import { BookOpen, Search, ChevronDown, ExternalLink, Lightbulb, Code, Shield } from 'lucide-react';
import { WSTGTest } from '../../types';
import { WSTG_CATEGORIES } from '../../constants';

interface KnowledgeBaseProps {
    selectedTest?: WSTGTest | null;
}

interface KBEntry {
    wstgId: string;
    tips: string[];
    commonPayloads: string[];
    tools: string[];
    references: { title: string; url: string }[];
}

// Knowledge base data
const KB_DATA: Record<string, KBEntry> = {
    'WSTG-INFO': {
        wstgId: 'WSTG-INFO',
        tips: [
            'Sử dụng Wappalyzer để detect tech stack nhanh',
            'Check robots.txt và sitemap.xml trước',
            'Dùng Google Dorks để tìm thông tin nhạy cảm',
            'Kiểm tra các HTTP headers để xác định server'
        ],
        commonPayloads: [
            'site:target.com filetype:pdf',
            'site:target.com inurl:admin',
            'intitle:"index of" site:target.com',
            'cache:target.com'
        ],
        tools: ['Wappalyzer', 'Shodan', 'Censys', 'theHarvester', 'Recon-ng'],
        references: [
            { title: 'OWASP Testing Guide - Info Gathering', url: 'https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/01-Information_Gathering/' },
            { title: 'Google Hacking Database', url: 'https://www.exploit-db.com/google-hacking-database' }
        ]
    },
    'WSTG-CONF': {
        wstgId: 'WSTG-CONF',
        tips: [
            'Kiểm tra default credentials của framework/CMS',
            'Tìm backup files (.bak, .old, .swp)',
            'Check HTTP methods được cho phép',
            'Kiểm tra SSL/TLS configuration'
        ],
        commonPayloads: [
            'admin:admin, root:root, test:test',
            '.htaccess, .htpasswd, web.config',
            'TRACE, PUT, DELETE methods',
            'testssl.sh target.com'
        ],
        tools: ['Nikto', 'testssl.sh', 'SSLyze', 'Nmap NSE scripts'],
        references: [
            { title: 'OWASP Secure Headers', url: 'https://owasp.org/www-project-secure-headers/' }
        ]
    },
    'WSTG-IDNT': {
        wstgId: 'WSTG-IDNT',
        tips: [
            'Thử username enumeration qua error messages',
            'Kiểm tra account lockout policy',
            'Check forgot password functionality',
            'Tìm default/test accounts'
        ],
        commonPayloads: [
            'admin, administrator, root, test, user',
            'email enumeration via registration',
            'Timing attacks on login'
        ],
        tools: ['Burp Intruder', 'Hydra', 'Medusa'],
        references: []
    },
    'WSTG-ATHN': {
        wstgId: 'WSTG-ATHN',
        tips: [
            'Test brute force protection',
            'Kiểm tra password policy',
            'Check session management sau login',
            'Test remember me functionality'
        ],
        commonPayloads: [
            'Password123!, Qwerty123, Welcome1',
            'SQL injection in login: \' OR 1=1--',
            'Session fixation attacks'
        ],
        tools: ['Burp Suite', 'Hydra', 'John the Ripper', 'Hashcat'],
        references: [
            { title: 'OWASP Authentication Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html' }
        ]
    },
    'WSTG-ATHZ': {
        wstgId: 'WSTG-ATHZ',
        tips: [
            'Test IDOR by changing IDs in URLs',
            'Check horizontal và vertical privilege escalation',
            'Modify hidden form fields',
            'Test direct object references'
        ],
        commonPayloads: [
            '/api/users/1 -> /api/users/2',
            '/admin/* without admin role',
            'role=user -> role=admin in requests'
        ],
        tools: ['Burp Autorize', 'AuthMatrix'],
        references: [
            { title: 'OWASP IDOR Prevention', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Insecure_Direct_Object_Reference_Prevention_Cheat_Sheet.html' }
        ]
    },
    'WSTG-SESS': {
        wstgId: 'WSTG-SESS',
        tips: [
            'Kiểm tra session token entropy',
            'Test session timeout',
            'Check secure và httpOnly flags',
            'Test concurrent sessions'
        ],
        commonPayloads: [
            'Session fixation via URL parameter',
            'Cross-site session hijacking',
            'Session prediction attacks'
        ],
        tools: ['Burp Sequencer', 'Cookie Editor'],
        references: [
            { title: 'OWASP Session Management', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html' }
        ]
    },
    'WSTG-INPV': {
        wstgId: 'WSTG-INPV',
        tips: [
            'Test tất cả input points cho injection',
            'Check upload functionality carefully',
            'Test XSS trong reflected và stored contexts',
            'Fuzz parameters với special characters'
        ],
        commonPayloads: [
            '<script>alert(1)</script>',
            '\' OR 1=1--',
            '{{7*7}} for SSTI',
            '../../../etc/passwd'
        ],
        tools: ['Burp Suite', 'SQLMap', 'XSSer', 'ffuf'],
        references: [
            { title: 'OWASP XSS Prevention', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html' },
            { title: 'OWASP SQL Injection Prevention', url: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html' }
        ]
    },
    'WSTG-ERRH': {
        wstgId: 'WSTG-ERRH',
        tips: [
            'Trigger errors để leak thông tin',
            'Check stack traces trong responses',
            'Test với invalid input types'
        ],
        commonPayloads: [
            'Single quote to trigger SQL errors',
            'Null byte injection',
            'Very long strings'
        ],
        tools: ['Burp Suite', 'Error message analysis'],
        references: []
    },
    'WSTG-CRYP': {
        wstgId: 'WSTG-CRYP',
        tips: [
            'Kiểm tra weak SSL/TLS ciphers',
            'Check padding oracle vulnerabilities',
            'Test certificate validation'
        ],
        commonPayloads: [
            'SSLv2, SSLv3 protocols',
            'MD5, SHA1 signatures',
            'Expired/self-signed certs'
        ],
        tools: ['testssl.sh', 'SSLScan', 'Nmap ssl scripts'],
        references: [
            { title: 'OWASP TLS Cheat Sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Transport_Layer_Security_Cheat_Sheet.html' }
        ]
    },
    'WSTG-BUSN': {
        wstgId: 'WSTG-BUSN',
        tips: [
            'Hiểu business logic trước khi test',
            'Test với negative values, zero amounts',
            'Bypass multi-step processes',
            'Race conditions trong transactions'
        ],
        commonPayloads: [
            'Price: 100 -> Price: -100',
            'Quantity: 1 -> Quantity: 999999',
            'Skip validation steps'
        ],
        tools: ['Burp Repeater', 'Custom scripts'],
        references: [
            { title: 'OWASP Business Logic Testing', url: 'https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/10-Business_Logic_Testing/' }
        ]
    },
    'WSTG-CLNT': {
        wstgId: 'WSTG-CLNT',
        tips: [
            'Check DOM-based XSS',
            'Test WebSocket security',
            'Kiểm tra client-side validation bypass',
            'Check postMessage handlers'
        ],
        commonPayloads: [
            'javascript:alert(1)',
            'data:text/html,<script>alert(1)</script>',
            'DOM clobbering'
        ],
        tools: ['Browser DevTools', 'DOM Invader'],
        references: []
    },
    'WSTG-APIT': {
        wstgId: 'WSTG-APIT',
        tips: [
            'Test API rate limiting',
            'Check API key exposure',
            'Test mass assignment vulnerabilities',
            'GraphQL introspection attacks'
        ],
        commonPayloads: [
            '__typename introspection',
            'Excessive data exposure in responses',
            'Broken function level authorization'
        ],
        tools: ['Postman', 'Burp Suite', 'GraphQL Voyager'],
        references: [
            { title: 'OWASP API Security Top 10', url: 'https://owasp.org/API-Security/' }
        ]
    }
};

const KnowledgeBase: React.FC<KnowledgeBaseProps> = ({ selectedTest }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

    // Get KB entry for selected test
    const currentKB = useMemo(() => {
        if (!selectedTest) return null;
        const prefix = selectedTest.id.split('-').slice(0, 2).join('-');
        return KB_DATA[prefix] || null;
    }, [selectedTest]);

    // Filter categories based on search
    const filteredCategories = useMemo(() => {
        if (!searchQuery) return Object.entries(KB_DATA);
        return Object.entries(KB_DATA).filter(([key, entry]) =>
            key.toLowerCase().includes(searchQuery.toLowerCase()) ||
            entry.tips.some(t => t.toLowerCase().includes(searchQuery.toLowerCase())) ||
            entry.commonPayloads.some(p => p.toLowerCase().includes(searchQuery.toLowerCase()))
        );
    }, [searchQuery]);

    return (
        <>
            {/* Quick Tips for Selected Test */}
            {currentKB && (
                <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-4 mb-4">
                    <div className="flex items-center gap-2 text-amber-700 dark:text-amber-300 font-medium mb-3">
                        <Lightbulb className="w-4 h-4" />
                        Tips nhanh cho {currentKB.wstgId}
                    </div>
                    <ul className="space-y-1 text-sm text-amber-800 dark:text-amber-200">
                        {currentKB.tips.slice(0, 3).map((tip, i) => (
                            <li key={i} className="flex items-start gap-2">
                                <span className="text-amber-500">•</span>
                                {tip}
                            </li>
                        ))}
                    </ul>
                    <button
                        onClick={() => { setIsOpen(true); setExpandedCategory(currentKB.wstgId); }}
                        className="mt-2 text-xs text-amber-600 dark:text-amber-400 hover:underline"
                    >
                        Xem thêm →
                    </button>
                </div>
            )}

            {/* Full Knowledge Base Button */}
            <button
                onClick={() => setIsOpen(true)}
                className="flex items-center gap-2 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 dark:bg-emerald-900/30 dark:hover:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 rounded-lg text-sm font-medium transition-colors"
            >
                <BookOpen className="w-4 h-4" />
                Knowledge Base
            </button>

            {/* Modal */}
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col">
                        {/* Header */}
                        <div className="p-4 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between">
                            <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                                <BookOpen className="w-5 h-5" />
                                <h2 className="text-lg font-bold">WSTG Knowledge Base</h2>
                            </div>
                            <button
                                onClick={() => setIsOpen(false)}
                                className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg"
                            >
                                ×
                            </button>
                        </div>

                        {/* Search */}
                        <div className="p-4 border-b border-slate-200 dark:border-slate-700">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={e => setSearchQuery(e.target.value)}
                                    placeholder="Tìm tips, payloads, tools..."
                                    className="w-full pl-10 pr-4 py-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm"
                                />
                            </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 overflow-y-auto p-4">
                            <div className="space-y-3">
                                {filteredCategories.map(([key, entry]) => (
                                    <div key={key} className="border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden">
                                        <button
                                            onClick={() => setExpandedCategory(expandedCategory === key ? null : key)}
                                            className="w-full flex items-center justify-between p-3 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
                                        >
                                            <span className="font-medium text-slate-800 dark:text-slate-200">{key}</span>
                                            <ChevronDown className={`w-4 h-4 transition-transform ${expandedCategory === key ? 'rotate-180' : ''}`} />
                                        </button>

                                        {expandedCategory === key && (
                                            <div className="p-4 space-y-4">
                                                {/* Tips */}
                                                <div>
                                                    <div className="flex items-center gap-2 text-amber-600 dark:text-amber-400 font-medium mb-2">
                                                        <Lightbulb className="w-4 h-4" />
                                                        Tips
                                                    </div>
                                                    <ul className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                                                        {entry.tips.map((tip, i) => (
                                                            <li key={i}>• {tip}</li>
                                                        ))}
                                                    </ul>
                                                </div>

                                                {/* Payloads */}
                                                {entry.commonPayloads.length > 0 && (
                                                    <div>
                                                        <div className="flex items-center gap-2 text-purple-600 dark:text-purple-400 font-medium mb-2">
                                                            <Code className="w-4 h-4" />
                                                            Common Payloads
                                                        </div>
                                                        <div className="bg-slate-900 rounded-lg p-3">
                                                            {entry.commonPayloads.map((payload, i) => (
                                                                <code key={i} className="block text-xs text-green-400 font-mono mb-1">{payload}</code>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Tools */}
                                                {entry.tools.length > 0 && (
                                                    <div>
                                                        <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 font-medium mb-2">
                                                            <Shield className="w-4 h-4" />
                                                            Tools
                                                        </div>
                                                        <div className="flex flex-wrap gap-2">
                                                            {entry.tools.map((tool, i) => (
                                                                <span key={i} className="px-2 py-1 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 rounded text-xs">
                                                                    {tool}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* References */}
                                                {entry.references.length > 0 && (
                                                    <div>
                                                        <div className="text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">References</div>
                                                        <div className="space-y-1">
                                                            {entry.references.map((ref, i) => (
                                                                <a
                                                                    key={i}
                                                                    href={ref.url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="flex items-center gap-1 text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
                                                                >
                                                                    <ExternalLink className="w-3 h-3" />
                                                                    {ref.title}
                                                                </a>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default KnowledgeBase;
