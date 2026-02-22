// OMS (Order Management System) Types

export interface OrderEvent {
  id: number
  order_id: number
  event_type: string
  event_code: string
  title: string
  description?: string
  metadata?: Record<string, unknown>
  previous_status?: string
  new_status?: string
  location?: string
  location_code?: string
  user_id?: number
  user_name?: string
  user_role?: string
  is_customer_visible: boolean
  is_internal: boolean
  source: string
  ip_address?: string
  created_at: string
  updated_at: string
}

export interface ShipmentItem {
  id: number
  shipment_id: number
  order_item_id: number
  quantity: number
  order_item?: {
    product_name: string
    product_id: number
    price: number
    quantity: number
  }
}

export interface Shipment {
  id: number
  order_id: number
  shipment_number: string
  awb_number?: string
  courier_code?: string
  courier_name?: string
  service_type?: string
  status: ShipmentStatus
  weight_kg?: number
  length_cm?: number
  width_cm?: number
  height_cm?: number
  volumetric_weight_kg?: number
  shipping_cost: number
  cod_amount: number
  is_cod: boolean
  pickup_address?: ShipmentAddress
  delivery_address: ShipmentAddress
  manifested_at?: string
  picked_up_at?: string
  shipped_at?: string
  out_for_delivery_at?: string
  delivered_at?: string
  rto_initiated_at?: string
  rto_delivered_at?: string
  delivery_eta?: string
  delivery_attempts: number
  pod_image?: string
  received_by?: string
  label_url?: string
  invoice_url?: string
  manifest_url?: string
  tracking_url?: string
  notes?: string
  customer_notes?: string
  items?: ShipmentItem[]
  created_at: string
  updated_at: string
}

export type ShipmentStatus = 
  | 'pending'
  | 'manifested'
  | 'picked_up'
  | 'in_transit'
  | 'out_for_delivery'
  | 'delivered'
  | 'rto_initiated'
  | 'rto_in_transit'
  | 'rto_delivered'
  | 'cancelled'
  | 'lost'

export interface ShipmentAddress {
  name: string
  email?: string
  phone?: string
  address_line1: string
  address_line2?: string
  city: string
  state: string
  pincode: string
  country: string
}

export type FulfillmentStatus =
  | 'unfulfilled'
  | 'partially_fulfilled'
  | 'fulfilled'
  | 'returned'
  | 'partially_returned'

export type OrderPriority = 'normal' | 'high' | 'urgent'

export type OrderSource = 'website' | 'mobile_app' | 'phone' | 'admin'

export interface OMSOrder {
  id: number
  order_id: string
  user_id?: number
  status: string
  fulfillment_status: FulfillmentStatus
  subtotal: number
  gst_amount: number
  shipping_amount: number
  discount_amount: number
  total: number
  currency: string
  payment_status: string
  payment_method?: string
  shipping_name: string
  shipping_email?: string
  shipping_phone?: string
  shipping_address_line1: string
  shipping_address_line2?: string
  shipping_city: string
  shipping_state: string
  shipping_pincode: string
  shipping_country: string
  notes?: string
  internal_notes?: string
  priority: OrderPriority
  order_source: OrderSource
  tags?: string[]
  expected_delivery_date?: string
  promised_delivery_date?: string
  cancellation_reason?: string
  cancellation_notes?: string
  is_split_order: boolean
  is_pickup: boolean
  pickup_location?: string
  paid_at?: string
  packed_at?: string
  shipped_at?: string
  delivered_at?: string
  cancelled_at?: string
  created_at: string
  updated_at: string
  items?: OMSOrderItem[]
  shipments?: Shipment[]
  events?: OrderEvent[]
  user?: {
    id: number
    name: string
    email: string
  }
}

export interface OMSOrderItem {
  id: number
  order_id: number
  product_id?: number
  product_name: string
  product_image?: string
  variant_name?: string
  quantity: number
  unit_price: number
  total_price: number
  product?: {
    id: number
    name: string
    image: string
    slug: string
  }
}

export interface UnfulfilledItem {
  order_item_id: number
  product_id: number
  product_name: string
  ordered_quantity: number
  shipped_quantity: number
  remaining_quantity: number
}

export interface OMSDashboardStats {
  orders: {
    pending: number
    confirmed: number
    processing: number
    packed: number
    shipped: number
    delivered: number
  }
  fulfillment: {
    unfulfilled: number
    needs_attention: number
  }
  shipments: {
    pending: number
    in_transit: number
    out_for_delivery: number
    rto: number
  }
  today: {
    orders_placed: number
    orders_delivered: number
    revenue: number
  }
}

export interface Courier {
  code: string
  name: string
}

export interface ServiceType {
  code: string
  name: string
}

export interface CreateShipmentPayload {
  courier_code: string
  service_type?: string
  awb_number?: string
  weight_kg?: number
  delivery_eta?: string
  customer_notes?: string
  items: {
    order_item_id: number
    quantity: number
  }[]
}

export interface UpdateOrderStatusPayload {
  status: string
  notes?: string
}

export interface CancelOrderPayload {
  reason: string
  notes?: string
}

export interface AddNotePayload {
  note: string
  is_internal?: boolean
}

// Tracking info for customers
export interface OrderTrackingInfo {
  order_id: string
  status: {
    code: string
    label: string
  }
  fulfillment: {
    code: string
    label: string
  }
  shipment?: {
    shipment_number: string
    awb_number?: string
    courier: {
      code: string
      name: string
    }
    status: {
      code: string
      name: string
    }
    delivery_eta?: string
    tracking_url?: string
    timestamps: {
      created?: string
      manifested?: string
      picked_up?: string
      shipped?: string
      out_for_delivery?: string
      delivered?: string
    }
    delivery_attempts: number
    received_by?: string
  }
  expected_delivery?: string
  promised_delivery?: string
  timeline: {
    code: string
    title: string
    description?: string
    location?: string
    timestamp: string
    formatted_time: string
  }[]
  timestamps: {
    placed?: string
    confirmed?: string
    packed?: string
    shipped?: string
    delivered?: string
  }
}
