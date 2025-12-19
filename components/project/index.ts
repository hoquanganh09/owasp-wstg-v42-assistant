// Project components index
export { default as TemplateSelector } from './TemplateSelector';
export { default as BulkActions } from './BulkActions';
export { default as ProgressBar } from './ProgressBar';
export { default as ShareModal } from './ShareModal';
export { default as TagManager } from './TagManager';

// New Phase 6 components (Refactored)
export { default as CVSSCalculator, calculateCVSSScore, getSeverityFromScore, generateCVSSVector, parseCVSSVector, getDefaultMetrics } from './CVSSCalculator';
export type { CVSSMetrics, Severity } from './CVSSCalculator';
export { default as ReportModal } from './ReportModal';
export { default as TestCaseForm, AIAnalysisModal } from './TestCaseForm';
export { default as ProjectForm } from './ProjectForm';
export { default as TestCaseList } from './TestCaseList';

// New Refactored components
export { default as ProjectHeader } from './ProjectHeader';
export { default as TestCaseCard } from './TestCaseCard';
export { default as ProjectDashboardView } from './ProjectDashboardView';

// Phase 4 components
export { default as TimelineView } from './TimelineView';
export { default as DependencyGraph } from './DependencyGraph';

// Phase 5 components
export { default as ChecklistView } from './ChecklistView';
export { default as AIPoCSuggester } from './AIPoCSuggester';
export { default as VulnDatabase, saveToVulnDatabase } from './VulnDatabase';
