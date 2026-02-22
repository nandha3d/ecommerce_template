import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../../services/adminService';
import {
    Search,
    Eye,
    RotateCcw,
    Loader2,
    ChevronLeft,
    ChevronRight,
    XCircle,
    AlertCircle,
    CheckCircle2,
    Truck,
    CreditCard
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { Button } from '../../../components/ui/Button';
import { Select } from '../../../components/ui/Select';
import { useGlobalization } from '../../../context/GlobalizationContext';

const ReturnManagement: React.FC = () => {
    const navigate = useNavigate();
    const queryClient = useQueryClient();
    const [page, setPage] = useState(1);
    const [statusFilter, setStatusFilter] = useState<string>('pending');
    const { formatPrice } = useGlobalization();

    const { data, isLoading } = useQuery({
        queryKey: ['admin-returns', page, statusFilter],
        queryFn: () => adminService.getReturns({ page, status: statusFilter }),
    });

    const updateStatusMutation = useMutation({
        mutationFn: ({ id, status, notes }: { id: number, status: string, notes?: string }) =>
            adminService.updateReturnStatus(id, { status, notes }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-returns'] });
            toast.success('Return status updated');
        },
        onError: () => toast.error('Failed to update status')
    });

    const refundMutation = useMutation({
        mutationFn: ({ id, amount, notes }: { id: number, amount?: number, notes?: string }) =>
            adminService.processReturnRefund(id, { amount, notes }),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['admin-returns'] });
            toast.success('Refund processed successfully');
        },
        onError: (error: any) => toast.error(error.response?.data?.message || 'Failed to process refund')
    });

    const returns = data?.data?.data?.data || [];
    const meta = data?.data?.data;

    const handleUpdateStatus = (id: number, status: string) => {
        const notes = window.prompt(`Enter notes for status change to ${status} (optional):`);
        if (notes !== null) updateStatusMutation.mutate({ id, status, notes });
    };

    const handleProcessRefund = (id: number, maxAmount: number) => {
        const amountStr = window.prompt(`Enter refund amount (Max ${formatPrice(maxAmount)}):`, (maxAmount / 100).toString());
        if (amountStr) {
            const amount = parseFloat(amountStr) * 100;
            const notes = window.prompt('Enter refund notes:');
            refundMutation.mutate({ id, amount, notes: notes || undefined });
        }
    };

    const statusOptions = [
        { value: 'pending', label: 'Pending Requests' },
        { value: 'approved', label: 'Approved (Awaiting Pick-up)' },
        { value: 'received', label: 'Received & Inspected' },
        { value: 'refunded', label: 'Refunded' },
        { value: 'rejected', label: 'Rejected' },
        { value: '', label: 'All History' }
    ];

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'pending': return 'warning';
            case 'approved': return 'info';
            case 'received': return 'primary';
            case 'refunded': return 'success';
            case 'rejected': return 'error';
            default: return 'secondary';
        }
    };

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xl)' }}>
            <div className="flex-between">
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                    <div className="flex-center" style={{ width: '40px', height: '40px', backgroundColor: 'var(--primary-light)', color: 'var(--primary)', borderRadius: 'var(--radius-md)' }}>
                        <RotateCcw size={24} />
                    </div>
                    <div>
                        <h1>Return Management</h1>
                        <p style={{ color: 'var(--text-secondary)' }}>Manage the full lifecycle of product returns and refunds.</p>
                    </div>
                </div>
            </div>

            <div className="card" style={{ padding: 'var(--space-md)', display: 'flex', gap: 'var(--space-md)', flexWrap: 'wrap' }}>
                <div style={{ minWidth: '200px' }}>
                    <Select options={statusOptions} value={statusFilter} onChange={setStatusFilter} />
                </div>
            </div>

            <div className="card" style={{ padding: 0, overflowX: 'auto' }}>
                {isLoading ? (
                    <div className="flex-center" style={{ padding: 'var(--space-2xl)' }}>
                        <Loader2 className="animate-spin" size={40} color="var(--primary)" />
                    </div>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '1000px' }}>
                        <thead>
                            <tr style={{ backgroundColor: 'var(--table-header-bg)', borderBottom: '1px solid var(--border)' }}>
                                <th style={{ padding: 'var(--space-lg)' }}>Order & Request</th>
                                <th>Customer</th>
                                <th>Items</th>
                                <th>Total Value</th>
                                <th>Status</th>
                                <th style={{ padding: 'var(--space-lg)', textAlign: 'right' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {returns.length > 0 ? returns.map((ret: any) => (
                                <tr key={ret.id} style={{ borderBottom: '1px solid var(--border)', transition: 'var(--transition)' }}>
                                    <td style={{ padding: 'var(--space-lg)' }}>
                                        <div style={{ fontWeight: 700, color: 'var(--primary)' }}>#{ret.order?.order_number}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Req ID: {ret.id}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{new Date(ret.created_at).toLocaleDateString()}</div>
                                    </td>
                                    <td>
                                        <div style={{ fontWeight: 600 }}>{ret.order?.user?.name || 'Customer'}</div>
                                        <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{ret.order?.user?.email}</div>
                                    </td>
                                    <td>
                                        <div style={{ fontSize: '0.9rem' }}>
                                            {ret.items?.length || 0} items
                                            <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                                {ret.items?.[0]?.order_item?.product_name}...
                                            </div>
                                        </div>
                                    </td>
                                    <td style={{ fontWeight: 700 }}>
                                        {formatPrice(ret.refund_amount || 0)}
                                    </td>
                                    <td>
                                        <span className={`badge badge-${getStatusBadge(ret.status)}`} style={{ textTransform: 'capitalize' }}>
                                            {ret.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: 'var(--space-lg)', textAlign: 'right' }}>
                                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 'var(--space-sm)' }}>
                                            <button className="btn-ghost" title="View Order" onClick={() => navigate(`/admin/orders/${ret.order_id}`)}>
                                                <Eye size={18} />
                                            </button>

                                            {ret.status === 'pending' && (
                                                <>
                                                    <Button variant="secondary" size="sm" onClick={() => handleUpdateStatus(ret.id, 'approved')}>Approve</Button>
                                                    <Button variant="danger" size="sm" onClick={() => handleUpdateStatus(ret.id, 'rejected')}>Reject</Button>
                                                </>
                                            )}

                                            {ret.status === 'approved' && (
                                                <Button variant="secondary" size="sm" onClick={() => handleUpdateStatus(ret.id, 'received')}>
                                                    <Truck size={14} style={{ marginRight: 6 }} /> Mark Received
                                                </Button>
                                            )}

                                            {ret.status === 'received' && (
                                                <Button variant="primary" size="sm" onClick={() => handleProcessRefund(ret.id, ret.refund_amount)}>
                                                    <CreditCard size={14} style={{ marginRight: 6 }} /> Process Refund
                                                </Button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            )) : (
                                <tr>
                                    <td colSpan={6} style={{ padding: 'var(--space-2xl)', textAlign: 'center', color: 'var(--text-muted)' }}>
                                        <div className="flex-center" style={{ flexDirection: 'column', gap: 'var(--space-md)' }}>
                                            <AlertCircle size={32} color="var(--text-muted)" />
                                            No return requests found.
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                )}

                {meta && (
                    <div className="flex-between" style={{ padding: 'var(--space-lg)', borderTop: '1px solid var(--border)' }}>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                            Showing {returns.length} requests
                        </p>
                        <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                            <button className="btn-ghost" disabled={page === 1} onClick={() => setPage(p => p - 1)}>
                                <ChevronLeft size={20} />
                            </button>
                            <span className="flex-center" style={{ width: '32px', height: '32px', backgroundColor: 'var(--primary)', color: 'white', borderRadius: 'var(--radius-sm)', fontWeight: 600 }}>
                                {page}
                            </span>
                            <button className="btn-ghost" disabled={page === meta.last_page} onClick={() => setPage(p => p + 1)}>
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ReturnManagement;
