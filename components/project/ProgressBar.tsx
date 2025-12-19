import React from 'react';
import { CheckCircle, Clock, AlertCircle, Target } from 'lucide-react';
import { ProjectTestCase, TestStatus } from '../../types';

interface ProgressBarProps {
    testCases: ProjectTestCase[];
    showDetails?: boolean;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ testCases, showDetails = true }) => {
    const total = testCases.length;
    if (total === 0) {
        return (
            <div className="text-sm text-slate-400 italic">Chưa có test cases</div>
        );
    }

    const completed = testCases.filter(tc => tc.status === TestStatus.COMPLETED).length;
    const inProgress = testCases.filter(tc => tc.status === TestStatus.IN_PROGRESS).length;
    const notBug = testCases.filter(tc => tc.status === TestStatus.NOT_BUG).length;
    const notStarted = testCases.filter(tc => tc.status === TestStatus.NOT_STARTED).length;

    const completedPercent = (completed / total) * 100;
    const inProgressPercent = (inProgress / total) * 100;
    const notBugPercent = (notBug / total) * 100;

    return (
        <div className="space-y-2">
            {/* Progress Bar */}
            <div className="h-3 bg-slate-200 rounded-full overflow-hidden flex">
                {completedPercent > 0 && (
                    <div
                        className="bg-green-500 transition-all duration-500"
                        style={{ width: `${completedPercent}%` }}
                        title={`Completed: ${completed}`}
                    />
                )}
                {inProgressPercent > 0 && (
                    <div
                        className="bg-yellow-500 transition-all duration-500"
                        style={{ width: `${inProgressPercent}%` }}
                        title={`In Progress: ${inProgress}`}
                    />
                )}
                {notBugPercent > 0 && (
                    <div
                        className="bg-slate-400 transition-all duration-500"
                        style={{ width: `${notBugPercent}%` }}
                        title={`Not Bug: ${notBug}`}
                    />
                )}
            </div>

            {/* Details */}
            {showDetails && (
                <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-4">
                        <span className="flex items-center gap-1 text-green-600">
                            <CheckCircle className="w-3 h-3" />
                            {completed} hoàn thành
                        </span>
                        <span className="flex items-center gap-1 text-yellow-600">
                            <Clock className="w-3 h-3" />
                            {inProgress} đang test
                        </span>
                        <span className="flex items-center gap-1 text-slate-500">
                            <AlertCircle className="w-3 h-3" />
                            {notStarted} chưa bắt đầu
                        </span>
                    </div>
                    <span className="font-bold text-slate-700">
                        {Math.round(completedPercent)}% hoàn thành
                    </span>
                </div>
            )}
        </div>
    );
};

export default ProgressBar;
