import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../../services/adminService';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import {
    Plus, Search, Edit2, Trash2, Eye, EyeOff,
    FileText, Globe, Loader2
} from 'lucide-react';
import { toast } from 'react-hot-toast';
import { Modal } from '../../../components/ui/Modal';
import { useForm } from 'react-hook-form';

const CMSPages: React.FC = () => {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingPage, setEditingPage] = useState<any>(null);

    const { data: pagesData, isLoading } = useQuery({
        queryKey: ['admin-pages'],
        queryFn: () => adminService.getPages({ search: searchTerm }),
    });

    const pages = pagesData?.data?.data || [];

    const deleteMutation = useMutation({
        mutationFn: (id: number) => adminService.deletePage(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-pages'] });
            toast.success('Page deleted successfully');
        },
    });

    const togglePublishMutation = useMutation({
        mutationFn: ({ id, published }: { id: number, published: boolean }) =>
            published ? adminService.unpublishPage(id) : adminService.publishPage(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-pages'] });
            toast.success('Page status updated');
        },
    });

    const handleEdit = (page: any) => {
        setEditingPage(page);
        setIsModalOpen(true);
    };

    const handleCreate = () => {
        setEditingPage(null);
        setIsModalOpen(true);
    };

    return (
        <div className="section-gap">
            {/* Header */}
            <div className="page-header">
                <div>
                    <h1><FileText size={22} style={{ display: 'inline', marginRight: '8px', verticalAlign: 'text-bottom' }} />CMS Pages</h1>
                    <p>Manage your storefront's static content and landing pages.</p>
                </div>
                <Button onClick={handleCreate} leftIcon={<Plus size={18} />}>
                    Create Page
                </Button>
            </div>

            {/* Filter Bar */}
            <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)', padding: 'var(--space-md)' }}>
                <Search size={18} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                <input
                    type="text"
                    placeholder="Search pages by title or slug..."
                    className="form-input"
                    style={{ border: 'none', background: 'transparent' }}
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                />
            </div>

            {/* Pages Table */}
            <div className="table-card">
                <table className="admin-table">
                    <thead>
                        <tr>
                            <th>Title & Slug</th>
                            <th>Status</th>
                            <th>Template</th>
                            <th>Modified</th>
                            <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading ? (
                            <tr>
                                <td colSpan={5} style={{ textAlign: 'center', padding: 'var(--space-2xl)' }}>
                                    <Loader2 className="animate-spin" size={32} color="var(--primary)" />
                                </td>
                            </tr>
                        ) : pages.length === 0 ? (
                            <tr>
                                <td colSpan={5} style={{ textAlign: 'center', padding: 'var(--space-2xl)', color: 'var(--text-muted)' }}>
                                    No pages found. Create your first page to get started.
                                </td>
                            </tr>
                        ) : (
                            pages.map((page: any) => (
                                <tr key={page.id}>
                                    <td>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                                            <div style={{
                                                width: '36px', height: '36px',
                                                background: 'var(--primary-light)', borderRadius: 'var(--radius-md)',
                                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                color: 'var(--primary)', flexShrink: 0
                                            }}>
                                                <FileText size={18} />
                                            </div>
                                            <div>
                                                <div style={{ fontWeight: 600 }}>{page.title}</div>
                                                <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>/{page.slug}</div>
                                            </div>
                                        </div>
                                    </td>
                                    <td>
                                        <Badge variant={page.is_published ? 'success' : 'warning'}>
                                            {page.is_published ? 'Published' : 'Draft'}
                                        </Badge>
                                    </td>
                                    <td className="muted" style={{ textTransform: 'capitalize' }}>
                                        {page.template?.replace('-', ' ') || 'Default'}
                                    </td>
                                    <td className="muted" style={{ fontSize: '0.8rem' }}>
                                        {new Date(page.updated_at).toLocaleDateString()}
                                    </td>
                                    <td className="actions">
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: '4px' }}>
                                            <Button
                                                variant="ghost" size="sm"
                                                onClick={() => togglePublishMutation.mutate({ id: page.id, published: page.is_published })}
                                                title={page.is_published ? 'Unpublish' : 'Publish'}
                                            >
                                                {page.is_published ? <EyeOff size={16} /> : <Eye size={16} />}
                                            </Button>
                                            <Button variant="ghost" size="sm" onClick={() => handleEdit(page)} title="Edit">
                                                <Edit2 size={16} />
                                            </Button>
                                            <Button
                                                variant="ghost" size="sm"
                                                style={{ color: 'var(--error)' }}
                                                onClick={() => {
                                                    if (confirm('Delete this page?')) deleteMutation.mutate(page.id);
                                                }}
                                                title="Delete"
                                            >
                                                <Trash2 size={16} />
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            <PageFormModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                initialData={editingPage}
            />
        </div>
    );
};

const PageFormModal: React.FC<{ isOpen: boolean, onClose: () => void, initialData?: any }> = ({ isOpen, onClose, initialData }) => {
    const queryClient = useQueryClient();
    const isEdit = !!initialData;
    const { register, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({
        defaultValues: initialData || {
            title: '', slug: '', content: '', template: 'default',
            is_published: false, meta_title: '', meta_description: '', meta_keywords: '',
            show_in_menu: false, menu_order: 0
        }
    });

    React.useEffect(() => {
        if (isOpen) {
            reset(initialData || {
                title: '', slug: '', content: '', template: 'default',
                is_published: false, meta_title: '', meta_description: '', meta_keywords: '',
                show_in_menu: false, menu_order: 0
            });
        }
    }, [isOpen, initialData, reset]);

    const mutation = useMutation({
        mutationFn: (data: any) => isEdit ? adminService.updatePage(initialData.id, data) : adminService.createPage(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-pages'] });
            toast.success(`Page ${isEdit ? 'updated' : 'created'} successfully`);
            onClose();
        },
        onError: (error: any) => {
            toast.error(error.response?.data?.message || 'Something went wrong');
        }
    });

    const onSubmit = (data: any) => mutation.mutate(data);

    const title = watch('title');
    React.useEffect(() => {
        if (!isEdit && title) {
            const generatedSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            setValue('slug', generatedSlug);
        }
    }, [title, setValue, isEdit]);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Page' : 'Create New Page'} maxWidth="4xl">
            <form onSubmit={handleSubmit(onSubmit)} className="section-gap">
                {/* Title + Slug */}
                <div className="form-grid-2">
                    <div className="form-group">
                        <label className="label">Page Title *</label>
                        <input {...register('title', { required: 'Title is required' })} className="form-input" placeholder="e.g. Privacy Policy" />
                        {errors.title && <span className="error-text">{errors.title.message as string}</span>}
                    </div>
                    <div className="form-group">
                        <label className="label">Slug *</label>
                        <div style={{ display: 'flex' }}>
                            <span style={{
                                background: 'var(--bg-main)', padding: '8px 12px',
                                border: '1px solid var(--border-strong)', borderRight: 'none',
                                borderRadius: 'var(--radius-md) 0 0 var(--radius-md)',
                                fontSize: '0.85rem', color: 'var(--text-muted)',
                                display: 'flex', alignItems: 'center'
                            }}>/page/</span>
                            <input {...register('slug', { required: 'Slug is required' })} className="form-input" style={{ borderRadius: '0 var(--radius-md) var(--radius-md) 0' }} placeholder="privacy-policy" />
                        </div>
                        {errors.slug && <span className="error-text">{errors.slug.message as string}</span>}
                    </div>
                </div>

                {/* Content */}
                <div className="form-group">
                    <label className="label">Content (HTML/Markdown) *</label>
                    <textarea
                        {...register('content', { required: 'Content is required' })}
                        className="form-input"
                        rows={12}
                        style={{ fontFamily: 'monospace', fontSize: '0.85rem', lineHeight: 1.6 }}
                        placeholder="Write your page content here..."
                    />
                    {errors.content && <span className="error-text">{errors.content.message as string}</span>}
                </div>

                {/* Options */}
                <div className="form-grid-3">
                    <div className="form-group">
                        <label className="label">Template</label>
                        <select {...register('template')} className="form-input">
                            <option value="default">Default</option>
                            <option value="full-width">Full Width</option>
                            <option value="sidebar">With Sidebar</option>
                        </select>
                    </div>
                    <label className="checkbox-item" style={{ paddingTop: 'var(--space-lg)' }}>
                        <input type="checkbox" {...register('is_published')} />
                        Publish immediately
                    </label>
                    <label className="checkbox-item" style={{ paddingTop: 'var(--space-lg)' }}>
                        <input type="checkbox" {...register('show_in_menu')} />
                        Show in footer menu
                    </label>
                </div>

                {/* SEO Section */}
                <div className="form-section">
                    <div className="section-title">
                        <Globe size={18} /> SEO & Metadata
                    </div>
                    <div className="form-grid-2">
                        <div className="form-group">
                            <label className="label">Meta Title</label>
                            <input {...register('meta_title')} className="form-input" placeholder="SEO Title (defaults to Page Title)" />
                        </div>
                        <div className="form-group">
                            <label className="label">Meta Keywords</label>
                            <input {...register('meta_keywords')} className="form-input" placeholder="e.g. supplements, health" />
                        </div>
                    </div>
                    <div className="form-group" style={{ marginTop: 'var(--space-md)' }}>
                        <label className="label">Meta Description</label>
                        <textarea {...register('meta_description')} className="form-input" rows={3} placeholder="Search engine description (max 160 chars)" />
                    </div>
                </div>

                {/* Footer */}
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-md)' }}>
                    <Button variant="outline" onClick={onClose} type="button">Cancel</Button>
                    <Button type="submit" isLoading={mutation.isPending}>
                        {isEdit ? 'Update Page' : 'Save Page'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default CMSPages;
