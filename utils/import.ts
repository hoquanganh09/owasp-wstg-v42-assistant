/**
 * Burp Suite & OWASP ZAP Import Utilities
 */
import { ProjectTestCase, TestStatus } from '../types';
import { generateId } from './helpers';

// Burp Suite XML item interface
interface BurpItem {
    host: string;
    path: string;
    method: string;
    request: string;
    response?: string;
    status?: string;
    mimetype?: string;
}

// ZAP Alert interface
interface ZapAlert {
    name: string;
    risk: string;
    confidence: string;
    description: string;
    uri: string;
    method: string;
    solution?: string;
    reference?: string;
    cweid?: string;
}

/**
 * Parse Burp Suite XML export
 */
export function parseBurpSuiteXML(xmlContent: string): BurpItem[] {
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlContent, 'text/xml');
    const items: BurpItem[] = [];

    const itemNodes = doc.querySelectorAll('item');
    itemNodes.forEach(item => {
        const host = item.querySelector('host')?.textContent || '';
        const path = item.querySelector('path')?.textContent || '/';
        const method = item.querySelector('method')?.textContent || 'GET';
        const request = item.querySelector('request')?.textContent || '';
        const response = item.querySelector('response')?.textContent || '';
        const status = item.querySelector('status')?.textContent || '';
        const mimetype = item.querySelector('mimetype')?.textContent || '';

        if (host && request) {
            items.push({ host, path, method, request, response, status, mimetype });
        }
    });

    return items;
}

/**
 * Convert Burp items to test cases
 */
export function burpItemsToTestCases(
    items: BurpItem[],
    projectId: string
): Omit<ProjectTestCase, 'id' | 'projectId' | 'createdAt'>[] {
    return items.map(item => {
        // Determine WSTG ID based on method and path
        let wstgId = 'WSTG-INFO-06'; // Default: entry points
        let severity: ProjectTestCase['severity'] = 'Info';

        // Simple heuristics for WSTG mapping
        if (item.path.includes('login') || item.path.includes('auth')) {
            wstgId = 'WSTG-ATHN-04';
            severity = 'High';
        } else if (item.path.includes('admin')) {
            wstgId = 'WSTG-ATHZ-02';
            severity = 'High';
        } else if (item.path.includes('upload')) {
            wstgId = 'WSTG-INPV-12';
            severity = 'Medium';
        } else if (item.path.includes('api')) {
            wstgId = 'WSTG-INPV-01';
            severity = 'Medium';
        } else if (item.method === 'POST') {
            wstgId = 'WSTG-INPV-05';
            severity = 'Medium';
        }

        return {
            title: `[Burp] ${item.method} ${item.path}`,
            wstgId,
            description: `Imported from Burp Suite\nHost: ${item.host}\nMethod: ${item.method}\nPath: ${item.path}`,
            status: TestStatus.NOT_STARTED,
            severity,
            notes: '',
            tags: ['Burp Import'],
            target: `${item.method} ${item.host}${item.path}`,
            poc: item.request,
        };
    });
}

/**
 * Parse OWASP ZAP JSON report
 */
export function parseZapJSON(jsonContent: string): ZapAlert[] {
    try {
        const data = JSON.parse(jsonContent);
        const alerts: ZapAlert[] = [];

        // ZAP report can have different structures
        const siteAlerts = data.site || data.sites || [];

        (Array.isArray(siteAlerts) ? siteAlerts : [siteAlerts]).forEach((site: any) => {
            const siteAlertList = site.alerts || site.alert || [];

            (Array.isArray(siteAlertList) ? siteAlertList : [siteAlertList]).forEach((alert: any) => {
                if (alert.name || alert.alert) {
                    alerts.push({
                        name: alert.name || alert.alert || 'Unknown',
                        risk: alert.riskdesc || alert.risk || 'Info',
                        confidence: alert.confidence || 'Medium',
                        description: alert.desc || alert.description || '',
                        uri: alert.uri || alert.url || '',
                        method: alert.method || 'GET',
                        solution: alert.solution || '',
                        reference: alert.reference || '',
                        cweid: alert.cweid || '',
                    });
                }
            });
        });

        return alerts;
    } catch (e) {
        console.error('Failed to parse ZAP JSON:', e);
        return [];
    }
}

/**
 * Map ZAP risk to severity
 */
function mapZapRiskToSeverity(risk: string): ProjectTestCase['severity'] {
    const lowerRisk = risk.toLowerCase();
    if (lowerRisk.includes('high')) return 'High';
    if (lowerRisk.includes('medium')) return 'Medium';
    if (lowerRisk.includes('low')) return 'Low';
    if (lowerRisk.includes('info')) return 'Info';
    return 'Medium';
}

/**
 * Map ZAP alert to WSTG ID
 */
function mapZapToWSTG(alert: ZapAlert): string {
    const name = alert.name.toLowerCase();

    // XSS
    if (name.includes('xss') || name.includes('cross-site scripting')) {
        return name.includes('stored') ? 'WSTG-INPV-02' : 'WSTG-INPV-01';
    }
    // SQL Injection
    if (name.includes('sql')) return 'WSTG-INPV-05';
    // CSRF
    if (name.includes('csrf')) return 'WSTG-SESS-05';
    // Headers
    if (name.includes('header') || name.includes('csp') || name.includes('x-frame')) {
        return 'WSTG-CONF-03';
    }
    // SSL/TLS
    if (name.includes('ssl') || name.includes('tls') || name.includes('certificate')) {
        return 'WSTG-CRYP-01';
    }
    // Cookies
    if (name.includes('cookie')) return 'WSTG-SESS-02';
    // Information disclosure
    if (name.includes('disclosure') || name.includes('information')) {
        return 'WSTG-INFO-05';
    }

    return 'WSTG-INFO-06';
}

/**
 * Convert ZAP alerts to test cases
 */
export function zapAlertsToTestCases(
    alerts: ZapAlert[],
    projectId: string
): Omit<ProjectTestCase, 'id' | 'projectId' | 'createdAt'>[] {
    return alerts.map(alert => ({
        title: `[ZAP] ${alert.name}`,
        wstgId: mapZapToWSTG(alert),
        description: alert.description.replace(/<[^>]*>/g, ''), // Strip HTML
        status: TestStatus.COMPLETED, // ZAP findings are already confirmed
        severity: mapZapRiskToSeverity(alert.risk),
        notes: '',
        tags: ['ZAP Import'],
        target: `${alert.method} ${alert.uri}`,
        vulnDescription: alert.description.replace(/<[^>]*>/g, ''),
        recommendation: alert.solution?.replace(/<[^>]*>/g, '') || '',
        references: alert.reference?.replace(/<[^>]*>/g, '') || '',
    }));
}

/**
 * Import test cases from file content
 */
export function importFromFile(
    fileContent: string,
    fileName: string,
    projectId: string
): Omit<ProjectTestCase, 'id' | 'projectId' | 'createdAt'>[] | null {
    const ext = fileName.toLowerCase().split('.').pop();

    if (ext === 'xml') {
        const burpItems = parseBurpSuiteXML(fileContent);
        if (burpItems.length > 0) {
            return burpItemsToTestCases(burpItems, projectId);
        }
    } else if (ext === 'json') {
        // Try ZAP format first
        const zapAlerts = parseZapJSON(fileContent);
        if (zapAlerts.length > 0) {
            return zapAlertsToTestCases(zapAlerts, projectId);
        }
    }

    return null;
}
