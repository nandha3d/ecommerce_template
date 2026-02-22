import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { api } from '../../services';
import { RootState } from '../../store';
import { Helmet } from 'react-helmet-async';
import {
  Loader2,
  Package,
  ChevronRight,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  AlertCircle,
  Search,
  Filter,
} from 'lucide-react';

interface ReturnRequest {
  id: number;
  return_number: string;
  status: string;
  reason: string;
  total_amount: number;
  created_at: string;
  order: {
    id: number;
    order_number: string;
  };
  items: Array<{
    id: number;
    quantity: number;
    product: {
      name: string;
      image: string;
    };
  }>;
}

interface Pagination {
  current_page: number;
  last_page: number;
  per_page: number;
  total: number;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any }> = {
  pending: { label: 'Pending Review', color: 'yellow', icon: Clock },
  approved: { label: 'Approved', color: 'blue', icon: CheckCircle },
  rejected: { label: 'Rejected', color: 'red', icon: XCircle },
  pickup_scheduled: { label: 'Pickup Scheduled', color: 'indigo', icon: Truck },
  picked_up: { label: 'Picked Up', color: 'purple', icon: Truck },
  received: { label: 'Received', color: 'cyan', icon: Package },
  inspecting: { label: 'Under Inspection', color: 'orange', icon: AlertCircle },
  inspection_passed: { label: 'Inspection Passed', color: 'green', icon: CheckCircle },
  inspection_failed: { label: 'Inspection Failed', color: 'red', icon: XCircle },
  refund_initiated: { label: 'Refund Initiated', color: 'blue', icon: Clock },
  refund_completed: { label: 'Refunded', color: 'green', icon: CheckCircle },
  closed: { label: 'Closed', color: 'gray', icon: CheckCircle },
};

export default function MyReturns() {
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  const [loading, setLoading] = useState(true);
  const [returns, setReturns] = useState<ReturnRequest[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: '/returns' } });
      return;
    }

    fetchReturns();
  }, [isAuthenticated, statusFilter]);

  const fetchReturns = async (page = 1) => {
    try {
      setLoading(true);
      
      const params = new URLSearchParams();
      params.append('page', page.toString());
      if (statusFilter) params.append('status', statusFilter);
      if (searchQuery) params.append('search', searchQuery);

      const res = await api.get(`/returns?${params.toString()}`);
      
      setReturns(res.data.data);
      setPagination(res.data.meta);
    } catch (err) {
      console.error('Failed to fetch returns:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    fetchReturns(1);
  };

  const getStatusConfig = (status: string) => {
    return STATUS_CONFIG[status] || { label: status, color: 'gray', icon: AlertCircle };
  };

  if (loading && returns.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>My Returns | WaferKings</title>
      </Helmet>

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
            <h1 className="text-2xl font-bold text-gray-800">My Returns</h1>
            
            {/* Search & Filter */}
            <div className="flex gap-2">
              <form onSubmit={handleSearch} className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search returns..."
                  className="pl-9 pr-4 py-2 border border-gray-300 rounded-lg text-sm w-48"
                />
              </form>

              <div className="relative">
                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="pl-9 pr-8 py-2 border border-gray-300 rounded-lg text-sm appearance-none"
                >
                  <option value="">All Status</option>
                  {Object.entries(STATUS_CONFIG).map(([value, config]) => (
                    <option key={value} value={value}>
                      {config.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          {/* Returns List */}
          {returns.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm p-8 text-center">
              <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-800 mb-2">
                No Returns Found
              </h2>
              <p className="text-gray-600 mb-6">
                {statusFilter
                  ? 'No returns match your filter criteria.'
                  : "You haven't requested any returns yet."}
              </p>
              <Link
                to="/orders"
                className="inline-flex items-center px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                View Orders
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {returns.map((returnReq) => {
                const statusConfig = getStatusConfig(returnReq.status);
                const StatusIcon = statusConfig.icon;

                return (
                  <Link
                    key={returnReq.id}
                    to={`/returns/${returnReq.id}`}
                    className="block bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow"
                  >
                    <div className="p-4 sm:p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="font-semibold text-gray-800">
                            Return #{returnReq.return_number}
                          </h3>
                          <p className="text-sm text-gray-500">
                            Order #{returnReq.order.order_number}
                          </p>
                        </div>

                        <span
                          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-${statusConfig.color}-100 text-${statusConfig.color}-700`}
                        >
                          <StatusIcon className="h-3.5 w-3.5" />
                          {statusConfig.label}
                        </span>
                      </div>

                      {/* Items Preview */}
                      <div className="flex items-center gap-4 mb-4">
                        <div className="flex -space-x-2">
                          {returnReq.items.slice(0, 3).map((item) => (
                            <img
                              key={item.id}
                              src={item.product.image || '/images/placeholder.png'}
                              alt={item.product.name}
                              className="w-12 h-12 rounded-lg border-2 border-white object-cover"
                            />
                          ))}
                          {returnReq.items.length > 3 && (
                            <div className="w-12 h-12 rounded-lg border-2 border-white bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-600">
                              +{returnReq.items.length - 3}
                            </div>
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-gray-700 truncate">
                            {returnReq.items.map((i) => i.product.name).join(', ')}
                          </p>
                          <p className="text-sm text-gray-500">
                            {returnReq.items.length} item{returnReq.items.length > 1 ? 's' : ''}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                        <div>
                          <p className="text-xs text-gray-500 uppercase">Refund Amount</p>
                          <p className="text-lg font-semibold text-gray-800">
                            ₹{returnReq.total_amount.toFixed(2)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 text-gray-500 text-sm">
                          <span>
                            {new Date(returnReq.created_at).toLocaleDateString('en-IN', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                          <ChevronRight className="h-5 w-5" />
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}

              {/* Pagination */}
              {pagination && pagination.last_page > 1 && (
                <div className="flex justify-center gap-2 pt-4">
                  {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map(
                    (page) => (
                      <button
                        key={page}
                        onClick={() => fetchReturns(page)}
                        className={`px-3 py-1 rounded ${
                          page === pagination.current_page
                            ? 'bg-blue-600 text-white'
                            : 'bg-white text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        {page}
                      </button>
                    )
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
