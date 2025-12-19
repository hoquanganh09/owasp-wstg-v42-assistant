import React, { useState } from 'react';
import { Sparkles, Loader2, Copy, Check, Zap, Code, Shield, AlertTriangle } from 'lucide-react';
import { ProjectTestCase } from '../../types';
import { generatePoCCode, generateRemediationCode } from '../../services/aiGenerators';

interface AIPoCSuggesterProps {
    testCase: ProjectTestCase;
    onInsertPoC: (poc: string) => void;
}

const AIPoCSuggester: React.FC<AIPoCSuggesterProps> = ({ testCase, onInsertPoC }) => {
    const [isGenerating, setIsGenerating] = useState(false);
    const [generatedPoC, setGeneratedPoC] = useState<string>('');
    const [generatedRemediation, setGeneratedRemediation] = useState<string>('');
    const [activeTab, setActiveTab] = useState<'poc' | 'remediation'>('poc');
    const [copied, setCopied] = useState(false);
    const [error, setError] = useState<string>('');

    const handleGeneratePoC = async () => {
        setIsGenerating(true);
        setError('');
        try {
            const result = await generatePoCCode(
                testCase.wstgId + ': ' + testCase.title,
                testCase.target || 'N/A',
                testCase.vulnDescription || testCase.description
            );
            setGeneratedPoC(result);
            setActiveTab('poc');
        } catch (err) {
            setError('Không thể tạo PoC. Vui lòng thử lại.');
            console.error(err);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleGenerateRemediation = async () => {
        setIsGenerating(true);
        setError('');
        try {
            const result = await generateRemediationCode(
                testCase.wstgId + ': ' + testCase.title
            );
            setGeneratedRemediation(result);
            setActiveTab('remediation');
        } catch (err) {
            setError('Không thể tạo remediation. Vui lòng thử lại.');
            console.error(err);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleInsert = () => {
        if (activeTab === 'poc' && generatedPoC) {
            onInsertPoC(generatedPoC);
        }
    };

    return (
        <div className="border border-purple-200 dark:border-purple-800 rounded-lg overflow-hidden bg-purple-50/50 dark:bg-purple-900/20">
            {/* Header */}
            <div className="p-3 bg-purple-100 dark:bg-purple-900/50 flex items-center justify-between">
                <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300">
                    <Sparkles className="w-4 h-4" />
                    <span className="font-medium text-sm">AI Assistant</span>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={handleGeneratePoC}
                        disabled={isGenerating}
                        className="flex items-center gap-1 text-xs px-3 py-1.5 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
                    >
                        {isGenerating && activeTab === 'poc' ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                            <Code className="w-3 h-3" />
                        )}
                        Generate PoC
                    </button>
                    <button
                        onClick={handleGenerateRemediation}
                        disabled={isGenerating}
                        className="flex items-center gap-1 text-xs px-3 py-1.5 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
                    >
                        {isGenerating && activeTab === 'remediation' ? (
                            <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                            <Shield className="w-3 h-3" />
                        )}
                        Remediation
                    </button>
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="p-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-300 text-sm flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4" />
                    {error}
                </div>
            )}

            {/* Content */}
            {(generatedPoC || generatedRemediation) && (
                <div className="p-3">
                    {/* Tabs */}
                    <div className="flex gap-2 mb-3">
                        {generatedPoC && (
                            <button
                                onClick={() => setActiveTab('poc')}
                                className={`text-xs px-3 py-1 rounded ${activeTab === 'poc'
                                    ? 'bg-purple-600 text-white'
                                    : 'bg-purple-100 dark:bg-purple-900/50 text-purple-600 dark:text-purple-300'
                                    }`}
                            >
                                PoC Code
                            </button>
                        )}
                        {generatedRemediation && (
                            <button
                                onClick={() => setActiveTab('remediation')}
                                className={`text-xs px-3 py-1 rounded ${activeTab === 'remediation'
                                    ? 'bg-green-600 text-white'
                                    : 'bg-green-100 dark:bg-green-900/50 text-green-600 dark:text-green-300'
                                    }`}
                            >
                                Remediation
                            </button>
                        )}
                    </div>

                    {/* Code Block */}
                    <div className="relative">
                        <pre className="bg-slate-900 text-slate-100 p-4 rounded-lg text-xs overflow-x-auto max-h-60">
                            {activeTab === 'poc' ? generatedPoC : generatedRemediation}
                        </pre>
                        <div className="absolute top-2 right-2 flex gap-1">
                            <button
                                onClick={() => handleCopy(activeTab === 'poc' ? generatedPoC : generatedRemediation)}
                                className="p-1.5 bg-slate-700 hover:bg-slate-600 rounded text-slate-300"
                                title="Copy"
                            >
                                {copied ? <Check className="w-3 h-3 text-green-400" /> : <Copy className="w-3 h-3" />}
                            </button>
                            {activeTab === 'poc' && (
                                <button
                                    onClick={handleInsert}
                                    className="p-1.5 bg-purple-600 hover:bg-purple-500 rounded text-white"
                                    title="Chèn vào PoC"
                                >
                                    <Zap className="w-3 h-3" />
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Empty State */}
            {!generatedPoC && !generatedRemediation && !isGenerating && (
                <div className="p-4 text-center text-purple-500 dark:text-purple-400 text-sm">
                    Click "Generate PoC" hoặc "Remediation" để AI tạo code
                </div>
            )}

            {/* Loading */}
            {isGenerating && !generatedPoC && !generatedRemediation && (
                <div className="p-4 text-center text-purple-500">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto mb-2" />
                    <span className="text-sm">Đang tạo...</span>
                </div>
            )}
        </div>
    );
};

export default AIPoCSuggester;
