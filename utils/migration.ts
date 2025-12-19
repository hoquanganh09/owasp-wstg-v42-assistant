/**
 * OWASP WSTG v4.2 Assistant - Data Migration Utilities
 * Handles localStorage data versioning and migrations
 */

// ============ Types ============

export interface VersionedData<T> {
    version: number;
    data: T;
    updatedAt: number;
}

interface MigrationFn<T = any> {
    fromVersion: number;
    toVersion: number;
    migrate: (data: any) => T;
}

// ============ Constants ============

// Current data schema version - increment when schema changes
export const CURRENT_VERSION = 2;

// Storage keys
export const STORAGE_KEYS = {
    PROJECTS: 'wstg_projects',
    PROGRESS: 'wstg_progress',
    THEME: 'wstg_theme',
    CHAT_SESSIONS: 'wstg_chat_sessions',
} as const;

// ============ Migration Definitions ============

/**
 * Migration from v1 to v2:
 * - Added version wrapper to all stored data
 * - Added lastActivity field to projects
 * - Normalized test case status values
 */
const migrateV1ToV2: MigrationFn = {
    fromVersion: 1,
    toVersion: 2,
    migrate: (data: any) => {
        // If data is already an array of projects, wrap it
        if (Array.isArray(data)) {
            return data.map((project: any) => ({
                ...project,
                lastActivity: project.lastActivity || project.createdAt || Date.now(),
                testCases: (project.testCases || []).map((tc: any) => ({
                    ...tc,
                    // Ensure status is in correct format
                    status: normalizeStatus(tc.status),
                    // Add missing fields with defaults
                    tags: tc.tags || [],
                    priority: tc.priority || 'Medium',
                })),
            }));
        }
        return data;
    },
};

// All migrations in order
const MIGRATIONS: MigrationFn[] = [
    migrateV1ToV2,
    // Add future migrations here
];

// ============ Helper Functions ============

/**
 * Normalize status values from old formats
 */
const normalizeStatus = (status: string): string => {
    const statusMap: Record<string, string> = {
        'NOT_STARTED': 'NOT_STARTED',
        'IN_PROGRESS': 'IN_PROGRESS',
        'COMPLETED': 'COMPLETED',
        'NOT_BUG': 'NOT_BUG',
        'NOT_APPLICABLE': 'NOT_BUG', // Old value
        'not_started': 'NOT_STARTED',
        'in_progress': 'IN_PROGRESS',
        'completed': 'COMPLETED',
    };
    return statusMap[status] || 'NOT_STARTED';
};

/**
 * Detect version from data structure
 */
const detectVersion = (data: any): number => {
    // If data has explicit version, use it
    if (data && typeof data === 'object' && 'version' in data) {
        return data.version;
    }

    // Otherwise, assume v1 (legacy format)
    return 1;
};

// ============ Core Functions ============

/**
 * Run all necessary migrations on data
 */
export const migrateData = <T>(rawData: any): VersionedData<T> => {
    let currentVersion = detectVersion(rawData);
    let data = currentVersion === 1 ? rawData : rawData.data;

    // Run migrations sequentially
    for (const migration of MIGRATIONS) {
        if (currentVersion >= migration.fromVersion && currentVersion < migration.toVersion) {
            console.log(`Running migration v${migration.fromVersion} → v${migration.toVersion}`);
            data = migration.migrate(data);
            currentVersion = migration.toVersion;
        }
    }

    return {
        version: CURRENT_VERSION,
        data: data as T,
        updatedAt: Date.now(),
    };
};

/**
 * Load and migrate data from localStorage
 */
export const loadFromStorage = <T>(key: string, defaultValue: T): T => {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return defaultValue;

        const parsed = JSON.parse(raw);
        const version = detectVersion(parsed);

        // If already at current version, return data directly
        if (version === CURRENT_VERSION && parsed.data !== undefined) {
            return parsed.data as T;
        }

        // Migrate and save
        const migrated = migrateData<T>(parsed);
        localStorage.setItem(key, JSON.stringify(migrated));

        return migrated.data;
    } catch (error) {
        console.error(`Error loading ${key} from storage:`, error);
        return defaultValue;
    }
};

/**
 * Save data to localStorage with versioning
 */
export const saveToStorage = <T>(key: string, data: T): boolean => {
    try {
        const versioned: VersionedData<T> = {
            version: CURRENT_VERSION,
            data,
            updatedAt: Date.now(),
        };
        localStorage.setItem(key, JSON.stringify(versioned));
        return true;
    } catch (error) {
        console.error(`Error saving ${key} to storage:`, error);

        // Check if it's a quota exceeded error
        if (error instanceof DOMException && error.name === 'QuotaExceededError') {
            console.warn('localStorage quota exceeded. Consider clearing old data.');
        }

        return false;
    }
};

/**
 * Clear a specific key from storage
 */
export const clearFromStorage = (key: string): void => {
    try {
        localStorage.removeItem(key);
    } catch (error) {
        console.error(`Error clearing ${key} from storage:`, error);
    }
};

/**
 * Get storage usage info
 */
export const getStorageInfo = (): { used: number; available: number; percentage: number } => {
    let used = 0;

    try {
        // Use localStorage.length and localStorage.key() for proper browser compatibility
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key) {
                const value = localStorage.getItem(key);
                used += (key.length + (value?.length || 0)) * 2; // UTF-16 = 2 bytes per char
            }
        }
    } catch (error) {
        console.error('Error calculating storage usage:', error);
    }

    // Assume 5MB limit (typical for most browsers)
    const total = 5 * 1024 * 1024;

    return {
        used,
        available: total - used,
        percentage: Math.round((used / total) * 100),
    };
};

/**
 * Export all data for backup
 */
export const exportAllData = (): Record<string, any> => {
    const backup: Record<string, any> = {
        exportedAt: new Date().toISOString(),
        version: CURRENT_VERSION,
        data: {},
    };

    for (const [name, key] of Object.entries(STORAGE_KEYS)) {
        try {
            const raw = localStorage.getItem(key);
            if (raw) {
                backup.data[name] = JSON.parse(raw);
            }
        } catch (error) {
            console.error(`Error exporting ${name}:`, error);
        }
    }

    return backup;
};

/**
 * Import data from backup
 */
export const importAllData = (backup: Record<string, any>): boolean => {
    try {
        if (!backup.data || typeof backup.data !== 'object') {
            throw new Error('Invalid backup format');
        }

        for (const [name, key] of Object.entries(STORAGE_KEYS)) {
            if (backup.data[name]) {
                const migrated = migrateData(backup.data[name]);
                localStorage.setItem(key, JSON.stringify(migrated));
            }
        }

        return true;
    } catch (error) {
        console.error('Error importing backup:', error);
        return false;
    }
};
