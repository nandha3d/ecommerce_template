import api from './api'
import {
  ApiResponse,
  OMSOrder,
  OMSDashboardStats,
  Courier,
  ServiceType,
  Shipment,
  UnfulfilledItem,
  OrderEvent,
  CreateShipmentPayload,
  UpdateOrderStatusPayload,
  CancelOrderPayload,
  AddNotePayload,
} from '../types'

interface OMSOrdersResponse {
  orders: OMSOrder[]
  pagination: {
    total: number
    per_page: number
    current_page: number
    last_page: number
  }
}

interface OMSOrdersParams {
  page?: number
  per_page?: number
  status?: string
  fulfillment_status?: string
  payment_status?: string
  priority?: string
  needs_fulfillment?: boolean
  search?: string
}

const omsService = {
  // Dashboard
  getDashboard: () =>
    api.get<ApiResponse<OMSDashboardStats>>('/oms/dashboard'),

  // Orders
  getOrders: (params?: OMSOrdersParams) =>
    api.get<ApiResponse<OMSOrdersResponse>>('/oms/orders', { params }),

  updateOrderStatus: (orderId: number, payload: UpdateOrderStatusPayload) =>
    api.patch<ApiResponse<{ order: OMSOrder }>>(`/oms/orders/${orderId}/status`, payload),

  updateOrderPriority: (orderId: number, priority: string) =>
    api.patch<ApiResponse<void>>(`/oms/orders/${orderId}/priority`, { priority }),

  cancelOrder: (orderId: number, payload: CancelOrderPayload) =>
    api.post<ApiResponse<{ order: OMSOrder }>>(`/oms/orders/${orderId}/cancel`, payload),

  addNote: (orderId: number, payload: AddNotePayload) =>
    api.post<ApiResponse<{ event: OrderEvent }>>(`/oms/orders/${orderId}/note`, payload),

  getTimeline: (orderId: number) =>
    api.get<ApiResponse<{ events: OrderEvent[] }>>(`/oms/orders/${orderId}/timeline`),

  getUnfulfilledItems: (orderId: number) =>
    api.get<ApiResponse<{ items: UnfulfilledItem[]; can_ship: boolean }>>(`/oms/orders/${orderId}/unfulfilled-items`),

  // Shipments
  createShipment: (orderId: number, payload: CreateShipmentPayload) =>
    api.post<ApiResponse<{ shipment: Shipment }>>(`/oms/orders/${orderId}/shipments`, payload),

  updateShipmentStatus: (shipmentId: number, status: string, location?: string, awb_number?: string, tracking_url?: string) =>
    api.patch<ApiResponse<{ shipment: Shipment }>>(`/oms/shipments/${shipmentId}/status`, {
      status,
      location,
      awb_number,
      tracking_url,
    }),

  // Couriers
  getCouriers: () =>
    api.get<ApiResponse<{ couriers: Courier[]; service_types: ServiceType[] }>>('/oms/couriers'),
}

export default omsService
