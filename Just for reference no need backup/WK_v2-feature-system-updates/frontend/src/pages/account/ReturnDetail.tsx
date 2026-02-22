import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { api } from '../../services';
import { RootState } from '../../store';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import {
  Loader2,
  Package,
  ChevronLeft,
  Clock,
  CheckCircle,
  XCircle,
  Truck,
  AlertCircle,
  MapPin,
  Phone,
  Calendar,
  CreditCard,
  MessageSquare,
} from 'lucide-react';

interface ReturnItem {
  id: number;
  quantity: number;
  refund_amount: number;
  condition: string | null;
  images: string[];
  product: {
    id: number;
    name: string;
    image: string;
  };
}

interface ReturnEvent {
  id: number;
  status: string;
  notes: string | null;
  created_at: string;
}

interface ReturnRequest {
  id: number;
  return_number: string;
  status: string;
  reason: string;
  description: string | null;
  total_amount: number;
  refund_method: string | null;
  refund_status: string | null;
  refund_reference: string | null;
  refunded_at: string | null;
  admin_notes: string | null;
  created_at: string;
  order: {
    id: number;
    order_number: string;
  };
  items: ReturnItem[];
  events: ReturnEvent[];
  pickup_address?: {
    full_name: string;
    address_line1: string;
    address_line2?: string;
    city: string;
    state: string;
    postal_code: string;
    phone: string;
  };
  pickup_date?: string;
  tracking_number?: string;
}

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any; description: string }> = {
  pending: {
    label: 'Pending Review',
    color: 'yellow',
    icon: Clock,
    description: 'Your return request is being reviewed by our team.',
  },
  approved: {
    label: 'Approved',
    color: 'blue',
    icon: CheckCircle,
    description: 'Your return has been approved. Pickup will be scheduled soon.',
  },
  rejected: {
    label: 'Rejected',
    color: 'red',
    icon: XCircle,
    description: 'Your return request was not approved.',
  },
  pickup_scheduled: {
    label: 'Pickup Scheduled',
    color: 'indigo',
    icon: Truck,
    description: 'Our courier partner will pick up your items soon.',
  },
  picked_up: {
    label: 'Picked Up',
    color: 'purple',
    icon: Truck,
    description: 'Your items have been picked up and are on the way to us.',
  },
  received: {
    label: 'Received',
    color: 'cyan',
    icon: Package,
    description: 'We have received your returned items.',
  },
  inspecting: {
    label: 'Under Inspection',
    color: 'orange',
    icon: AlertCircle,
    description: 'Your items are being inspected by our quality team.',
  },
  inspection_passed: {
    label: 'Inspection Passed',
    color: 'green',
    icon: CheckCircle,
    description: 'Inspection complete. Your refund will be processed soon.',
  },
  inspection_failed: {
    label: 'Inspection Failed',
    color: 'red',
    icon: XCircle,
    description: 'The inspection found issues with the returned items.',
  },
  refund_initiated: {
    label: 'Refund Initiated',
    color: 'blue',
    icon: CreditCard,
    description: 'Your refund is being processed.',
  },
  refund_completed: {
    label: 'Refunded',
    color: 'green',
    icon: CheckCircle,
    description: 'Your refund has been completed successfully.',
  },
  closed: {
    label: 'Closed',
    color: 'gray',
    icon: CheckCircle,
    description: 'This return request has been closed.',
  },
};

const REASON_LABELS: Record<string, string> = {
  defective: 'Product is defective',
  wrong_item: 'Wrong item received',
  not_as_described: 'Product not as described',
  damaged_in_transit: 'Product damaged in transit',
  quality_issue: 'Quality not as expected',
  size_issue: 'Size/fit issue',
  changed_mind: 'Changed my mind',
  other: 'Other reason',
};

export default function ReturnDetail() {
  const { returnId } = useParams<{ returnId: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  const [loading, setLoading] = useState(true);
  const [returnData, setReturnData] = useState<ReturnRequest | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/returns/${returnId}` } });
      return;
    }

    fetchReturnDetails();
  }, [returnId, isAuthenticated]);

  const fetchReturnDetails = async () => {
    try {
      setLoading(true);
      const res = await api.get(`/returns/${returnId}`);
      setReturnData(res.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load return details');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel this return request?')) {
      return;
    }

    try {
      setCancelling(true);
      await api.post(`/returns/${returnId}/cancel`);
      toast.success('Return request cancelled successfully');
      fetchReturnDetails();
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to cancel return');
    } finally {
      setCancelling(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !returnData) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <XCircle className="h-12 w-12 text-red-500 mb-4" />
        <h1 className="text-xl font-semibold text-gray-800 mb-2">
          {error || 'Return not found'}
        </h1>
        <Link to="/returns" className="text-blue-600 hover:underline">
          View all returns
        </Link>
      </div>
    );
  }

  const statusConfig = STATUS_CONFIG[returnData.status] || {
    label: returnData.status,
    color: 'gray',
    icon: AlertCircle,
    description: '',
  };
  const StatusIcon = statusConfig.icon;

  const canCancel = ['pending', 'approved'].includes(returnData.status);

  return (
    <>
      <Helmet>
        <title>Return #{returnData.return_number} | WaferKings</title>
      </Helmet>

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-4xl">
          {/* Header */}
          <div className="mb-6">
            <Link
              to="/returns"
              className="inline-flex items-center text-gray-600 hover:text-gray-800 mb-4"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back to Returns
            </Link>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h1 className="text-2xl font-bold text-gray-800">
                  Return #{returnData.return_number}
                </h1>
                <p className="text-gray-600">
                  Order{' '}
                  <Link
                    to={`/orders/${returnData.order.id}`}
                    className="text-blue-600 hover:underline"
                  >
                    #{returnData.order.order_number}
                  </Link>
                </p>
              </div>

              {canCancel && (
                <button
                  onClick={handleCancel}
                  disabled={cancelling}
                  className="px-4 py-2 border border-red-300 text-red-600 rounded-lg hover:bg-red-50 disabled:opacity-50"
                >
                  {cancelling ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    'Cancel Request'
                  )}
                </button>
              )}
            </div>
          </div>

          {/* Status Banner */}
          <div
            className={`bg-${statusConfig.color}-50 border border-${statusConfig.color}-200 rounded-lg p-4 mb-6`}
          >
            <div className="flex items-center gap-3">
              <StatusIcon className={`h-6 w-6 text-${statusConfig.color}-600`} />
              <div>
                <h3 className={`font-semibold text-${statusConfig.color}-800`}>
                  {statusConfig.label}
                </h3>
                <p className={`text-sm text-${statusConfig.color}-700`}>
                  {statusConfig.description}
                </p>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="md:col-span-2 space-y-6">
              {/* Items */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                  Return Items
                </h2>

                <div className="space-y-4">
                  {returnData.items.map((item) => (
                    <div key={item.id} className="flex gap-4 pb-4 border-b last:border-0">
                      <img
                        src={item.product.image || '/images/placeholder.png'}
                        alt={item.product.name}
                        className="w-20 h-20 object-cover rounded-lg"
                      />
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-800">{item.product.name}</h3>
                        <p className="text-sm text-gray-500">Qty: {item.quantity}</p>
                        <p className="text-sm font-medium text-gray-700">
                          Refund: ₹{item.refund_amount.toFixed(2)}
                        </p>
                        {item.condition && (
                          <p className="text-sm text-gray-500 mt-1">
                            Condition: {item.condition}
                          </p>
                        )}
                      </div>

                      {/* Item Images */}
                      {item.images && item.images.length > 0 && (
                        <div className="flex gap-1">
                          {item.images.slice(0, 3).map((img, idx) => (
                            <img
                              key={idx}
                              src={img}
                              alt={`Return image ${idx + 1}`}
                              className="w-12 h-12 object-cover rounded"
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-4 border-t flex justify-between">
                  <span className="font-medium text-gray-700">Total Refund</span>
                  <span className="text-xl font-bold text-gray-800">
                    ₹{returnData.total_amount.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Reason */}
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                  Return Reason
                </h2>
                <p className="text-gray-700">
                  <span className="font-medium">
                    {REASON_LABELS[returnData.reason] || returnData.reason}
                  </span>
                </p>
                {returnData.description && (
                  <p className="text-gray-600 mt-2">{returnData.description}</p>
                )}
              </div>

              {/* Pickup Info */}
              {returnData.pickup_address && (
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">
                    Pickup Information
                  </h2>

                  <div className="space-y-3">
                    {returnData.pickup_date && (
                      <div className="flex items-start gap-3">
                        <Calendar className="h-5 w-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-gray-500">Pickup Date</p>
                          <p className="text-gray-800">
                            {new Date(returnData.pickup_date).toLocaleDateString('en-IN', {
                              weekday: 'long',
                              day: 'numeric',
                              month: 'long',
                              year: 'numeric',
                            })}
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="flex items-start gap-3">
                      <MapPin className="h-5 w-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">Pickup Address</p>
                        <p className="text-gray-800">
                          {returnData.pickup_address.full_name}
                          <br />
                          {returnData.pickup_address.address_line1}
                          {returnData.pickup_address.address_line2 && (
                            <>
                              <br />
                              {returnData.pickup_address.address_line2}
                            </>
                          )}
                          <br />
                          {returnData.pickup_address.city}, {returnData.pickup_address.state}{' '}
                          {returnData.pickup_address.postal_code}
                        </p>
                      </div>
                    </div>

                    {returnData.pickup_address.phone && (
                      <div className="flex items-start gap-3">
                        <Phone className="h-5 w-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-gray-500">Contact</p>
                          <p className="text-gray-800">{returnData.pickup_address.phone}</p>
                        </div>
                      </div>
                    )}

                    {returnData.tracking_number && (
                      <div className="flex items-start gap-3">
                        <Truck className="h-5 w-5 text-gray-400 mt-0.5" />
                        <div>
                          <p className="text-sm text-gray-500">Tracking Number</p>
                          <p className="text-gray-800">{returnData.tracking_number}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Refund Info */}
              {returnData.refund_status && (
                <div className="bg-white rounded-lg shadow-sm p-6">
                  <h2 className="text-lg font-semibold text-gray-800 mb-4">
                    Refund Information
                  </h2>

                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Refund Method</span>
                      <span className="font-medium text-gray-800 capitalize">
                        {returnData.refund_method?.replace('_', ' ') || 'Original Payment'}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Status</span>
                      <span
                        className={`font-medium ${
                          returnData.refund_status === 'completed'
                            ? 'text-green-600'
                            : 'text-yellow-600'
                        }`}
                      >
                        {returnData.refund_status === 'completed' ? 'Completed' : 'Processing'}
                      </span>
                    </div>

                    {returnData.refund_reference && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Reference</span>
                        <span className="font-mono text-sm text-gray-800">
                          {returnData.refund_reference}
                        </span>
                      </div>
                    )}

                    {returnData.refunded_at && (
                      <div className="flex items-center justify-between">
                        <span className="text-gray-600">Refunded On</span>
                        <span className="text-gray-800">
                          {new Date(returnData.refunded_at).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Admin Notes */}
              {returnData.admin_notes && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-start gap-3">
                    <MessageSquare className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <h3 className="font-medium text-blue-800">Note from Support</h3>
                      <p className="text-blue-700 mt-1">{returnData.admin_notes}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar - Timeline */}
            <div className="md:col-span-1">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-lg font-semibold text-gray-800 mb-4">
                  Activity Timeline
                </h2>

                <div className="space-y-4">
                  {returnData.events.map((event, index) => {
                    const eventConfig = STATUS_CONFIG[event.status];
                    const EventIcon = eventConfig?.icon || AlertCircle;

                    return (
                      <div key={event.id} className="flex gap-3">
                        <div className="relative">
                          <div
                            className={`w-8 h-8 rounded-full flex items-center justify-center bg-${
                              eventConfig?.color || 'gray'
                            }-100`}
                          >
                            <EventIcon
                              className={`h-4 w-4 text-${eventConfig?.color || 'gray'}-600`}
                            />
                          </div>
                          {index < returnData.events.length - 1 && (
                            <div className="absolute top-8 left-1/2 -translate-x-1/2 w-0.5 h-full bg-gray-200" />
                          )}
                        </div>
                        <div className="flex-1 pb-4">
                          <p className="font-medium text-gray-800">
                            {eventConfig?.label || event.status}
                          </p>
                          {event.notes && (
                            <p className="text-sm text-gray-600">{event.notes}</p>
                          )}
                          <p className="text-xs text-gray-400 mt-1">
                            {new Date(event.created_at).toLocaleString('en-IN')}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Help Card */}
              <div className="bg-white rounded-lg shadow-sm p-6 mt-6">
                <h3 className="font-medium text-gray-800 mb-2">Need Help?</h3>
                <p className="text-sm text-gray-600 mb-4">
                  If you have questions about your return, our support team is here to help.
                </p>
                <Link
                  to="/contact"
                  className="inline-flex items-center text-blue-600 text-sm hover:underline"
                >
                  Contact Support
                  <ChevronLeft className="h-4 w-4 ml-1 rotate-180" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
