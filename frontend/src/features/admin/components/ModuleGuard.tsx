import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate, useLocation } from 'react-router-dom';
import type { RootState } from '../../../store';
import { Lock } from 'lucide-react';
import { Button } from '../../../components/ui/Button';

interface ModuleGuardProps {
    module: string;
    children: React.ReactNode;
}

const ModuleGuard: React.FC<ModuleGuardProps> = ({ module, children }) => {
    const { user, loading } = useSelector((state: RootState) => state.auth);
    const location = useLocation();

    if (loading) {
        return null; // Or a smaller spinner if used inside a layout
    }

    if (!user) {
        return <Navigate to="/admin/login" state={{ from: location }} replace />;
    }

    // Super Admin has access to everything
    if (user.role === 'super_admin') {
        return <>{children}</>;
    }

    // Check module permissions
    const hasModuleAccess = () => {
        // If specific modules are assigned, check if the requested module is included
        if (user.modules && user.modules.length > 0) {
            return user.modules.includes(module);
        }

        // If no specific modules are assigned, default to role-based access
        // (Role-based access is already handled by AdminLayout/App.tsx, 
        // but we add it here as a safety net)
        return true;
    };

    if (!hasModuleAccess()) {
        return (
            <div className="flex-center" style={{ minHeight: '400px', width: '100%', padding: 'var(--space-2xl)' }}>
                <div className="card flex-column flex-center" style={{
                    maxWidth: '500px',
                    padding: 'var(--space-3xl)',
                    textAlign: 'center',
                    gap: 'var(--space-lg)',
                    borderTop: '4px solid var(--error)'
                }}>
                    <div style={{
                        width: '64px',
                        height: '64px',
                        borderRadius: '50%',
                        backgroundColor: 'hsla(var(--error-h), var(--error-s), var(--error-l), 0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'var(--error)'
                    }}>
                        <Lock size={32} />
                    </div>
                    <div>
                        <h2 style={{ marginBottom: 'var(--space-xs)' }}>Access Restricted</h2>
                        <p style={{ color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                            To access this page, you must be a <strong>super admin</strong> or have this module enabled by an administrator.
                        </p>
                    </div>
                    <Button onClick={() => window.history.back()} variant="ghost">
                        Go Back
                    </Button>
                </div>
            </div>
        );
    }

    return <>{children}</>;
};

export default ModuleGuard;
