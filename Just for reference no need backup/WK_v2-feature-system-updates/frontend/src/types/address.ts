// Address types
export interface Address {
  id: number
  user_id: number
  name: string
  phone: string
  address_line1: string
  address_line2: string | null
  city: string
  state: string
  pincode: string
  country: string
  is_default: boolean
  created_at: string
  updated_at: string
}

export interface AddressFormData {
  name: string
  phone: string
  address_line1: string
  address_line2?: string
  city: string
  state: string
  pincode: string
  country?: string
  is_default?: boolean
}

export interface AddressResponse {
  success: boolean
  message?: string
  data: {
    address: Address
  }
}

export interface AddressesResponse {
  success: boolean
  data: {
    addresses: Address[]
  }
}
