/**
 * Project Templates - Pre-configured test case sets for common scenarios
 */
import { ProjectTemplate, TestStatus } from '../types';

export const PROJECT_TEMPLATES: ProjectTemplate[] = [
    {
        id: 'web-app-standard',
        name: 'Web Application Standard',
        description: 'Kiểm tra bảo mật toàn diện cho web application thông thường',
        icon: 'Globe',
        category: 'web',
        tags: ['web', 'standard'],
        testCases: [
            // Information Gathering
            { title: 'Fingerprint Web Server', wstgId: 'WSTG-INFO-02', description: 'Xác định loại và phiên bản web server', status: TestStatus.NOT_STARTED, severity: 'Info', notes: '', target: 'Server' },
            { title: 'Review Webserver Metafiles', wstgId: 'WSTG-INFO-03', description: 'Kiểm tra robots.txt, sitemap.xml', status: TestStatus.NOT_STARTED, severity: 'Info', notes: '', target: 'Server' },
            { title: 'Enumerate Applications', wstgId: 'WSTG-INFO-04', description: 'Liệt kê các ứng dụng trên server', status: TestStatus.NOT_STARTED, severity: 'Info', notes: '', target: 'Server' },
            { title: 'Map Application Architecture', wstgId: 'WSTG-INFO-10', description: 'Vẽ sơ đồ kiến trúc ứng dụng', status: TestStatus.NOT_STARTED, severity: 'Info', notes: '', target: 'Server' },

            // Authentication
            { title: 'Test Default Credentials', wstgId: 'WSTG-ATHN-02', description: 'Kiểm tra credentials mặc định', status: TestStatus.NOT_STARTED, severity: 'Critical', notes: '', target: 'Login' },
            { title: 'Test Weak Lock Out', wstgId: 'WSTG-ATHN-03', description: 'Kiểm tra cơ chế khóa tài khoản', status: TestStatus.NOT_STARTED, severity: 'Medium', notes: '', target: 'Login' },
            { title: 'Test Auth Bypass', wstgId: 'WSTG-ATHN-04', description: 'Bypass authentication', status: TestStatus.NOT_STARTED, severity: 'Critical', notes: '', target: 'Login' },
            { title: 'Test Password Reset', wstgId: 'WSTG-ATHN-09', description: 'Kiểm tra chức năng reset password', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'Forgot Password' },

            // Authorization
            { title: 'Test Directory Traversal', wstgId: 'WSTG-ATHZ-01', description: 'Path traversal attacks', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'File Access' },
            { title: 'Test Privilege Escalation', wstgId: 'WSTG-ATHZ-03', description: 'Leo thang đặc quyền', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'User Functions' },
            { title: 'Test IDOR', wstgId: 'WSTG-ATHZ-04', description: 'Insecure Direct Object References', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'User Data' },

            // Session Management
            { title: 'Test Session Cookies', wstgId: 'WSTG-SESS-02', description: 'Kiểm tra cookie attributes', status: TestStatus.NOT_STARTED, severity: 'Medium', notes: '', target: 'Cookies' },
            { title: 'Test Session Fixation', wstgId: 'WSTG-SESS-03', description: 'Session fixation attack', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'Session' },
            { title: 'Test CSRF', wstgId: 'WSTG-SESS-05', description: 'Cross-Site Request Forgery', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'Forms' },

            // Input Validation
            { title: 'Test Reflected XSS', wstgId: 'WSTG-INPV-01', description: 'Reflected Cross-Site Scripting', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'Search/Input' },
            { title: 'Test Stored XSS', wstgId: 'WSTG-INPV-02', description: 'Stored Cross-Site Scripting', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'User Content' },
            { title: 'Test SQL Injection', wstgId: 'WSTG-INPV-05', description: 'SQL Injection attacks', status: TestStatus.NOT_STARTED, severity: 'Critical', notes: '', target: 'Database Queries' },
            { title: 'Test Command Injection', wstgId: 'WSTG-INPV-12', description: 'OS Command Injection', status: TestStatus.NOT_STARTED, severity: 'Critical', notes: '', target: 'System Commands' },
            { title: 'Test File Upload', wstgId: 'WSTG-INPV-12', description: 'Malicious file upload', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'Upload' },
        ]
    },
    {
        id: 'api-restful',
        name: 'REST API Security',
        description: 'Kiểm tra bảo mật cho RESTful API',
        icon: 'Zap',
        category: 'api',
        tags: ['api', 'rest', 'json'],
        testCases: [
            { title: 'API Authentication', wstgId: 'WSTG-ATHN-04', description: 'Kiểm tra JWT/OAuth tokens', status: TestStatus.NOT_STARTED, severity: 'Critical', notes: '', target: '/api/auth' },
            { title: 'API Rate Limiting', wstgId: 'WSTG-ATHN-03', description: 'Test rate limiting mechanisms', status: TestStatus.NOT_STARTED, severity: 'Medium', notes: '', target: '/api/*' },
            { title: 'API IDOR', wstgId: 'WSTG-ATHZ-04', description: 'Object reference vulnerabilities', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: '/api/users/{id}' },
            { title: 'Mass Assignment', wstgId: 'WSTG-ATHZ-03', description: 'Test mass assignment attacks', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'POST/PUT endpoints' },
            { title: 'API SQL Injection', wstgId: 'WSTG-INPV-05', description: 'SQLi in API parameters', status: TestStatus.NOT_STARTED, severity: 'Critical', notes: '', target: 'Query params' },
            { title: 'API Input Validation', wstgId: 'WSTG-INPV-01', description: 'Test input validation', status: TestStatus.NOT_STARTED, severity: 'Medium', notes: '', target: 'Request body' },
            { title: 'CORS Configuration', wstgId: 'WSTG-CONF-03', description: 'Check CORS headers', status: TestStatus.NOT_STARTED, severity: 'Medium', notes: '', target: 'API Headers' },
            { title: 'API Versioning', wstgId: 'WSTG-INFO-06', description: 'Test old API versions', status: TestStatus.NOT_STARTED, severity: 'Low', notes: '', target: '/api/v1, /api/v2' },
            { title: 'Sensitive Data Exposure', wstgId: 'WSTG-INFO-05', description: 'Check for data leakage', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'API Responses' },
            { title: 'HTTP Methods', wstgId: 'WSTG-CONF-06', description: 'Test allowed HTTP methods', status: TestStatus.NOT_STARTED, severity: 'Low', notes: '', target: 'OPTIONS' },
        ]
    },
    {
        id: 'ecommerce',
        name: 'E-Commerce Platform',
        description: 'Kiểm tra cho website thương mại điện tử',
        icon: 'ShoppingCart',
        category: 'web',
        tags: ['ecommerce', 'payment', 'cart'],
        testCases: [
            { title: 'Price Manipulation', wstgId: 'WSTG-BUSL-02', description: 'Thay đổi giá trong request', status: TestStatus.NOT_STARTED, severity: 'Critical', notes: '', target: 'Cart/Checkout' },
            { title: 'Coupon Abuse', wstgId: 'WSTG-BUSL-04', description: 'Multiple coupon usage', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'Coupon System' },
            { title: 'Inventory Manipulation', wstgId: 'WSTG-BUSL-08', description: 'Bypass stock limits', status: TestStatus.NOT_STARTED, severity: 'Medium', notes: '', target: 'Inventory' },
            { title: 'Order Status Manipulation', wstgId: 'WSTG-ATHZ-04', description: 'Change order status', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'Orders' },
            { title: 'Payment Bypass', wstgId: 'WSTG-BUSL-09', description: 'Skip payment step', status: TestStatus.NOT_STARTED, severity: 'Critical', notes: '', target: 'Payment Flow' },
            { title: 'User Account IDOR', wstgId: 'WSTG-ATHZ-04', description: 'Access other user orders', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'My Orders' },
            { title: 'Credit Card Data', wstgId: 'WSTG-CRYP-03', description: 'Check card data storage', status: TestStatus.NOT_STARTED, severity: 'Critical', notes: '', target: 'Payment' },
            { title: 'Session After Checkout', wstgId: 'WSTG-SESS-06', description: 'Session after payment', status: TestStatus.NOT_STARTED, severity: 'Medium', notes: '', target: 'Post-Payment' },
            { title: 'Review System XSS', wstgId: 'WSTG-INPV-02', description: 'XSS in product reviews', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'Reviews' },
            { title: 'Search SQL Injection', wstgId: 'WSTG-INPV-05', description: 'SQLi in product search', status: TestStatus.NOT_STARTED, severity: 'Critical', notes: '', target: 'Search' },
        ]
    },
    {
        id: 'admin-panel',
        name: 'Admin Panel',
        description: 'Kiểm tra cho hệ thống quản trị',
        icon: 'Shield',
        category: 'web',
        tags: ['admin', 'dashboard', 'management'],
        testCases: [
            { title: 'Admin Login Brute Force', wstgId: 'WSTG-ATHN-03', description: 'Brute force admin credentials', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: '/admin/login' },
            { title: 'Admin Default Credentials', wstgId: 'WSTG-ATHN-02', description: 'Test default admin passwords', status: TestStatus.NOT_STARTED, severity: 'Critical', notes: '', target: '/admin/login' },
            { title: 'Role Bypass', wstgId: 'WSTG-ATHZ-02', description: 'User to admin escalation', status: TestStatus.NOT_STARTED, severity: 'Critical', notes: '', target: 'Role System' },
            { title: 'Admin CSRF', wstgId: 'WSTG-SESS-05', description: 'CSRF on admin actions', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'Admin Actions' },
            { title: 'File Manager Vuln', wstgId: 'WSTG-INPV-12', description: 'Upload shell via file manager', status: TestStatus.NOT_STARTED, severity: 'Critical', notes: '', target: 'File Manager' },
            { title: 'SQL Injection in Reports', wstgId: 'WSTG-INPV-05', description: 'SQLi in admin reports', status: TestStatus.NOT_STARTED, severity: 'Critical', notes: '', target: 'Reports' },
            { title: 'User Management IDOR', wstgId: 'WSTG-ATHZ-04', description: 'Access other admin data', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'User Management' },
            { title: 'Config File Access', wstgId: 'WSTG-CONF-04', description: 'Access sensitive configs', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'Config Files' },
            { title: 'Log Injection', wstgId: 'WSTG-INPV-11', description: 'Inject into logs', status: TestStatus.NOT_STARTED, severity: 'Medium', notes: '', target: 'Log System' },
            { title: 'Backup Files Exposure', wstgId: 'WSTG-CONF-04', description: 'Find backup files', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'Backup' },
        ]
    },
    {
        id: 'mobile-api',
        name: 'Mobile App Backend',
        description: 'API backend cho ứng dụng mobile',
        icon: 'Smartphone',
        category: 'mobile',
        tags: ['mobile', 'api', 'app'],
        testCases: [
            { title: 'Certificate Pinning Bypass', wstgId: 'WSTG-CRYP-01', description: 'Bypass SSL pinning', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'Mobile App' },
            { title: 'API Key Exposure', wstgId: 'WSTG-INFO-05', description: 'API keys in APK', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'APK Analysis' },
            { title: 'JWT Token Manipulation', wstgId: 'WSTG-ATHN-04', description: 'Modify JWT tokens', status: TestStatus.NOT_STARTED, severity: 'Critical', notes: '', target: 'Auth Tokens' },
            { title: 'Device ID Spoofing', wstgId: 'WSTG-ATHN-04', description: 'Spoof device identifiers', status: TestStatus.NOT_STARTED, severity: 'Medium', notes: '', target: 'Device Auth' },
            { title: 'Push Notification Abuse', wstgId: 'WSTG-BUSL-05', description: 'Manipulate push tokens', status: TestStatus.NOT_STARTED, severity: 'Medium', notes: '', target: 'Push Notifications' },
            { title: 'Deep Link Injection', wstgId: 'WSTG-INPV-01', description: 'Malicious deep links', status: TestStatus.NOT_STARTED, severity: 'Medium', notes: '', target: 'Deep Links' },
            { title: 'Biometric Bypass', wstgId: 'WSTG-ATHN-04', description: 'Bypass fingerprint/face', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'Biometric Auth' },
            { title: 'Local Data Storage', wstgId: 'WSTG-INFO-05', description: 'Sensitive data in storage', status: TestStatus.NOT_STARTED, severity: 'High', notes: '', target: 'Local Storage' },
        ]
    }
];

export const getTemplateById = (id: string): ProjectTemplate | undefined => {
    return PROJECT_TEMPLATES.find(t => t.id === id);
};

export const getTemplatesByCategory = (category: string): ProjectTemplate[] => {
    return PROJECT_TEMPLATES.filter(t => t.category === category);
};
