import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../../services/adminService';
import { Button } from '../../../components/ui/Button';
import { Badge } from '../../../components/ui/Badge';
import {
    Plus, Search, Edit2, Trash2, Eye, EyeOff,
    ChevronRight, FileText, Settings, Globe, Loader2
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
        <div className="space-y-8 animate-in fade-in duration-500">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-extrabold tracking-tight">CMS Pages</h1>
                    <p className="text-text-dim">Manage your storefront's static content and landing pages.</p>
                </div>
                <Button onClick={handleCreate} leftIcon={<Plus size={18} />}>
                    Create Page
                </Button>
            </div>

            {/* Filter Bar */}
            <div className="bg-card p-4 rounded-2xl border border-border shadow-sm flex items-center gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-dim" size={18} />
                    <input
                        type="text"
                        placeholder="Search pages by title or slug..."
                        className="input pl-12 w-full bg-secondary/30"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                </div>
            </div>

            {/* Pages Table */}
            <div className="bg-card rounded-2xl border border-border overflow-hidden shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-secondary/30 text-xs font-bold uppercase tracking-wider text-text-dim border-b border-border">
                            <tr>
                                <th className="px-6 py-4">Title & Slug</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Template</th>
                                <th className="px-6 py-4">Modified</th>
                                <th className="px-6 py-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border">
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center">
                                        <Loader2 className="animate-spin text-primary mx-auto" size={32} />
                                    </td>
                                </tr>
                            ) : pages.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-6 py-12 text-center text-text-dim">
                                        No pages found. Create your first page to get started.
                                    </td>
                                </tr>
                            ) : (
                                pages.map((page: any) => (
                                    <tr key={page.id} className="hover:bg-secondary/10 transition-colors group">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                                                    <FileText size={20} />
                                                </div>
                                                <div>
                                                    <div className="font-bold text-foreground">{page.title}</div>
                                                    <div className="text-xs text-text-dim font-mono">/{page.slug}</div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge variant={page.is_published ? 'success' : 'warning'}>
                                                {page.is_published ? 'Published' : 'Draft'}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4 text-sm text-text-secondary capitalize">
                                            {page.template?.replace('-', ' ') || 'Default'}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-text-dim">
                                            {new Date(page.updated_at).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    className="p-2 hover:bg-secondary rounded-lg transition-colors text-text-dim hover:text-primary"
                                                    title={page.is_published ? 'Unpublish' : 'Publish'}
                                                    onClick={() => togglePublishMutation.mutate({ id: page.id, published: page.is_published })}
                                                >
                                                    {page.is_published ? <EyeOff size={18} /> : <Eye size={18} />}
                                                </button>
                                                <button
                                                    className="p-2 hover:bg-secondary rounded-lg transition-colors text-text-dim hover:text-primary"
                                                    title="Edit"
                                                    onClick={() => handleEdit(page)}
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button
                                                    className="p-2 hover:bg-error/10 rounded-lg transition-colors text-text-dim hover:text-error"
                                                    title="Delete"
                                                    onClick={() => {
                                                        if (confirm('Are you sure you want to delete this page?')) {
                                                            deleteMutation.mutate(page.id);
                                                        }
                                                    }}
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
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
            title: '',
            slug: '',
            content: '',
            template: 'default',
            is_published: false,
            meta_title: '',
            meta_description: '',
            meta_keywords: '',
            show_in_menu: false,
            menu_order: 0
        }
    });

    React.useEffect(() => {
        if (isOpen) {
            reset(initialData || {
                title: '',
                slug: '',
                content: '',
                template: 'default',
                is_published: false,
                meta_title: '',
                meta_description: '',
                meta_keywords: '',
                show_in_menu: false,
                menu_order: 0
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

    // Auto-generate slug from title
    const title = watch('title');
    React.useEffect(() => {
        if (!isEdit && title) {
            const generatedSlug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            setValue('slug', generatedSlug);
        }
    }, [title, setValue, isEdit]);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={isEdit ? 'Edit Page' : 'Create New Page'} maxWidth="4xl">
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold uppercase tracking-wide text-text-dim">Page Title *</label>
                        <input {...register('title', { required: 'Title is required' })} className="input w-full" placeholder="e.g. Privacy Policy" />
                        {errors.title && <span className="text-xs text-error">{errors.title.message as string}</span>}
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-bold uppercase tracking-wide text-text-dim">Slug *</label>
                        <div className="flex items-center">
                            <span className="bg-secondary/50 h-12 px-4 flex items-center rounded-l-xl text-text-dim text-sm border-y border-l border-border">/page/</span>
                            <input {...register('slug', { required: 'Slug is required' })} className="input w-full rounded-l-none" placeholder="privacy-policy" />
                        </div>
                        {errors.slug && <span className="text-xs text-error">{errors.slug.message as string}</span>}
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-bold uppercase tracking-wide text-text-dim">Content (HTML/Markdown) *</label>
                    <textarea
                        {...register('content', { required: 'Content is required' })}
                        className="input w-full h-80 font-mono text-sm leading-relaxed p-6"
                        placeholder="Write your page content here..."
                    />
                    {errors.content && <span className="text-xs text-error">{errors.content.message as string}</span>}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-bold uppercase tracking-wide text-text-dim">Template</label>
                        <select {...register('template')} className="input w-full">
                            <option value="default">Default</option>
                            <option value="full-width">Full Width</option>
                            <option value="sidebar">With Sidebar</option>
                        </select>
                    </div>
                    <div className="flex items-center pt-8 gap-3">
                        <input type="checkbox" {...register('is_published')} id="is_published" className="w-5 h-5 rounded-md border-border text-primary focus:ring-primary" />
                        <label htmlFor="is_published" className="font-semibold text-foreground">Publish immediately</label>
                    </div>
                    <div className="flex items-center pt-8 gap-3">
                        <input type="checkbox" {...register('show_in_menu')} id="show_in_menu" className="w-5 h-5 rounded-md border-border text-primary focus:ring-primary" />
                        <label htmlFor="show_in_menu" className="font-semibold text-foreground">Show in footer menu</label>
                    </div>
                </div>

                <div className="bg-secondary/20 p-8 rounded-3xl space-y-6 border border-border/50">
                    <div className="flex items-center gap-2 text-primary">
                        <Globe size={20} />
                        <h4 className="font-extrabold uppercase tracking-wide text-sm">SEO & Metadata</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-text-dim ml-1">Meta Title</label>
                            <input {...register('meta_title')} className="input w-full bg-card" placeholder="SEO Title (defaults to Page Title)" />
                        </div>
                        <div className="space-y-2">
                            <label className="text-xs font-bold text-text-dim ml-1">Meta Keywords</label>
                            <input {...register('meta_keywords')} className="input w-full bg-card" placeholder="e.g. supplements, health, protein" />
                        </div>
                    </div>
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-text-dim ml-1">Meta Description</label>
                        <textarea {...register('meta_description')} className="input w-full h-24 bg-card" placeholder="Search engine description (max 160 characters)" />
                    </div>
                </div>

                <div className="flex justify-end gap-4 pt-4">
                    <Button variant="secondary" onClick={onClose} type="button">Cancel</Button>
                    <Button type="submit" isLoading={mutation.isPending}>
                        {isEdit ? 'Update Page' : 'Save Page'}
                    </Button>
                </div>
            </form>
        </Modal>
    );
};

export default CMSPages;
