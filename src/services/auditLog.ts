import { supabase } from '@/integrations/supabase/client';
import { AuditLogEntry, AuditAction, AuditResourceType } from '@/types/audit';

/**
 * HIPAA Compliance: Audit Logging Service
 * §164.312(b) - Audit Controls
 * 
 * Records and examines activity in information systems that contain or use
 * electronic protected health information (ePHI).
 */

/**
 * Get client IP address (best effort)
 * Note: In production, this should be handled server-side
 */
async function getClientIP(): Promise<string> {
    try {
        // This is a fallback - in production, use server-side IP detection
        const response = await fetch('https://api.ipify.org?format=json');
        const data = await response.json();
        return data.ip || 'unknown';
    } catch {
        return 'unknown';
    }
}

/**
 * Log an audit event
 */
export async function logAuditEvent(params: {
    userId: string;
    userEmail?: string;
    userRole?: string;
    action: AuditAction;
    resourceType?: AuditResourceType;
    resourceId?: string;
    metadata?: Record<string, any>;
    success?: boolean;
    errorMessage?: string;
}): Promise<void> {
    try {
        const ipAddress = await getClientIP();
        const userAgent = navigator.userAgent;

        const auditEntry: AuditLogEntry = {
            user_id: params.userId,
            user_email: params.userEmail,
            user_role: params.userRole,
            action: params.action,
            resource_type: params.resourceType,
            resource_id: params.resourceId,
            ip_address: ipAddress,
            user_agent: userAgent,
            metadata: params.metadata,
            timestamp: new Date().toISOString(),
            success: params.success ?? true,
            error_message: params.errorMessage,
        };

        // Log to Supabase audit_logs table
        const { error } = await supabase
            .from('audit_logs')
            .insert(auditEntry);

        if (error) {
            console.error('Failed to log audit event:', error);
            // Don't throw - audit logging should not break application flow
        }
    } catch (error) {
        console.error('Audit logging error:', error);
        // Fail silently to not disrupt user experience
    }
}

/**
 * Log authentication events
 */
export async function logAuthEvent(params: {
    userId?: string;
    userEmail: string;
    action: 'LOGIN' | 'LOGOUT' | 'LOGIN_FAILED';
    success: boolean;
    errorMessage?: string;
}): Promise<void> {
    await logAuditEvent({
        userId: params.userId || 'anonymous',
        userEmail: params.userEmail,
        action: params.action,
        success: params.success,
        errorMessage: params.errorMessage,
    });
}

/**
 * Log PHI access (viewing patient records)
 */
export async function logPHIAccess(params: {
    userId: string;
    userEmail: string;
    userRole: string;
    resourceType: AuditResourceType;
    resourceId: string;
    action: 'VIEW' | 'CREATE' | 'UPDATE' | 'DELETE' | 'EXPORT' | 'PRINT';
    metadata?: Record<string, any>;
}): Promise<void> {
    await logAuditEvent({
        userId: params.userId,
        userEmail: params.userEmail,
        userRole: params.userRole,
        action: params.action,
        resourceType: params.resourceType,
        resourceId: params.resourceId,
        metadata: params.metadata,
        success: true,
    });
}

/**
 * Log access denied events
 */
export async function logAccessDenied(params: {
    userId: string;
    userEmail: string;
    userRole: string;
    resourceType: AuditResourceType;
    resourceId: string;
    reason: string;
}): Promise<void> {
    await logAuditEvent({
        userId: params.userId,
        userEmail: params.userEmail,
        userRole: params.userRole,
        action: 'ACCESS_DENIED',
        resourceType: params.resourceType,
        resourceId: params.resourceId,
        metadata: { reason: params.reason },
        success: false,
    });
}

/**
 * Retrieve audit logs (for administrators)
 */
export async function getAuditLogs(params: {
    userId?: string;
    action?: AuditAction;
    resourceType?: AuditResourceType;
    startDate?: string;
    endDate?: string;
    limit?: number;
}): Promise<AuditLogEntry[]> {
    try {
        let query = supabase
            .from('audit_logs')
            .select('*')
            .order('timestamp', { ascending: false });

        if (params.userId) {
            query = query.eq('user_id', params.userId);
        }
        if (params.action) {
            query = query.eq('action', params.action);
        }
        if (params.resourceType) {
            query = query.eq('resource_type', params.resourceType);
        }
        if (params.startDate) {
            query = query.gte('timestamp', params.startDate);
        }
        if (params.endDate) {
            query = query.lte('timestamp', params.endDate);
        }
        if (params.limit) {
            query = query.limit(params.limit);
        }

        const { data, error } = await query;

        if (error) {
            console.error('Failed to retrieve audit logs:', error);
            return [];
        }

        return data || [];
    } catch (error) {
        console.error('Error retrieving audit logs:', error);
        return [];
    }
}
