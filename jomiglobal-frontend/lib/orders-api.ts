import { apiFetch } from "./api-client";

export type OrderItemInput = {
  product_id: number;
  quantity: number;
};

export type DeliveryMethod = "standard" | "pickup";

export type OrderInput = {
  full_name: string;
  email: string;
  phone_number: string;
  address_line_1: string;
  address_line_2?: string;
  city: string;
  state: string;
  country: string;
  notes?: string;
  delivery_method: DeliveryMethod;
  payment_method: "paystack" | "whatsapp";
  items: OrderItemInput[];
};

export type CreatedOrder = {
  public_id: string;
  delivery_method: DeliveryMethod;
  payment_method: "paystack" | "whatsapp";
  payment_status: "pending" | "paid" | "failed" | "not_required";
  currency: string;
  subtotal: string;
  delivery_fee: string;
  total: string;
  created_at: string;
  payment_url?: string;
};

export type CustomerOrder = CreatedOrder & {
  status:
    | "pending"
    | "paid"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled";
};

export const ordersApi = {
  create(data: OrderInput) {
    return apiFetch<CreatedOrder>("/api/orders/", {
      method: "POST",
      body: data,
    });
  },

  mine() {
    return apiFetch<CustomerOrder[]>("/api/orders/mine/");
  },
};
