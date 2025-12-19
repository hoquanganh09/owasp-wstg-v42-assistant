import React, { useMemo } from 'react';
import { Link, ArrowRight, CheckCircle, Circle, Clock } from 'lucide-react';
import { ProjectTestCase, TestStatus } from '../../types';

interface DependencyGraphProps {
    testCases: ProjectTestCase[];
    onSelectTestCase: (id: string) => void;
}

interface GraphNode {
    id: string;
    title: string;
    wstgId: string;
    status: TestStatus;
    dependencies: string[];
    dependents: string[];
}

const DependencyGraph: React.FC<DependencyGraphProps> = ({ testCases, onSelectTestCase }) => {
    const nodes = useMemo(() => {
        const nodeMap = new Map<string, GraphNode>();

        // Build nodes
        testCases.forEach(tc => {
            nodeMap.set(tc.id, {
                id: tc.id,
                title: tc.title,
                wstgId: tc.wstgId,
                status: tc.status,
                dependencies: tc.dependencies || [],
                dependents: []
            });
        });

        // Build reverse dependencies (dependents)
        testCases.forEach(tc => {
            tc.dependencies?.forEach(depId => {
                const depNode = nodeMap.get(depId);
                if (depNode) {
                    depNode.dependents.push(tc.id);
                }
            });
        });

        return Array.from(nodeMap.values());
    }, [testCases]);

    // Find root nodes (no dependencies)
    const rootNodes = nodes.filter(n => n.dependencies.length === 0);

    // Group by levels
    const levels = useMemo(() => {
        const visited = new Set<string>();
        const result: GraphNode[][] = [];

        let currentLevel = rootNodes;
        while (currentLevel.length > 0) {
            result.push(currentLevel);
            currentLevel.forEach(n => visited.add(n.id));

            const nextLevel: GraphNode[] = [];
            currentLevel.forEach(node => {
                node.dependents.forEach(depId => {
                    const depNode = nodes.find(n => n.id === depId);
                    if (depNode && !visited.has(depId)) {
                        // Check if all dependencies are visited
                        const allDepsVisited = depNode.dependencies.every(d => visited.has(d));
                        if (allDepsVisited && !nextLevel.find(n => n.id === depId)) {
                            nextLevel.push(depNode);
                        }
                    }
                });
            });
            currentLevel = nextLevel;
        }

        // Add orphan nodes (not connected)
        const orphans = nodes.filter(n => !visited.has(n.id));
        if (orphans.length > 0) {
            result.push(orphans);
        }

        return result;
    }, [nodes, rootNodes]);

    const getStatusIcon = (status: TestStatus) => {
        switch (status) {
            case TestStatus.COMPLETED:
                return <CheckCircle className="w-4 h-4 text-green-500" />;
            case TestStatus.IN_PROGRESS:
                return <Clock className="w-4 h-4 text-yellow-500" />;
            default:
                return <Circle className="w-4 h-4 text-slate-300 dark:text-slate-600" />;
        }
    };

    const getStatusBg = (status: TestStatus) => {
        switch (status) {
            case TestStatus.COMPLETED:
                return 'bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-800';
            case TestStatus.IN_PROGRESS:
                return 'bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-800';
            case TestStatus.NOT_BUG:
                return 'bg-slate-100 border-slate-300 dark:bg-slate-800 dark:border-slate-600';
            default:
                return 'bg-white border-slate-200 dark:bg-slate-800 dark:border-slate-700';
        }
    };

    if (testCases.length === 0) {
        return (
            <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                <Link className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Chưa có test cases</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200 flex items-center gap-2">
                <Link className="w-5 h-5 text-indigo-500" />
                Test Flow
            </h3>

            <div className="overflow-x-auto pb-4">
                <div className="flex gap-8 min-w-max">
                    {levels.map((level, levelIndex) => (
                        <div key={levelIndex} className="flex flex-col gap-3">
                            <div className="text-xs text-slate-400 dark:text-slate-500 font-medium text-center mb-1">
                                {levelIndex === 0 ? 'Start' : `Level ${levelIndex}`}
                            </div>

                            {level.map(node => (
                                <button
                                    key={node.id}
                                    onClick={() => onSelectTestCase(node.id)}
                                    className={`relative p-3 rounded-lg border-2 text-left min-w-[180px] transition-all hover:shadow-md ${getStatusBg(node.status)}`}
                                >
                                    <div className="flex items-start gap-2">
                                        {getStatusIcon(node.status)}
                                        <div className="flex-1 min-w-0">
                                            <div className="text-xs font-mono text-indigo-600 dark:text-indigo-400">{node.wstgId}</div>
                                            <div className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">{node.title}</div>
                                        </div>
                                    </div>

                                    {/* Arrow to next */}
                                    {node.dependents.length > 0 && (
                                        <div className="absolute -right-5 top-1/2 -translate-y-1/2 text-slate-300 dark:text-slate-600">
                                            <ArrowRight className="w-4 h-4" />
                                        </div>
                                    )}
                                </button>
                            ))}
                        </div>
                    ))}
                </div>
            </div>

            <p className="text-xs text-slate-400 dark:text-slate-500">
                💡 Thêm dependencies trong Edit Test Case để tạo flow
            </p>
        </div>
    );
};

export default DependencyGraph;
