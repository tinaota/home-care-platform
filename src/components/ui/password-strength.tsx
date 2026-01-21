import React from 'react';
import { Check, X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface PasswordStrengthProps {
    password: string;
    className?: string;
}

interface PasswordRequirement {
    label: string;
    test: (password: string) => boolean;
}

const requirements: PasswordRequirement[] = [
    {
        label: 'At least 12 characters',
        test: (pwd) => pwd.length >= 12,
    },
    {
        label: 'Contains uppercase letter',
        test: (pwd) => /[A-Z]/.test(pwd),
    },
    {
        label: 'Contains lowercase letter',
        test: (pwd) => /[a-z]/.test(pwd),
    },
    {
        label: 'Contains number',
        test: (pwd) => /[0-9]/.test(pwd),
    },
    {
        label: 'Contains special character (!@#$%^&*)',
        test: (pwd) => /[^A-Za-z0-9]/.test(pwd),
    },
];

export function PasswordStrength({ password, className }: PasswordStrengthProps) {
    const passedRequirements = requirements.filter((req) => req.test(password));
    const strength = passedRequirements.length;
    const percentage = (strength / requirements.length) * 100;

    const getStrengthColor = () => {
        if (percentage === 100) return 'bg-green-500';
        if (percentage >= 60) return 'bg-yellow-500';
        if (percentage >= 40) return 'bg-orange-500';
        return 'bg-red-500';
    };

    const getStrengthLabel = () => {
        if (percentage === 100) return 'Strong';
        if (percentage >= 60) return 'Good';
        if (percentage >= 40) return 'Fair';
        return 'Weak';
    };

    if (!password) return null;

    return (
        <div className={cn('space-y-2', className)}>
            {/* Strength Bar */}
            <div className="space-y-1">
                <div className="flex justify-between items-center text-xs">
                    <span className="text-muted-foreground">Password Strength</span>
                    <span className={cn(
                        'font-medium',
                        percentage === 100 && 'text-green-600',
                        percentage >= 60 && percentage < 100 && 'text-yellow-600',
                        percentage >= 40 && percentage < 60 && 'text-orange-600',
                        percentage < 40 && 'text-red-600'
                    )}>
                        {getStrengthLabel()}
                    </span>
                </div>
                <div className="h-2 bg-muted rounded-full overflow-hidden">
                    <div
                        className={cn('h-full transition-all duration-300', getStrengthColor())}
                        style={{ width: `${percentage}%` }}
                    />
                </div>
            </div>

            {/* Requirements Checklist */}
            <div className="space-y-1">
                {requirements.map((req, index) => {
                    const passed = req.test(password);
                    return (
                        <div
                            key={index}
                            className="flex items-center gap-2 text-xs"
                        >
                            {passed ? (
                                <Check className="h-3 w-3 text-green-600 flex-shrink-0" />
                            ) : (
                                <X className="h-3 w-3 text-muted-foreground flex-shrink-0" />
                            )}
                            <span className={cn(
                                passed ? 'text-green-600' : 'text-muted-foreground'
                            )}>
                                {req.label}
                            </span>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

/**
 * Validates password against HIPAA-compliant requirements
 * HIPAA §164.308(a)(5)(ii)(D) - Password Management
 */
export function validatePassword(password: string): {
    isValid: boolean;
    errors: string[];
} {
    const errors: string[] = [];

    requirements.forEach((req) => {
        if (!req.test(password)) {
            errors.push(req.label);
        }
    });

    return {
        isValid: errors.length === 0,
        errors,
    };
}
