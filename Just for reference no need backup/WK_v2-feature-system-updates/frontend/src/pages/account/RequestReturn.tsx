import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { api } from '../../services';
import { RootState } from '../../store';
import { Helmet } from 'react-helmet-async';
import toast from 'react-hot-toast';
import {
  Loader2,
  ChevronLeft,
  Camera,
  Clock,
  XCircle,
  Truck,
  RefreshCw,
} from 'lucide-react';

interface OrderItem {
  id: number;
  product_id: number;
  product: {
    id: number;
    name: string;
    image: string;
    is_returnable: boolean;
  };
  quantity: number;
  price: number;
}

interface Order {
  id: number;
  order_number: string;
  status: string;
  delivered_at: string | null;
  items: OrderItem[];
}

interface ReturnEligibility {
  eligible: boolean;
  reason?: string;
  items?: Array<{
    order_item_id: number;
    returnable: boolean;
    reason?: string;
  }>;
}

const RETURN_REASONS = [
  { value: 'defective', label: 'Product is defective' },
  { value: 'wrong_item', label: 'Wrong item received' },
  { value: 'not_as_described', label: 'Product not as described' },
  { value: 'damaged_in_transit', label: 'Product damaged in transit' },
  { value: 'quality_issue', label: 'Quality not as expected' },
  { value: 'size_issue', label: 'Size/fit issue' },
  { value: 'changed_mind', label: 'Changed my mind' },
  { value: 'other', label: 'Other reason' },
];

export default function RequestReturn() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useSelector((state: RootState) => state.auth);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [order, setOrder] = useState<Order | null>(null);
  const [eligibility, setEligibility] = useState<ReturnEligibility | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Form state
  const [selectedItems, setSelectedItems] = useState<{
    [key: number]: { quantity: number; images: File[] };
  }>({});
  const [reason, setReason] = useState('');
  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login', { state: { from: `/orders/${orderId}/return` } });
      return;
    }

    fetchOrderAndEligibility();
  }, [orderId, isAuthenticated]);

  const fetchOrderAndEligibility = async () => {
    try {
      setLoading(true);
      
      const [orderRes, eligibilityRes] = await Promise.all([
        api.get(`/orders/${orderId}`),
        api.get(`/returns/check-eligibility/${orderId}`),
      ]);

      setOrder(orderRes.data.data);
      setEligibility(eligibilityRes.data.data);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Failed to load order details');
    } finally {
      setLoading(false);
    }
  };

  const handleItemSelect = (itemId: number, checked: boolean) => {
    if (checked) {
      setSelectedItems((prev) => ({
        ...prev,
        [itemId]: { quantity: 1, images: [] },
      }));
    } else {
      setSelectedItems((prev) => {
        const updated = { ...prev };
        delete updated[itemId];
        return updated;
      });
    }
  };

  const handleQuantityChange = (itemId: number, quantity: number) => {
    setSelectedItems((prev) => ({
      ...prev,
      [itemId]: { ...prev[itemId], quantity },
    }));
  };

  const handleImageUpload = (itemId: number, files: FileList | null) => {
    if (!files) return;
    
    const newImages = Array.from(files).slice(0, 5 - (selectedItems[itemId]?.images.length || 0));
    
    setSelectedItems((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        images: [...(prev[itemId]?.images || []), ...newImages],
      },
    }));
  };

  const removeImage = (itemId: number, index: number) => {
    setSelectedItems((prev) => ({
      ...prev,
      [itemId]: {
        ...prev[itemId],
        images: prev[itemId].images.filter((_, i) => i !== index),
      },
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (Object.keys(selectedItems).length === 0) {
      toast.error('Please select at least one item to return');
      return;
    }

    if (!reason) {
      toast.error('Please select a reason for return');
      return;
    }

    try {
      setSubmitting(true);

      const formData = new FormData();
      formData.append('order_id', orderId!);
      formData.append('reason', reason);
      formData.append('description', description);

      // Add items
      Object.entries(selectedItems).forEach(([itemId, data], index) => {
        formData.append(`items[${index}][order_item_id]`, itemId);
        formData.append(`items[${index}][quantity]`, data.quantity.toString());
        
        // Add images
        data.images.forEach((image, imgIndex) => {
          formData.append(`items[${index}][images][${imgIndex}]`, image);
        });
      });

      const res = await api.post('/returns', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (res.data.success) {
        toast.success('Return request submitted successfully!');
        navigate(`/returns/${res.data.data.id}`);
      }
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to submit return request');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <XCircle className="h-12 w-12 text-red-500 mb-4" />
        <h1 className="text-xl font-semibold text-gray-800 mb-2">
          {error || 'Order not found'}
        </h1>
        <Link to="/orders" className="text-blue-600 hover:underline">
          View all orders
        </Link>
      </div>
    );
  }

  if (!eligibility?.eligible) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-2xl">
          <div className="bg-white rounded-lg shadow-sm p-8 text-center">
            <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              Return Not Available
            </h1>
            <p className="text-gray-600 mb-6">
              {eligibility?.reason || 'This order is not eligible for return.'}
            </p>
            <Link
              to={`/orders/${orderId}`}
              className="inline-flex items-center text-blue-600 hover:underline"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back to Order
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <Helmet>
        <title>Request Return | WaferKings</title>
      </Helmet>

      <div className="min-h-screen bg-gray-50 py-8">
        <div className="container mx-auto px-4 max-w-3xl">
          {/* Header */}
          <div className="mb-6">
            <Link
              to={`/orders/${orderId}`}
              className="inline-flex items-center text-gray-600 hover:text-gray-800 mb-4"
            >
              <ChevronLeft className="h-4 w-4 mr-1" />
              Back to Order
            </Link>
            <h1 className="text-2xl font-bold text-gray-800">Request Return</h1>
            <p className="text-gray-600">
              Order #{order.order_number}
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Select Items */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Select Items to Return
              </h2>

              <div className="space-y-4">
                {order.items.map((item) => {
                  const isSelected = !!selectedItems[item.id];
                  const itemEligibility = eligibility.items?.find(
                    (i) => i.order_item_id === item.id
                  );
                  const isReturnable = item.product.is_returnable && itemEligibility?.returnable !== false;

                  return (
                    <div
                      key={item.id}
                      className={`border rounded-lg p-4 ${
                        isSelected ? 'border-blue-500 bg-blue-50' : 'border-gray-200'
                      } ${!isReturnable ? 'opacity-50' : ''}`}
                    >
                      <div className="flex items-start gap-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={(e) => handleItemSelect(item.id, e.target.checked)}
                          disabled={!isReturnable}
                          className="mt-1 h-5 w-5 text-blue-600 rounded"
                        />

                        <img
                          src={item.product.image || '/images/placeholder.png'}
                          alt={item.product.name}
                          className="w-16 h-16 object-cover rounded"
                        />

                        <div className="flex-1">
                          <h3 className="font-medium text-gray-800">
                            {item.product.name}
                          </h3>
                          <p className="text-sm text-gray-500">
                            ₹{item.price.toFixed(2)} × {item.quantity}
                          </p>
                          {!isReturnable && (
                            <p className="text-sm text-red-500 mt-1">
                              {itemEligibility?.reason || 'Not eligible for return'}
                            </p>
                          )}
                        </div>
                      </div>

                      {isSelected && (
                        <div className="mt-4 pl-9 space-y-4">
                          {/* Quantity */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Quantity to Return
                            </label>
                            <select
                              value={selectedItems[item.id]?.quantity || 1}
                              onChange={(e) =>
                                handleQuantityChange(item.id, parseInt(e.target.value))
                              }
                              className="border border-gray-300 rounded-md px-3 py-2 text-sm"
                            >
                              {Array.from({ length: item.quantity }, (_, i) => i + 1).map(
                                (q) => (
                                  <option key={q} value={q}>
                                    {q}
                                  </option>
                                )
                              )}
                            </select>
                          </div>

                          {/* Image Upload */}
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Upload Images (optional, max 5)
                            </label>
                            <div className="flex flex-wrap gap-2">
                              {selectedItems[item.id]?.images.map((img, idx) => (
                                <div key={idx} className="relative">
                                  <img
                                    src={URL.createObjectURL(img)}
                                    alt={`Upload ${idx + 1}`}
                                    className="w-16 h-16 object-cover rounded"
                                  />
                                  <button
                                    type="button"
                                    onClick={() => removeImage(item.id, idx)}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-0.5"
                                  >
                                    <XCircle className="h-4 w-4" />
                                  </button>
                                </div>
                              ))}

                              {(selectedItems[item.id]?.images.length || 0) < 5 && (
                                <label className="w-16 h-16 border-2 border-dashed border-gray-300 rounded flex items-center justify-center cursor-pointer hover:border-blue-500">
                                  <Camera className="h-6 w-6 text-gray-400" />
                                  <input
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={(e) => handleImageUpload(item.id, e.target.files)}
                                    className="hidden"
                                  />
                                </label>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Reason */}
            <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">
                Reason for Return
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Select Reason *
                  </label>
                  <select
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                    required
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                  >
                    <option value="">Choose a reason...</option>
                    {RETURN_REASONS.map((r) => (
                      <option key={r.value} value={r.value}>
                        {r.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Additional Details
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    placeholder="Please provide more details about your return request..."
                    className="w-full border border-gray-300 rounded-lg px-4 py-2"
                  />
                </div>
              </div>
            </div>

            {/* Info */}
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <h3 className="font-medium text-yellow-800 mb-2">Return Process</h3>
              <ul className="text-sm text-yellow-700 space-y-1">
                <li className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  We'll review your request within 24-48 hours
                </li>
                <li className="flex items-center gap-2">
                  <Truck className="h-4 w-4" />
                  If approved, we'll arrange pickup from your location
                </li>
                <li className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Refund processed within 5-7 business days after inspection
                </li>
              </ul>
            </div>

            {/* Submit */}
            <div className="flex justify-end gap-4">
              <Link
                to={`/orders/${orderId}`}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </Link>
              <button
                type="submit"
                disabled={submitting || Object.keys(selectedItems).length === 0}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
              >
                {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                Submit Return Request
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
