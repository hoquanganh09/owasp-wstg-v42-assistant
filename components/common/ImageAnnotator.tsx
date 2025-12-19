import React, { useState, useRef, useEffect } from 'react';
import { Pencil, Square, Circle, Type, ArrowRight, Undo, Redo, Download, Trash2, X, Check } from 'lucide-react';

interface ImageAnnotatorProps {
    imageUrl: string;
    onSave: (annotatedImageUrl: string) => void;
    onClose: () => void;
}

type Tool = 'pen' | 'rect' | 'circle' | 'arrow' | 'text';
type HistoryAction = { imageData: ImageData };

const ImageAnnotator: React.FC<ImageAnnotatorProps> = ({ imageUrl, onSave, onClose }) => {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [isDrawing, setIsDrawing] = useState(false);
    const [startPoint, setStartPoint] = useState({ x: 0, y: 0 });
    const [currentTool, setCurrentTool] = useState<Tool>('pen');
    const [color, setColor] = useState('#ef4444'); // red
    const [lineWidth, setLineWidth] = useState(3);
    const [history, setHistory] = useState<HistoryAction[]>([]);
    const [historyIndex, setHistoryIndex] = useState(-1);
    const [textInput, setTextInput] = useState('');
    const [textPosition, setTextPosition] = useState<{ x: number; y: number } | null>(null);
    const [imageLoaded, setImageLoaded] = useState(false);

    // Load image
    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
            // Set canvas size to image size (max 1000px)
            const maxWidth = Math.min(img.width, 1000);
            const ratio = maxWidth / img.width;
            canvas.width = img.width * ratio;
            canvas.height = img.height * ratio;

            ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

            // Save initial state
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            setHistory([{ imageData }]);
            setHistoryIndex(0);
            setImageLoaded(true);
        };
        img.src = imageUrl;
    }, [imageUrl]);

    const saveState = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const newHistory = history.slice(0, historyIndex + 1);
        newHistory.push({ imageData });
        setHistory(newHistory);
        setHistoryIndex(newHistory.length - 1);
    };

    const undo = () => {
        if (historyIndex <= 0) return;
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const newIndex = historyIndex - 1;
        ctx.putImageData(history[newIndex].imageData, 0, 0);
        setHistoryIndex(newIndex);
    };

    const redo = () => {
        if (historyIndex >= history.length - 1) return;
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const newIndex = historyIndex + 1;
        ctx.putImageData(history[newIndex].imageData, 0, 0);
        setHistoryIndex(newIndex);
    };

    const getMousePos = (e: React.MouseEvent) => {
        const canvas = canvasRef.current;
        if (!canvas) return { x: 0, y: 0 };

        const rect = canvas.getBoundingClientRect();
        const scaleX = canvas.width / rect.width;
        const scaleY = canvas.height / rect.height;

        return {
            x: (e.clientX - rect.left) * scaleX,
            y: (e.clientY - rect.top) * scaleY
        };
    };

    const startDrawing = (e: React.MouseEvent) => {
        if (currentTool === 'text') {
            setTextPosition(getMousePos(e));
            return;
        }

        setIsDrawing(true);
        setStartPoint(getMousePos(e));

        if (currentTool === 'pen') {
            const canvas = canvasRef.current;
            if (!canvas) return;
            const ctx = canvas.getContext('2d');
            if (!ctx) return;

            ctx.beginPath();
            ctx.moveTo(startPoint.x, startPoint.y);
        }
    };

    const draw = (e: React.MouseEvent) => {
        if (!isDrawing) return;

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const pos = getMousePos(e);

        if (currentTool === 'pen') {
            ctx.strokeStyle = color;
            ctx.lineWidth = lineWidth;
            ctx.lineCap = 'round';
            ctx.lineTo(pos.x, pos.y);
            ctx.stroke();
        }
    };

    const stopDrawing = (e: React.MouseEvent) => {
        if (!isDrawing) return;
        setIsDrawing(false);

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const endPoint = getMousePos(e);
        ctx.strokeStyle = color;
        ctx.lineWidth = lineWidth;
        ctx.lineCap = 'round';

        if (currentTool === 'rect') {
            ctx.strokeRect(
                startPoint.x,
                startPoint.y,
                endPoint.x - startPoint.x,
                endPoint.y - startPoint.y
            );
        } else if (currentTool === 'circle') {
            const radiusX = Math.abs(endPoint.x - startPoint.x) / 2;
            const radiusY = Math.abs(endPoint.y - startPoint.y) / 2;
            const centerX = startPoint.x + (endPoint.x - startPoint.x) / 2;
            const centerY = startPoint.y + (endPoint.y - startPoint.y) / 2;

            ctx.beginPath();
            ctx.ellipse(centerX, centerY, radiusX, radiusY, 0, 0, 2 * Math.PI);
            ctx.stroke();
        } else if (currentTool === 'arrow') {
            // Draw line
            ctx.beginPath();
            ctx.moveTo(startPoint.x, startPoint.y);
            ctx.lineTo(endPoint.x, endPoint.y);
            ctx.stroke();

            // Draw arrowhead
            const angle = Math.atan2(endPoint.y - startPoint.y, endPoint.x - startPoint.x);
            const headLength = 15;

            ctx.beginPath();
            ctx.moveTo(endPoint.x, endPoint.y);
            ctx.lineTo(
                endPoint.x - headLength * Math.cos(angle - Math.PI / 6),
                endPoint.y - headLength * Math.sin(angle - Math.PI / 6)
            );
            ctx.moveTo(endPoint.x, endPoint.y);
            ctx.lineTo(
                endPoint.x - headLength * Math.cos(angle + Math.PI / 6),
                endPoint.y - headLength * Math.sin(angle + Math.PI / 6)
            );
            ctx.stroke();
        }

        saveState();
    };

    const addText = () => {
        if (!textPosition || !textInput.trim()) return;

        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        ctx.font = `${lineWidth * 6}px Arial`;
        ctx.fillStyle = color;
        ctx.fillText(textInput, textPosition.x, textPosition.y);

        setTextInput('');
        setTextPosition(null);
        saveState();
    };

    const clearAll = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx || history.length === 0) return;

        ctx.putImageData(history[0].imageData, 0, 0);
        setHistory([history[0]]);
        setHistoryIndex(0);
    };

    const handleSave = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const dataUrl = canvas.toDataURL('image/png');
        onSave(dataUrl);
    };

    const tools = [
        { id: 'pen', icon: Pencil, label: 'Vẽ tự do' },
        { id: 'rect', icon: Square, label: 'Hình chữ nhật' },
        { id: 'circle', icon: Circle, label: 'Hình elip' },
        { id: 'arrow', icon: ArrowRight, label: 'Mũi tên' },
        { id: 'text', icon: Type, label: 'Văn bản' },
    ];

    const colors = ['#ef4444', '#f97316', '#eab308', '#22c55e', '#3b82f6', '#8b5cf6', '#000000', '#ffffff'];

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-2xl max-w-[95vw] max-h-[95vh] overflow-hidden flex flex-col">
                {/* Toolbar */}
                <div className="p-3 border-b border-slate-200 dark:border-slate-700 flex items-center gap-4 flex-wrap">
                    {/* Tools */}
                    <div className="flex gap-1">
                        {tools.map(tool => (
                            <button
                                key={tool.id}
                                onClick={() => setCurrentTool(tool.id as Tool)}
                                className={`p-2 rounded ${currentTool === tool.id
                                        ? 'bg-indigo-100 dark:bg-indigo-900 text-indigo-600'
                                        : 'hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400'
                                    }`}
                                title={tool.label}
                            >
                                <tool.icon className="w-5 h-5" />
                            </button>
                        ))}
                    </div>

                    <div className="w-px h-6 bg-slate-300 dark:bg-slate-600" />

                    {/* Colors */}
                    <div className="flex gap-1">
                        {colors.map(c => (
                            <button
                                key={c}
                                onClick={() => setColor(c)}
                                className={`w-6 h-6 rounded-full border-2 ${color === c ? 'border-indigo-500' : 'border-transparent'
                                    }`}
                                style={{ backgroundColor: c }}
                            />
                        ))}
                    </div>

                    <div className="w-px h-6 bg-slate-300 dark:bg-slate-600" />

                    {/* Line Width */}
                    <div className="flex items-center gap-2">
                        <span className="text-xs text-slate-500">Độ dày:</span>
                        <input
                            type="range"
                            min="1"
                            max="10"
                            value={lineWidth}
                            onChange={e => setLineWidth(Number(e.target.value))}
                            className="w-20"
                        />
                    </div>

                    <div className="w-px h-6 bg-slate-300 dark:bg-slate-600" />

                    {/* Actions */}
                    <div className="flex gap-1">
                        <button
                            onClick={undo}
                            disabled={historyIndex <= 0}
                            className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 disabled:opacity-30"
                            title="Undo"
                        >
                            <Undo className="w-5 h-5" />
                        </button>
                        <button
                            onClick={redo}
                            disabled={historyIndex >= history.length - 1}
                            className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400 disabled:opacity-30"
                            title="Redo"
                        >
                            <Redo className="w-5 h-5" />
                        </button>
                        <button
                            onClick={clearAll}
                            className="p-2 rounded hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-400"
                            title="Xóa tất cả"
                        >
                            <Trash2 className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="flex-1" />

                    {/* Save/Cancel */}
                    <div className="flex gap-2">
                        <button
                            onClick={onClose}
                            className="flex items-center gap-1 px-3 py-1.5 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 rounded"
                        >
                            <X className="w-4 h-4" />
                            Hủy
                        </button>
                        <button
                            onClick={handleSave}
                            className="flex items-center gap-1 px-3 py-1.5 bg-indigo-600 text-white rounded hover:bg-indigo-700"
                        >
                            <Check className="w-4 h-4" />
                            Lưu
                        </button>
                    </div>
                </div>

                {/* Canvas */}
                <div className="flex-1 overflow-auto p-4 bg-slate-100 dark:bg-slate-900 flex items-center justify-center">
                    {!imageLoaded && (
                        <div className="text-slate-400">Đang tải ảnh...</div>
                    )}
                    <canvas
                        ref={canvasRef}
                        onMouseDown={startDrawing}
                        onMouseMove={draw}
                        onMouseUp={stopDrawing}
                        onMouseLeave={stopDrawing}
                        className="max-w-full cursor-crosshair shadow-lg"
                        style={{ display: imageLoaded ? 'block' : 'none' }}
                    />
                </div>

                {/* Text Input Modal */}
                {textPosition && (
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 bg-white dark:bg-slate-700 p-3 rounded-lg shadow-xl flex gap-2">
                        <input
                            type="text"
                            value={textInput}
                            onChange={e => setTextInput(e.target.value)}
                            placeholder="Nhập văn bản..."
                            className="px-3 py-1.5 border border-slate-300 dark:border-slate-600 rounded text-sm w-48"
                            autoFocus
                            onKeyDown={e => e.key === 'Enter' && addText()}
                        />
                        <button
                            onClick={addText}
                            className="px-3 py-1.5 bg-indigo-600 text-white rounded text-sm"
                        >
                            Thêm
                        </button>
                        <button
                            onClick={() => setTextPosition(null)}
                            className="px-3 py-1.5 text-slate-500 text-sm"
                        >
                            Hủy
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ImageAnnotator;
