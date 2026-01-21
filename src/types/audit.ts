/**
 * HIPAA Compliance: Audit Log Types
 * §164.312(b) - Audit Controls
 */

export type AuditAction =
    | 'LOGIN'
    | 'LOGOUT'
    | 'LOGIN_FAILED'
    | 'VIEW'
    | 'CREATE'
    | 'UPDATE'
    | 'DELETE'
    | 'EXPORT'
    | 'PRINT'
    | 'ACCESS_DENIED';

export type AuditResourceType =
    | 'PATIENT'
    | 'VISIT'
    | 'VITALS'
    | 'DOCUMENT'
    | 'MESSAGE'
    | 'CAREGIVER'
    | 'USER'
    | 'SETTINGS'
    | 'REPORT';

export interface AuditLogEntry {
    id?: string;
    user_id: string;
    user_email?: string;
    user_role?: string;
    action: AuditAction;
    resource_type?: AuditResourceType;
    resource_id?: string;
    ip_address?: string;
    user_agent?: string;
    metadata?: Record<string, any>;
    timestamp: string;
    success: boolean;
    error_message?: string;
}

export interface AuditLogFilter {
    user_id?: string;
    action?: AuditAction;
    resource_type?: AuditResourceType;
    resource_id?: string;
    start_date?: string;
    end_date?: string;
    success?: boolean;
}
