import React, { useState, useEffect } from 'react';
import { adminService } from '../../../services/adminService';
import { Loader2, Search, Puzzle } from 'lucide-react';
import SEO from '../../../components/seo/SEO';
import { toast } from 'react-hot-toast';

interface Module {
    slug: string;
    name: string;
    description: string;
    is_enabled: boolean;
    requires_license_tier?: string;
    config?: Record<string, string | number | boolean>;
}

const ModulesPage: React.FC = () => {
    const [modules, setModules] = useState<Module[]>([]);
    const [loading, setLoading] = useState(true);
    const [toggling, setToggling] = useState<string | null>(null);
    const [search, setSearch] = useState('');

    useEffect(() => { fetchModules(); }, []);

    const fetchModules = async () => {
        setLoading(true);
        try {
            const res = await adminService.getModules();
            setModules(res.data?.data ?? []);
        } catch {
            toast.error('Failed to load modules');
        } finally {
            setLoading(false);
        }
    };

    const toggleModule = async (slug: string, currentlyEnabled: boolean) => {
        setToggling(slug);
        try {
            await adminService.toggleModule(slug);
            setModules(prev => prev.map(m => m.slug === slug ? { ...m, is_enabled: !currentlyEnabled } : m));
            toast.success(`Module ${currentlyEnabled ? 'disabled' : 'enabled'}`);
        } catch {
            toast.error(`Failed to toggle module: ${slug}`);
        } finally {
            setToggling(null);
        }
    };

    const filteredModules = modules.filter(m =>
        m.name.toLowerCase().includes(search.toLowerCase()) ||
        m.slug.toLowerCase().includes(search.toLowerCase()) ||
        (m.description ?? '').toLowerCase().includes(search.toLowerCase())
    );

    const coreModules = filteredModules.filter(m => ['products', 'orders', 'cart', 'users'].includes(m.slug));
    const featureModules = filteredModules.filter(m => !['products', 'orders', 'cart', 'users'].includes(m.slug));

    const ModuleCard: React.FC<{ module: Module }> = ({ module }) => (
        <div className="module-card" style={{
            borderColor: module.is_enabled ? 'var(--primary)' : 'var(--border)',
            opacity: module.is_enabled ? 1 : 0.75,
            flexDirection: 'column',
            alignItems: 'stretch',
        }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ flex: 1 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                        <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{module.name}</span>
                        {module.requires_license_tier && (
                            <span className="status-badge info" style={{ textTransform: 'uppercase', fontSize: '0.65rem' }}>
                                {module.requires_license_tier}
                            </span>
                        )}
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: '4px 0 0' }}>
                        {module.description ?? `Module: ${module.slug}`}
                    </p>
                    <p style={{ fontSize: '0.75rem', fontFamily: 'monospace', color: 'var(--text-muted)', fontStyle: 'italic', margin: '4px 0 0' }}>
                        {module.slug}
                    </p>
                </div>
                <div style={{ marginLeft: 'var(--space-md)', flexShrink: 0 }}>
                    <label className="switch">
                        <input
                            type="checkbox"
                            checked={module.is_enabled}
                            disabled={toggling === module.slug}
                            onChange={() => toggleModule(module.slug, module.is_enabled)}
                        />
                        <span className="slider"></span>
                    </label>
                </div>
            </div>
            <div style={{ marginTop: 'var(--space-sm)' }}>
                <span className={`status-badge ${module.is_enabled ? 'success' : 'neutral'}`}>
                    {module.is_enabled ? 'Enabled' : 'Disabled'}
                </span>
            </div>
        </div>
    );

    if (loading) {
        return (
            <div className="flex-center" style={{ height: '256px' }}>
                <Loader2 className="animate-spin" size={32} color="var(--primary)" />
            </div>
        );
    }

    return (
        <div className="section-gap">
            <SEO title="Module Management | Admin" description="Enable or disable feature modules" />

            {/* Header */}
            <div className="page-header">
                <div>
                    <h1><Puzzle size={22} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'text-bottom' }} />Module Management</h1>
                    <p>Enable or disable feature modules based on your license tier</p>
                </div>
            </div>

            {/* Search */}
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', padding: 'var(--space-md)' }}>
                <Search size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                <input
                    className="form-input"
                    style={{ border: 'none', background: 'transparent', maxWidth: '400px' }}
                    type="text"
                    placeholder="Search modules..."
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                />
            </div>

            {/* Core Modules */}
            {coreModules.length > 0 && (
                <div>
                    <h2 style={{
                        fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)',
                        textTransform: 'uppercase', letterSpacing: '0.05em',
                        marginBottom: 'var(--space-md)'
                    }}>Core Modules</h2>
                    <div className="form-grid-3">
                        {coreModules.map(m => <ModuleCard key={m.slug} module={m} />)}
                    </div>
                </div>
            )}

            {/* Feature Modules */}
            {featureModules.length > 0 && (
                <div>
                    <h2 style={{
                        fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)',
                        textTransform: 'uppercase', letterSpacing: '0.05em',
                        marginBottom: 'var(--space-md)'
                    }}>Feature Modules</h2>
                    <div className="form-grid-3">
                        {featureModules.map(m => <ModuleCard key={m.slug} module={m} />)}
                    </div>
                </div>
            )}

            {filteredModules.length === 0 && (
                <div style={{ textAlign: 'center', padding: 'var(--space-3xl)', color: 'var(--text-muted)' }}>
                    <p style={{ fontSize: '1.1rem' }}>No modules found{search ? ` for "${search}"` : ''}.</p>
                </div>
            )}
        </div>
    );
};

export default ModulesPage;
