import React from 'react';

interface MarkdownPreviewProps {
    content: string;
    className?: string;
}

/**
 * Simple Markdown preview with basic formatting support
 * Supports: headers, bold, italic, code blocks, lists, links, images
 */
const MarkdownPreview: React.FC<MarkdownPreviewProps> = ({ content, className = '' }) => {
    const parseMarkdown = (text: string): string => {
        if (!text) return '';

        let html = text
            // Escape HTML
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')

            // Code blocks (must be before inline code)
            .replace(/```(\w+)?\n([\s\S]*?)```/g, '<pre class="bg-slate-800 text-slate-100 p-3 rounded-lg overflow-x-auto text-sm my-2"><code>$2</code></pre>')

            // Inline code
            .replace(/`([^`]+)`/g, '<code class="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded text-sm font-mono">$1</code>')

            // Headers
            .replace(/^### (.+)$/gm, '<h3 class="text-lg font-bold text-slate-900 mt-4 mb-2">$1</h3>')
            .replace(/^## (.+)$/gm, '<h2 class="text-xl font-bold text-slate-900 mt-4 mb-2">$1</h2>')
            .replace(/^# (.+)$/gm, '<h1 class="text-2xl font-bold text-slate-900 mt-4 mb-2">$1</h1>')

            // Bold and italic
            .replace(/\*\*(.+?)\*\*/g, '<strong class="font-bold">$1</strong>')
            .replace(/\*(.+?)\*/g, '<em class="italic">$1</em>')
            .replace(/__(.+?)__/g, '<strong class="font-bold">$1</strong>')
            .replace(/_(.+?)_/g, '<em class="italic">$1</em>')

            // Links
            .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener" class="text-indigo-600 hover:underline">$1</a>')

            // Images (base64 or URL)
            .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, '<img src="$2" alt="$1" class="max-w-full h-auto rounded-lg my-2 border border-slate-200" />')

            // Unordered lists
            .replace(/^[\-\*] (.+)$/gm, '<li class="ml-4">• $1</li>')

            // Ordered lists
            .replace(/^\d+\. (.+)$/gm, '<li class="ml-4 list-decimal">$1</li>')

            // Blockquotes
            .replace(/^> (.+)$/gm, '<blockquote class="border-l-4 border-slate-300 pl-4 text-slate-600 italic my-2">$1</blockquote>')

            // Horizontal rule
            .replace(/^---$/gm, '<hr class="my-4 border-slate-200" />')

            // Line breaks
            .replace(/\n\n/g, '</p><p class="mb-2">')
            .replace(/\n/g, '<br />');

        return `<p class="mb-2">${html}</p>`;
    };

    return (
        <div
            className={`prose prose-sm max-w-none ${className}`}
            dangerouslySetInnerHTML={{ __html: parseMarkdown(content) }}
        />
    );
};

export default MarkdownPreview;
