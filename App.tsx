
import React, { useState, useEffect, useCallback, Suspense, lazy } from 'react';
import { WSTG_CATEGORIES } from './constants';
import Sidebar from './components/Sidebar';
import TestDetail from './components/TestDetail';
import AIChat from './components/AIChat';
import LandingPage from './components/LandingPage';
import { CommandPalette, KeyboardShortcutsHelp, useToast, GlobalSearch, ThemeToggleButton, LoadingOverlay } from './components/common';
import { ImportModal } from './components/import';
import { WSTGTest, TestProgress, TestStatus, Project, ProjectTestCase, PayloadItem } from './types';
import { generateId } from './utils/helpers';
import { useKeyboardShortcut } from './hooks';
import { ThemeProvider } from './contexts';
import { Menu, X, BarChart3 } from 'lucide-react';

// Lazy load heavy components for better initial load performance
const Dashboard = lazy(() => import('./components/Dashboard'));
const ProjectManager = lazy(() => import('./components/ProjectManager'));

const App: React.FC = () => {
  // Core State
  const [viewMode, setViewMode] = useState<'guide' | 'projects' | 'dashboard'>('guide');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showLanding, setShowLanding] = useState(() => {
    // Show landing only if user hasn't visited before
    return !localStorage.getItem('wstg_visited');
  });

  // Guide State
  const [selectedTest, setSelectedTest] = useState<WSTGTest | null>(null);
  const [progress, setProgress] = useState<TestProgress>({});

  // Project State
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(null);

  // UI State
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [isShortcutsHelpOpen, setIsShortcutsHelpOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);

  const { success } = useToast();

  // Load Initial Data
  useEffect(() => {
    const savedProgress = localStorage.getItem('wstg_progress');
    if (savedProgress) {
      try { setProgress(JSON.parse(savedProgress)); } catch (e) { console.error(e); }
    }

    const savedProjects = localStorage.getItem('wstg_projects');
    if (savedProjects) {
      try {
        const parsed = JSON.parse(savedProjects);
        // Handle versioned data format (v2+) or legacy array format
        if (parsed && typeof parsed === 'object' && 'data' in parsed && Array.isArray(parsed.data)) {
          setProjects(parsed.data);
        } else if (Array.isArray(parsed)) {
          setProjects(parsed);
        }
      } catch (e) { console.error(e); }
    }

    if (WSTG_CATEGORIES.length > 0 && WSTG_CATEGORIES[0].tests.length > 0) {
      setSelectedTest(WSTG_CATEGORIES[0].tests[0]);
    }
  }, []);

  // Persistence
  useEffect(() => {
    localStorage.setItem('wstg_progress', JSON.stringify(progress));
  }, [progress]);

  useEffect(() => {
    localStorage.setItem('wstg_projects', JSON.stringify(projects));
  }, [projects]);

  // --- Keyboard Shortcuts ---
  useKeyboardShortcut('k', () => setIsCommandPaletteOpen(true), { ctrl: true });
  useKeyboardShortcut('/', () => setIsShortcutsHelpOpen(true), { ctrl: true });
  useKeyboardShortcut('b', () => setIsMobileMenuOpen(prev => !prev), { ctrl: true });
  useKeyboardShortcut('d', () => setViewMode('dashboard'), { ctrl: true, shift: true });
  useKeyboardShortcut('n', () => { setViewMode('projects'); setSelectedProjectId(null); }, { ctrl: true, shift: true });
  useKeyboardShortcut('i', () => setIsImportModalOpen(true), { ctrl: true, shift: true });

  // --- Command Palette Actions ---
  const handleCommandAction = useCallback((action: string) => {
    switch (action) {
      case 'new-project':
        setViewMode('projects');
        setSelectedProjectId(null);
        break;
      case 'dashboard':
        setViewMode('dashboard');
        break;
      case 'import':
        setIsImportModalOpen(true);
        break;
    }
  }, []);

  // --- Handlers: Guide ---
  const handleUpdateStatus = (testId: string, status: TestStatus, userPayloads: PayloadItem[]) => {
    setProgress(prev => ({
      ...prev,
      [testId]: { status, userPayloads }
    }));
  };

  const handleSelectTest = (test: WSTGTest) => {
    setSelectedTest(test);
    setViewMode('guide');
    setIsMobileMenuOpen(false);
  };

  // --- Handlers: Projects ---
  const handleCreateProject = (name: string, description: string) => {
    const newProject: Project = {
      id: generateId(),
      name,
      description,
      createdAt: Date.now(),
      testCases: []
    };
    setProjects(prev => [newProject, ...prev]);
    setSelectedProjectId(newProject.id);
    success('Đã tạo project mới');
  };

  const handleEditProject = (id: string, name: string, description: string) => {
    setProjects(prev => prev.map(p => p.id === id ? { ...p, name, description } : p));
  };

  const handleDeleteProject = (id: string) => {
    setProjects(prev => prev.filter(p => p.id !== id));
    if (selectedProjectId === id) setSelectedProjectId(null);
    success('Đã xóa project');
  };

  const handleDuplicateProject = (projectId: string) => {
    const projectToClone = projects.find(p => p.id === projectId);
    if (!projectToClone) return;

    const newProjectId = generateId();
    const clonedProject: Project = {
      ...projectToClone,
      id: newProjectId,
      name: `${projectToClone.name} (Copy)`,
      createdAt: Date.now(),
      testCases: projectToClone.testCases.map(tc => ({
        ...tc,
        id: generateId(),
        projectId: newProjectId,
        createdAt: Date.now()
      }))
    };

    setProjects(prev => [clonedProject, ...prev]);
    setSelectedProjectId(newProjectId);
    success('Đã nhân bản project');
  };

  const handleImportProjects = (importedProjects: Project[]) => {
    const validProjects = importedProjects.filter(p => p.id && p.name && Array.isArray(p.testCases));
    setProjects(prev => {
      const currentIds = new Set(prev.map(p => p.id));
      const newProjects = validProjects.filter(p => !currentIds.has(p.id));
      return [...newProjects, ...prev];
    });
    success(`Đã nhập ${validProjects.length} projects`);
  };

  const handleAddTestCase = (projectId: string, testCaseData: Omit<ProjectTestCase, 'id' | 'projectId' | 'createdAt'>) => {
    const newCase: ProjectTestCase = {
      ...testCaseData,
      id: generateId(),
      projectId,
      createdAt: Date.now()
    };

    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p;
      return { ...p, testCases: [newCase, ...p.testCases] };
    }));
  };

  const handleImportTestCases = (testCases: Omit<ProjectTestCase, 'id' | 'projectId' | 'createdAt'>[]) => {
    if (!selectedProjectId) {
      // Create a new project for imported tests
      const newProject: Project = {
        id: generateId(),
        name: 'Imported Tests',
        description: 'Test cases imported from Burp Suite / OWASP ZAP',
        createdAt: Date.now(),
        testCases: testCases.map(tc => ({
          ...tc,
          id: generateId(),
          projectId: '',
          createdAt: Date.now()
        }))
      };
      newProject.testCases.forEach(tc => tc.projectId = newProject.id);
      setProjects(prev => [newProject, ...prev]);
      setSelectedProjectId(newProject.id);
      setViewMode('projects');
    } else {
      // Add to existing project
      setProjects(prev => prev.map(p => {
        if (p.id !== selectedProjectId) return p;
        const newCases = testCases.map(tc => ({
          ...tc,
          id: generateId(),
          projectId: selectedProjectId,
          createdAt: Date.now()
        }));
        return { ...p, testCases: [...newCases, ...p.testCases] };
      }));
    }
    success(`Đã import ${testCases.length} test cases`);
  };

  const handleDuplicateTestCase = (projectId: string, testCaseId: string) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p;

      const original = p.testCases.find(tc => tc.id === testCaseId);
      if (!original) return p;

      const copy: ProjectTestCase = {
        ...original,
        id: generateId(),
        title: `${original.title} (Copy)`,
        createdAt: Date.now()
      };

      return { ...p, testCases: [copy, ...p.testCases] };
    }));
  };

  const handleUpdateTestCase = (projectId: string, testCaseId: string, updates: Partial<ProjectTestCase>) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        testCases: p.testCases.map(tc => tc.id === testCaseId ? { ...tc, ...updates } : tc)
      };
    }));
  };

  const handleDeleteTestCase = (projectId: string, testCaseId: string) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        testCases: p.testCases.filter(tc => tc.id !== testCaseId)
      };
    }));
  };

  // Handle reordering test cases (for drag-drop)
  const handleReorderTestCases = (projectId: string, reorderedTestCases: ProjectTestCase[]) => {
    setProjects(prev => prev.map(p => {
      if (p.id !== projectId) return p;
      return {
        ...p,
        testCases: reorderedTestCases
      };
    }));
  };

  // Handle Global Search selections
  const handleSearchSelectProject = (projectId: string) => {
    setSelectedProjectId(projectId);
    setViewMode('projects');
  };

  const handleSearchSelectTestCase = (projectId: string, testCaseId: string) => {
    setSelectedProjectId(projectId);
    setViewMode('projects');
    // Test case will be highlighted in ProjectManager
  };

  // Handle closing landing page
  const handleGetStarted = () => {
    localStorage.setItem('wstg_visited', 'true');
    setShowLanding(false);
  };

  // Show landing page if user hasn't visited
  if (showLanding) {
    return <LandingPage onGetStarted={handleGetStarted} />;
  }

  return (
    <ThemeProvider>
      <div className="flex h-screen w-full bg-slate-50 dark:bg-slate-900 overflow-hidden relative">

        {/* Mobile Menu Button */}
        <div className="md:hidden fixed top-4 right-4 z-50 flex gap-2">
          <ThemeToggleButton />
          <button
            onClick={() => setViewMode('dashboard')}
            className="bg-indigo-600 text-white p-2 rounded-full shadow-lg"
            title="Dashboard"
          >
            <BarChart3 size={20} />
          </button>
          <button
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className="bg-slate-900 dark:bg-slate-700 text-white p-2 rounded-full shadow-lg"
          >
            {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Global Search */}
        <GlobalSearch
          projects={projects}
          onSelectProject={handleSearchSelectProject}
          onSelectTestCase={handleSearchSelectTestCase}
        />

        {/* Sidebar Wrapper */}
        <div className={`
        fixed inset-0 z-40 transform transition-transform duration-300 md:relative md:translate-x-0 md:w-auto
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
          <Sidebar
            mode={viewMode === 'dashboard' ? 'projects' : viewMode}
            setMode={(mode) => setViewMode(mode)}
            categories={WSTG_CATEGORIES}
            selectedTestId={selectedTest?.id || null}
            onSelectTest={handleSelectTest}
            progress={progress}
            projects={projects}
            selectedProjectId={selectedProjectId}
            onSelectProject={(id) => {
              setSelectedProjectId(id);
              setViewMode('projects');
              setIsMobileMenuOpen(false);
            }}
            onCreateNewProject={() => setSelectedProjectId(null)}
          />
        </div>

        {/* Main Content */}
        <main className="flex-1 flex flex-col min-w-0 bg-white">
          <Suspense fallback={<LoadingOverlay message="Đang tải..." />}>
            {viewMode === 'dashboard' ? (
              <Dashboard projects={projects} />
            ) : viewMode === 'guide' ? (
              selectedTest ? (
                <TestDetail
                  test={selectedTest}
                  progress={progress}
                  onUpdateStatus={handleUpdateStatus}
                />
              ) : (
                <div className="flex-1 flex items-center justify-center text-slate-400">
                  <p>Chọn một bài kiểm tra để bắt đầu.</p>
                </div>
              )
            ) : (
              <ProjectManager
                projects={projects}
                selectedProjectId={selectedProjectId}
                onCreateProject={handleCreateProject}
                onEditProject={handleEditProject}
                onDeleteProject={handleDeleteProject}
                onDuplicateProject={handleDuplicateProject}
                onImportProjects={handleImportProjects}
                onAddTestCase={handleAddTestCase}
                onDuplicateTestCase={handleDuplicateTestCase}
                onUpdateTestCase={handleUpdateTestCase}
                onDeleteTestCase={handleDeleteTestCase}
                onReorderTestCases={handleReorderTestCases}
              />
            )}
          </Suspense>
        </main>

        {/* Global AI Assistant (Floating) */}
        <AIChat context={viewMode === 'guide' ? selectedTest?.description : "Hỗ trợ quản lý dự án pentest"} />

        {/* Command Palette */}
        <CommandPalette
          isOpen={isCommandPaletteOpen}
          onClose={() => setIsCommandPaletteOpen(false)}
          onSelectTest={handleSelectTest}
          onSelectProject={(id) => { setSelectedProjectId(id); setViewMode('projects'); }}
          onAction={handleCommandAction}
          projects={projects}
        />

        {/* Keyboard Shortcuts Help */}
        <KeyboardShortcutsHelp
          isOpen={isShortcutsHelpOpen}
          onClose={() => setIsShortcutsHelpOpen(false)}
        />

        {/* Import Modal */}
        <ImportModal
          isOpen={isImportModalOpen}
          onClose={() => setIsImportModalOpen(false)}
          onImport={handleImportTestCases}
          projectId={selectedProjectId || ''}
        />

        {/* Overlay for mobile */}
        {isMobileMenuOpen && (
          <div
            className="fixed inset-0 bg-black/50 z-30 md:hidden"
            onClick={() => setIsMobileMenuOpen(false)}
          />
        )}
      </div>
    </ThemeProvider>
  );
};

export default App;

