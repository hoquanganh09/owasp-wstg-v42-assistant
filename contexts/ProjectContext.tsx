import React, { createContext, useContext, useReducer, useEffect, ReactNode, useCallback } from 'react';
import { Project, ProjectTestCase, TestStatus } from '../types';
import { loadFromStorage, saveToStorage, STORAGE_KEYS } from '../utils/migration';
import { generateId } from '../utils/helpers';

// ============ State Types ============

interface ProjectState {
    projects: Project[];
    selectedProjectId: string | null;
    loading: boolean;
    error: string | null;
}

// ============ Action Types ============

type ProjectAction =
    | { type: 'LOAD_PROJECTS'; payload: Project[] }
    | { type: 'CREATE_PROJECT'; payload: Project }
    | { type: 'UPDATE_PROJECT'; payload: { id: string; updates: Partial<Project> } }
    | { type: 'DELETE_PROJECT'; payload: string }
    | { type: 'DUPLICATE_PROJECT'; payload: { sourceId: string; newProject: Project } }
    | { type: 'SELECT_PROJECT'; payload: string | null }
    | { type: 'ADD_TEST_CASE'; payload: { projectId: string; testCase: ProjectTestCase } }
    | { type: 'UPDATE_TEST_CASE'; payload: { projectId: string; testCaseId: string; updates: Partial<ProjectTestCase> } }
    | { type: 'DELETE_TEST_CASE'; payload: { projectId: string; testCaseId: string } }
    | { type: 'DUPLICATE_TEST_CASE'; payload: { projectId: string; testCaseId: string } }
    | { type: 'BULK_UPDATE_STATUS'; payload: { projectId: string; testCaseIds: string[]; status: TestStatus } }
    | { type: 'BULK_DELETE'; payload: { projectId: string; testCaseIds: string[] } }
    | { type: 'IMPORT_PROJECTS'; payload: Project[] }
    | { type: 'SET_ERROR'; payload: string | null }
    | { type: 'SET_LOADING'; payload: boolean };

// ============ Initial State ============

const initialState: ProjectState = {
    projects: [],
    selectedProjectId: null,
    loading: true,
    error: null,
};

// ============ Reducer ============

const projectReducer = (state: ProjectState, action: ProjectAction): ProjectState => {
    switch (action.type) {
        case 'LOAD_PROJECTS':
            return {
                ...state,
                projects: action.payload,
                loading: false,
            };

        case 'CREATE_PROJECT':
            return {
                ...state,
                projects: [action.payload, ...state.projects],
                selectedProjectId: action.payload.id,
            };

        case 'UPDATE_PROJECT':
            return {
                ...state,
                projects: state.projects.map(p =>
                    p.id === action.payload.id
                        ? { ...p, ...action.payload.updates, lastActivity: Date.now() }
                        : p
                ),
            };

        case 'DELETE_PROJECT':
            return {
                ...state,
                projects: state.projects.filter(p => p.id !== action.payload),
                selectedProjectId: state.selectedProjectId === action.payload ? null : state.selectedProjectId,
            };

        case 'DUPLICATE_PROJECT':
            return {
                ...state,
                projects: [action.payload.newProject, ...state.projects],
                selectedProjectId: action.payload.newProject.id,
            };

        case 'SELECT_PROJECT':
            return {
                ...state,
                selectedProjectId: action.payload,
            };

        case 'ADD_TEST_CASE':
            return {
                ...state,
                projects: state.projects.map(p =>
                    p.id === action.payload.projectId
                        ? {
                            ...p,
                            testCases: [action.payload.testCase, ...p.testCases],
                            lastActivity: Date.now(),
                        }
                        : p
                ),
            };

        case 'UPDATE_TEST_CASE':
            return {
                ...state,
                projects: state.projects.map(p =>
                    p.id === action.payload.projectId
                        ? {
                            ...p,
                            testCases: p.testCases.map(tc =>
                                tc.id === action.payload.testCaseId
                                    ? { ...tc, ...action.payload.updates }
                                    : tc
                            ),
                            lastActivity: Date.now(),
                        }
                        : p
                ),
            };

        case 'DELETE_TEST_CASE':
            return {
                ...state,
                projects: state.projects.map(p =>
                    p.id === action.payload.projectId
                        ? {
                            ...p,
                            testCases: p.testCases.filter(tc => tc.id !== action.payload.testCaseId),
                            lastActivity: Date.now(),
                        }
                        : p
                ),
            };

        case 'DUPLICATE_TEST_CASE':
            return {
                ...state,
                projects: state.projects.map(p => {
                    if (p.id !== action.payload.projectId) return p;

                    const original = p.testCases.find(tc => tc.id === action.payload.testCaseId);
                    if (!original) return p;

                    const copy: ProjectTestCase = {
                        ...original,
                        id: generateId(),
                        title: `${original.title} (Copy)`,
                        createdAt: Date.now(),
                        status: TestStatus.NOT_STARTED,
                    };

                    return {
                        ...p,
                        testCases: [copy, ...p.testCases],
                        lastActivity: Date.now(),
                    };
                }),
            };

        case 'BULK_UPDATE_STATUS':
            return {
                ...state,
                projects: state.projects.map(p =>
                    p.id === action.payload.projectId
                        ? {
                            ...p,
                            testCases: p.testCases.map(tc =>
                                action.payload.testCaseIds.includes(tc.id)
                                    ? { ...tc, status: action.payload.status }
                                    : tc
                            ),
                            lastActivity: Date.now(),
                        }
                        : p
                ),
            };

        case 'BULK_DELETE':
            return {
                ...state,
                projects: state.projects.map(p =>
                    p.id === action.payload.projectId
                        ? {
                            ...p,
                            testCases: p.testCases.filter(tc => !action.payload.testCaseIds.includes(tc.id)),
                            lastActivity: Date.now(),
                        }
                        : p
                ),
            };

        case 'IMPORT_PROJECTS': {
            const existingIds = new Set(state.projects.map(p => p.id));
            const newProjects = action.payload.filter(p => !existingIds.has(p.id));
            return {
                ...state,
                projects: [...newProjects, ...state.projects],
            };
        }

        case 'SET_ERROR':
            return { ...state, error: action.payload };

        case 'SET_LOADING':
            return { ...state, loading: action.payload };

        default:
            return state;
    }
};

// ============ Context ============

interface ProjectContextValue {
    state: ProjectState;
    // Project actions
    createProject: (name: string, description: string) => void;
    updateProject: (id: string, name: string, description: string) => void;
    deleteProject: (id: string) => void;
    duplicateProject: (id: string) => void;
    selectProject: (id: string | null) => void;
    importProjects: (projects: Project[]) => void;
    // Test case actions
    addTestCase: (projectId: string, testCase: Omit<ProjectTestCase, 'id' | 'projectId' | 'createdAt'>) => void;
    updateTestCase: (projectId: string, testCaseId: string, updates: Partial<ProjectTestCase>) => void;
    deleteTestCase: (projectId: string, testCaseId: string) => void;
    duplicateTestCase: (projectId: string, testCaseId: string) => void;
    // Bulk actions
    bulkUpdateStatus: (projectId: string, testCaseIds: string[], status: TestStatus) => void;
    bulkDelete: (projectId: string, testCaseIds: string[]) => void;
    // Computed
    selectedProject: Project | undefined;
}

const ProjectContext = createContext<ProjectContextValue | null>(null);

// ============ Provider ============

interface ProjectProviderProps {
    children: ReactNode;
}

export const ProjectProvider: React.FC<ProjectProviderProps> = ({ children }) => {
    const [state, dispatch] = useReducer(projectReducer, initialState);

    // Load from storage on mount
    useEffect(() => {
        const projects = loadFromStorage<Project[]>(STORAGE_KEYS.PROJECTS, []);
        dispatch({ type: 'LOAD_PROJECTS', payload: projects });
    }, []);

    // Persist to storage on changes
    useEffect(() => {
        if (!state.loading) {
            saveToStorage(STORAGE_KEYS.PROJECTS, state.projects);
        }
    }, [state.projects, state.loading]);

    // ============ Actions ============

    const createProject = useCallback((name: string, description: string) => {
        const newProject: Project = {
            id: generateId(),
            name,
            description,
            createdAt: Date.now(),
            lastActivity: Date.now(),
            testCases: [],
        };
        dispatch({ type: 'CREATE_PROJECT', payload: newProject });
    }, []);

    const updateProject = useCallback((id: string, name: string, description: string) => {
        dispatch({ type: 'UPDATE_PROJECT', payload: { id, updates: { name, description } } });
    }, []);

    const deleteProject = useCallback((id: string) => {
        dispatch({ type: 'DELETE_PROJECT', payload: id });
    }, []);

    const duplicateProject = useCallback((id: string) => {
        const source = state.projects.find(p => p.id === id);
        if (!source) return;

        const newId = generateId();
        const newProject: Project = {
            ...source,
            id: newId,
            name: `${source.name} (Copy)`,
            createdAt: Date.now(),
            lastActivity: Date.now(),
            testCases: source.testCases.map(tc => ({
                ...tc,
                id: generateId(),
                projectId: newId,
                createdAt: Date.now(),
            })),
        };
        dispatch({ type: 'DUPLICATE_PROJECT', payload: { sourceId: id, newProject } });
    }, [state.projects]);

    const selectProject = useCallback((id: string | null) => {
        dispatch({ type: 'SELECT_PROJECT', payload: id });
    }, []);

    const importProjects = useCallback((projects: Project[]) => {
        const valid = projects.filter(p => p.id && p.name && Array.isArray(p.testCases));
        dispatch({ type: 'IMPORT_PROJECTS', payload: valid });
    }, []);

    const addTestCase = useCallback((
        projectId: string,
        testCaseData: Omit<ProjectTestCase, 'id' | 'projectId' | 'createdAt'>
    ) => {
        const testCase: ProjectTestCase = {
            ...testCaseData,
            id: generateId(),
            projectId,
            createdAt: Date.now(),
        };
        dispatch({ type: 'ADD_TEST_CASE', payload: { projectId, testCase } });
    }, []);

    const updateTestCase = useCallback((
        projectId: string,
        testCaseId: string,
        updates: Partial<ProjectTestCase>
    ) => {
        dispatch({ type: 'UPDATE_TEST_CASE', payload: { projectId, testCaseId, updates } });
    }, []);

    const deleteTestCase = useCallback((projectId: string, testCaseId: string) => {
        dispatch({ type: 'DELETE_TEST_CASE', payload: { projectId, testCaseId } });
    }, []);

    const duplicateTestCase = useCallback((projectId: string, testCaseId: string) => {
        dispatch({ type: 'DUPLICATE_TEST_CASE', payload: { projectId, testCaseId } });
    }, []);

    const bulkUpdateStatus = useCallback((
        projectId: string,
        testCaseIds: string[],
        status: TestStatus
    ) => {
        dispatch({ type: 'BULK_UPDATE_STATUS', payload: { projectId, testCaseIds, status } });
    }, []);

    const bulkDelete = useCallback((projectId: string, testCaseIds: string[]) => {
        dispatch({ type: 'BULK_DELETE', payload: { projectId, testCaseIds } });
    }, []);

    // Computed values
    const selectedProject = state.projects.find(p => p.id === state.selectedProjectId);

    const value: ProjectContextValue = {
        state,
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
        selectedProject,
    };

    return (
        <ProjectContext.Provider value={value}>
            {children}
        </ProjectContext.Provider>
    );
};

// ============ Hook ============

export const useProjects = (): ProjectContextValue => {
    const context = useContext(ProjectContext);
    if (!context) {
        throw new Error('useProjects must be used within a ProjectProvider');
    }
    return context;
};

export default ProjectContext;
