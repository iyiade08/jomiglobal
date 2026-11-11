import { apiFetch } from "./api-client";

export type TrackedOrder = {
  public_id: string;
  status:
    | "pending"
    | "paid"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled";
  payment_method: "paystack" | "whatsapp";
  payment_status: "pending" | "paid" | "failed" | "not_required";
  total: string;
  currency: string;
  created_at: string;
  delivery_summary: string;
};

export const trackingApi = {
  find(reference: string, phoneNumber: string) {
    const query = new URLSearchParams({
      reference,
      phone_number: phoneNumber,
    });

    return apiFetch<TrackedOrder>(`/api/orders/track/?${query.toString()}`);
  },
};
