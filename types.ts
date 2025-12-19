
export interface PayloadItem {
  code: string;
  description: string;
}

export interface WSTGTest {
  id: string;
  category: string;
  title: string;
  description: string;
  objectives: string[];
  instructions: string; // Will be split by newlines for step-by-step view
  payloads: PayloadItem[]; // Changed from string[] to PayloadItem[]
  strategy: string;
  severity: 'Info' | 'Low' | 'Medium' | 'High' | 'Critical';
}

export interface WSTGCategory {
  id: string;
  name: string;
  tests: WSTGTest[];
}

export enum TestStatus {
  NOT_STARTED = 'NOT_STARTED',
  IN_PROGRESS = 'IN_PROGRESS',
  COMPLETED = 'COMPLETED',
  NOT_BUG = 'NOT_BUG', // Changed from NOT_APPLICABLE
}

export interface TestProgress {
  [testId: string]: {
    status: TestStatus;
    userPayloads: PayloadItem[]; // Changed from notes: string
  };
}

export interface Attachment {
  type: 'image' | 'file';
  url?: string; // For preview (blob url)
  name: string;
  mimeType: string;
  data?: string; // Base64 data for API
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  timestamp: number;
  attachments?: Attachment[];
}

export interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  updatedAt: number;
}

// --- New Types for Reference Data ---

export interface CVEItem {
  id: string;
  link: string;
  description: string;
  type: 'recent' | 'famous';
}

export interface ReferenceData {
  cwes: string[];
  cves: CVEItem[];
}

// --- New Types for Project Management ---

export interface ProjectTestCase {
  id: string;
  projectId: string;
  title: string;       // e.g., "Test nhập tên có ký tự lạ"
  wstgId: string;      // e.g., "WSTG-INPV-02" (The Mapping)
  description: string; // Specific steps for this project
  status: TestStatus;
  severity: 'Info' | 'Low' | 'Medium' | 'High' | 'Critical';
  notes: string;
  createdAt: number;
  tags?: string[];     // Added tags support (e.g., 'AI')
  target?: string;     // Added target (Function/Link) field

  // New Report Fields
  poc?: string;
  vulnDescription?: string;
  impact?: string;
  recommendation?: string;
  references?: string;

  cvssVector?: string;
  cvssScore?: number;

  // New Phase 3 Fields
  dependencies?: string[];     // IDs of related test cases
  attachments?: TestCaseAttachment[];  // Screenshots, files
  priority?: 'Low' | 'Medium' | 'High';
  estimatedTime?: number;      // Minutes
  actualTime?: number;         // Minutes
}

export interface TestCaseAttachment {
  id: string;
  name: string;
  type: 'image' | 'file';
  data: string;        // Base64 data
  mimeType: string;
  createdAt: number;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  createdAt: number;
  testCases: ProjectTestCase[];

  // New Phase 3 Fields
  deadline?: number;           // Unix timestamp
  tags?: string[];             // Project-level tags
  targetUrl?: string;          // Main target URL
  techStack?: string[];        // Detected technologies
  templateId?: string;         // Source template ID
  isTemplate?: boolean;        // Mark as user template
  lastActivity?: number;       // Last update timestamp
}

// --- Project Templates ---

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  icon: string;                // Lucide icon name
  category: 'web' | 'api' | 'mobile' | 'custom';
  testCases: Omit<ProjectTestCase, 'id' | 'projectId' | 'createdAt'>[];
  tags?: string[];
}

// --- Activity Log ---

export interface ActivityLogEntry {
  id: string;
  projectId: string;
  testCaseId?: string;
  action: 'create' | 'update' | 'delete' | 'complete' | 'import';
  description: string;
  timestamp: number;
}

