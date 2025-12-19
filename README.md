<div align="center">

# 🔒 OWASP WSTG v4.2 Assistant

**Công cụ hỗ trợ kiểm thử bảo mật web theo chuẩn OWASP Web Security Testing Guide v4.2**

[![React](https://img.shields.io/badge/React-19.2-61DAFB?logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.8-3178C6?logo=typescript)](https://www.typescriptlang.org/)
[![Gemini AI](https://img.shields.io/badge/Gemini-AI-8E75B2?logo=google)](https://ai.google.dev/)
[![License](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

[Demo](#demo) • [Tính năng](#-tính-năng) • [Cài đặt](#-cài-đặt) • [Sử dụng](#-sử-dụng) • [Đóng góp](#-đóng-góp)

</div>

---

## 📖 Giới thiệu

OWASP WSTG v4.2 Assistant là một ứng dụng web hiện đại giúp pentester thực hiện kiểm thử bảo mật theo chuẩn OWASP WSTG (Web Security Testing Guide) phiên bản 4.2. Ứng dụng tích hợp AI để hỗ trợ phân tích và tư vấn bảo mật.

## ✨ Tính năng

### 📚 WSTG Guide
- **Danh sách đầy đủ** 91 bài test theo OWASP WSTG v4.2
- **Hướng dẫn chi tiết** từng bước thực hiện
- **Payload mẫu** cho từng loại tấn công
- **Theo dõi tiến độ** với trạng thái: Not Started, In Progress, Completed, Not Bug

### 🗂️ Quản lý Dự án
- **Tạo & quản lý** nhiều dự án pentest
- **Test cases** với đầy đủ thông tin: title, description, severity, PoC, impact...
- **CVSS Calculator** v3.1 tính điểm tự động
- **Export** báo cáo: CSV, JSON, HTML, Markdown
- **Import/Export** backup dự án

### 🤖 AI Security Assistant
- **Chat thông minh** với Gemini AI
- **Phân tích HTTP Request** tự động sinh test cases
- **Tra cứu CWE/CVE** liên quan
- **Hỗ trợ upload** hình ảnh và file log
- **Ngữ cảnh thông minh** theo bài test đang xem

### 🎨 UI/UX
- **Responsive design** hỗ trợ mobile
- **Dark/Light mode** (đang phát triển)
- **Toast notifications** thông báo realtime
- **Offline indicator** phát hiện mất mạng
- **Loading skeletons** trải nghiệm mượt mà

## 🚀 Cài đặt

### Yêu cầu
- Node.js 18+
- npm hoặc yarn
- Gemini API Key ([Lấy tại đây](https://aistudio.google.com/apikey))

### Bước cài đặt

```bash
# Clone repository
git clone https://github.com/your-username/owasp-wstg-v42-assistant.git
cd owasp-wstg-v42-assistant

# Cài đặt dependencies
npm install

# Tạo file .env.local và thêm API key
echo "GEMINI_API_KEY=your_api_key_here" > .env.local

# Chạy development server
npm run dev
```

Truy cập http://localhost:3000

## 📁 Cấu trúc dự án

```
owasp-wstg-v42-assistant/
├── components/           # React components
│   ├── common/          # Shared components (Toast, Loading, ErrorBoundary)
│   ├── AIChat.tsx       # AI chat widget
│   ├── ProjectManager.tsx # Quản lý dự án
│   ├── Sidebar.tsx      # Navigation sidebar
│   └── TestDetail.tsx   # Chi tiết bài test
├── hooks/               # Custom React hooks
│   ├── useLocalStorage.ts
│   └── useCVSSCalculator.ts
├── services/            # API services
│   └── geminiService.ts # Gemini AI integration
├── utils/               # Utility functions
│   ├── helpers.ts
│   └── export.ts
├── tests/               # Unit tests
├── types.ts             # TypeScript definitions
├── constants.ts         # WSTG data
└── App.tsx              # Main component
```

## 💡 Sử dụng

### Guide Mode
1. Chọn **Guide** trong sidebar
2. Duyệt theo category (INFO, CONF, IDNT, ATHN, ATHZ, SESS, INPV...)
3. Click vào bài test để xem chi tiết
4. Cập nhật trạng thái và ghi chú

### Project Mode
1. Chọn **Projects** trong sidebar
2. Click **+** để tạo project mới
3. Thêm test cases thủ công hoặc dùng AI phân tích
4. Điền PoC, Impact, Recommendation
5. Export báo cáo khi hoàn thành

### AI Chat
1. Click icon chat góc phải dưới
2. Đặt câu hỏi về bảo mật
3. Upload hình ảnh/log để phân tích
4. AI sẽ trả lời dựa trên context hiện tại

## 🧪 Testing

```bash
# Chạy tests
npm run test

# Chạy tests với coverage
npm run test:coverage

# Chạy tests watch mode
npm run test:watch
```

## 🛠️ Scripts

| Script | Mô tả |
|--------|-------|
| `npm run dev` | Chạy development server |
| `npm run build` | Build production |
| `npm run preview` | Preview production build |
| `npm run test` | Chạy unit tests |
| `npm run test:coverage` | Test với coverage report |

## 🤝 Đóng góp

Mọi đóng góp đều được chào đón! Xem [CONTRIBUTING.md](CONTRIBUTING.md) để biết thêm chi tiết.

1. Fork repository
2. Tạo branch mới (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Mở Pull Request

## 📝 License

Dự án được phân phối theo giấy phép MIT. Xem file [LICENSE](LICENSE) để biết thêm chi tiết.

## 🙏 Acknowledgments

- [OWASP Foundation](https://owasp.org/) - WSTG Documentation
- [Google Gemini](https://ai.google.dev/) - AI API
- [React](https://react.dev/) - UI Framework
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Lucide Icons](https://lucide.dev/) - Icons

---

<div align="center">

Made with ❤️ by Security Enthusiasts

</div>
