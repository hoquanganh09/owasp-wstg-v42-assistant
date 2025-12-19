/**
 * useProjectManager - Custom hook to manage project state and actions
 * This hook wraps ProjectContext and provides additional computed values
 * that were previously in the ProjectManager component.
 */

import { useMemo, useCallback } from 'react';
import { useProjects } from '../contexts';
import { TestStatus, ProjectTestCase, ProjectTemplate } from '../types';
import { WSTG_CATEGORIES } from '../constants';

export const useProjectManager = () => {
    const {
        state,
        selectedProject,
        createProject,
        updateProject,
        deleteProject,
        duplicateProject,
        selectProject,
        importProjects,
        addTestCase,
        updateTestCase,
        deleteTestCase,
        duplicateTestCase,
        bulkUpdateStatus,
        bulkDelete,
    } = useProjects();

    // Flatten WSTG tests for lookup
    const allWstgTests = useMemo(() => {
        return WSTG_CATEGORIES.flatMap(c => c.tests);
    }, []);

    // Get WSTG info by ID
    const getWstgInfo = useCallback((wstgId: string) => {
        return allWstgTests.find(t => t.id === wstgId);
    }, [allWstgTests]);

    // Check if test is Recon/Info Gathering
    const isReconTask = useCallback((wstgId: string): boolean => {
        return wstgId.startsWith('WSTG-INFO');
    }, []);

    // Project statistics
    const projectStats = useMemo(() => {
        if (!selectedProject) return null;

        const total = selectedProject.testCases.length;
        const completed = selectedProject.testCases.filter(
            t => t.status === TestStatus.COMPLETED
        ).length;
        const inProgress = selectedProject.testCases.filter(
            t => t.status === TestStatus.IN_PROGRESS
        ).length;
        const notStarted = selectedProject.testCases.filter(
            t => t.status === TestStatus.NOT_STARTED
        ).length;

        // Only count severities for COMPLETED items
        const completedTests = selectedProject.testCases.filter(
            t => t.status === TestStatus.COMPLETED
        );

        const severityCounts = {
            Critical: completedTests.filter(t => t.severity === 'Critical').length,
            High: completedTests.filter(t => t.severity === 'High').length,
            Medium: completedTests.filter(t => t.severity === 'Medium').length,
            Low: completedTests.filter(t => t.severity === 'Low').length,
            Info: completedTests.filter(t => t.severity === 'Info').length,
        };

        const vulnerabilitiesFound =
            severityCounts.Critical +
            severityCounts.High +
            severityCounts.Medium +
            severityCounts.Low;

        const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

        return {
            total,
            completed,
            inProgress,
            notStarted,
            severityCounts,
            vulnerabilitiesFound,
            completionRate,
        };
    }, [selectedProject]);

    // Extract unique targets from test cases
    const uniqueTargets = useMemo(() => {
        if (!selectedProject) return [];
        const targets = new Set(
            selectedProject.testCases.map(tc => tc.target).filter(Boolean)
        );
        return Array.from(targets) as string[];
    }, [selectedProject]);

    // Extract unique tags from test cases
    const allAvailableTags = useMemo(() => {
        if (!selectedProject) return [];
        const tags = new Set<string>();
        selectedProject.testCases.forEach(tc => {
            tc.tags?.forEach(t => tags.add(t));
        });
        return Array.from(tags);
    }, [selectedProject]);

    // Apply template to current project
    const applyTemplate = useCallback(
        (template: ProjectTemplate) => {
            if (!selectedProject) return;

            template.testCases.forEach(tc => {
                addTestCase(selectedProject.id, tc);
            });
        },
        [selectedProject, addTestCase]
    );

    // Clone test cases to another project
    const cloneTestCases = useCallback(
        (testCaseIds: string[], targetProjectId: string) => {
            if (!selectedProject) return;

            const testCasesToClone = selectedProject.testCases.filter(tc =>
                testCaseIds.includes(tc.id)
            );

            testCasesToClone.forEach(tc => {
                addTestCase(targetProjectId, {
                    title: tc.title,
                    wstgId: tc.wstgId,
                    description: tc.description,
                    status: TestStatus.NOT_STARTED,
                    severity: tc.severity,
                    notes: tc.notes || '',
                    tags: tc.tags,
                    target: tc.target,
                });
            });
        },
        [selectedProject, addTestCase]
    );

    // Filter test cases
    const filterTestCases = useCallback(
        (
            searchTerm: string,
            statusFilter: string = 'ALL',
            targetFilter: string = 'ALL',
            tagFilter: string[] = []
        ): ProjectTestCase[] => {
            if (!selectedProject) return [];

            return selectedProject.testCases.filter(tc => {
                const matchesSearch =
                    tc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    tc.wstgId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    tc.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    (tc.target && tc.target.toLowerCase().includes(searchTerm.toLowerCase()));

                const matchesStatus = statusFilter === 'ALL' || tc.status === statusFilter;
                const matchesTarget = targetFilter === 'ALL' || tc.target === targetFilter;
                const matchesTags =
                    tagFilter.length === 0 ||
                    tagFilter.some(tag => tc.tags?.includes(tag));

                return matchesSearch && matchesStatus && matchesTarget && matchesTags;
            });
        },
        [selectedProject]
    );

    return {
        // State
        projects: state.projects,
        selectedProject,
        loading: state.loading,
        error: state.error,

        // Project actions
        createProject,
        updateProject,
        deleteProject,
        duplicateProject,
        selectProject,
        importProjects,

        // Test case actions
        addTestCase: selectedProject
            ? (testCase: Omit<ProjectTestCase, 'id' | 'projectId' | 'createdAt'>) =>
                addTestCase(selectedProject.id, testCase)
            : () => { },
        updateTestCase: selectedProject
            ? (testCaseId: string, updates: Partial<ProjectTestCase>) =>
                updateTestCase(selectedProject.id, testCaseId, updates)
            : () => { },
        deleteTestCase: selectedProject
            ? (testCaseId: string) => deleteTestCase(selectedProject.id, testCaseId)
            : () => { },
        duplicateTestCase: selectedProject
            ? (testCaseId: string) => duplicateTestCase(selectedProject.id, testCaseId)
            : () => { },

        // Bulk actions
        bulkUpdateStatus: selectedProject
            ? (testCaseIds: string[], status: TestStatus) =>
                bulkUpdateStatus(selectedProject.id, testCaseIds, status)
            : () => { },
        bulkDelete: selectedProject
            ? (testCaseIds: string[]) => bulkDelete(selectedProject.id, testCaseIds)
            : () => { },

        // Utilities
        getWstgInfo,
        isReconTask,
        applyTemplate,
        cloneTestCases,
        filterTestCases,

        // Computed values
        projectStats,
        uniqueTargets,
        allAvailableTags,
        allWstgTests,
    };
};

export default useProjectManager;
