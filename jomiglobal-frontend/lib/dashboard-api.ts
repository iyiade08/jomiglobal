import { apiFetch } from "./api-client";

export type DashboardOrderItem = {
  id: number;
  product_name: string;
  product_sku: string;
  unit_price: string;
  quantity: number;
  line_total: string;
};

export type DashboardOrder = {
  public_id: string;
  full_name: string;
  email: string;
  phone_number: string;
  address_line_1: string;
  address_line_2: string;
  city: string;
  state: string;
  country: string;
  notes: string;
  status:
    | "pending"
    | "paid"
    | "processing"
    | "shipped"
    | "delivered"
    | "cancelled";
  payment_method: "paystack" | "whatsapp";
  payment_status: "pending" | "paid" | "failed" | "not_required";
  subtotal: string;
  delivery_fee: string;
  total: string;
  currency: string;
  items: DashboardOrderItem[];
  created_at: string;
  updated_at: string;
};

export type OrderStatusInput = {
  status: DashboardOrder["status"];
  payment_status: DashboardOrder["payment_status"];
};

export type LowStockProduct = {
  id: number;
  name: string;
  slug: string;
  sku: string;
  stock_quantity: number;
};

export type DashboardCategory = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string;
  is_active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type CategoryInput = Omit<
  DashboardCategory,
  "id" | "created_at" | "updated_at"
>;

export type DashboardProductImage = {
  id: number;
  image_url: string;
  alt_text: string;
  sort_order: number;
  is_primary: boolean;
  created_at: string;
};

export type DashboardProduct = {
  id: number;
  name: string;
  slug: string;
  sku: string;
  category: number | null;
  category_name: string;
  product_type: "fragrance" | "accessory" | "eyewear" | "gold" | "other";
  brand: string;
  gender: "him" | "her" | "unisex";
  material:
    | "gold"
    | "silver"
    | "stainless"
    | "plated"
    | "leather"
    | "other"
    | "";
  short_description: string;
  description: string;
  price: string;
  compare_at_price: string | null;
  stock_quantity: number;
  is_active: boolean;
  is_featured: boolean;
  images: DashboardProductImage[];
  created_at: string;
  updated_at: string;
};

export type DashboardOverview = {
  stats: {
    total_orders: number;
    orders_today: number;
    pending_orders: number;
    total_products: number;
    low_stock_count: number;
  };
  recent_orders: DashboardOrder[];
  low_stock_products: LowStockProduct[];
};

export type ProductInput = Omit<
  DashboardProduct,
  "id" | "category_name" | "images" | "created_at" | "updated_at"
>;

export type ProductImageInput = {
  image_url: string;
  alt_text: string;
  sort_order: number;
  is_primary: boolean;
};

export const dashboardApi = {
  overview: () => apiFetch<DashboardOverview>("/api/dashboard/overview/"),

  orders: (status?: DashboardOrder["status"]) => {
    const query = status ? `?status=${status}` : "";

    return apiFetch<DashboardOrder[]>(`/api/dashboard/orders/${query}`);
  },

  updateOrderStatus: (publicId: string, input: OrderStatusInput) =>
    apiFetch<DashboardOrder>(`/api/dashboard/orders/${publicId}/`, {
      method: "PATCH",
      body: input,
    }),

  categories: () => apiFetch<DashboardCategory[]>("/api/dashboard/categories/"),

  createCategory: (input: CategoryInput) =>
    apiFetch<DashboardCategory>("/api/dashboard/categories/", {
      method: "POST",
      body: input,
    }),

  updateCategory: (id: number, input: CategoryInput) =>
    apiFetch<DashboardCategory>(`/api/dashboard/categories/${id}/`, {
      method: "PATCH",
      body: input,
    }),

  deleteCategory: (id: number) =>
    apiFetch<void>(`/api/dashboard/categories/${id}/`, {
      method: "DELETE",
    }),

  products: () => apiFetch<DashboardProduct[]>("/api/dashboard/products/"),

  createProduct: (input: ProductInput) =>
    apiFetch<DashboardProduct>("/api/dashboard/products/", {
      method: "POST",
      body: input,
    }),

  updateProduct: (id: number, input: ProductInput) =>
    apiFetch<DashboardProduct>(`/api/dashboard/products/${id}/`, {
      method: "PATCH",
      body: input,
    }),

  deleteProduct: (id: number) =>
    apiFetch<void>(`/api/dashboard/products/${id}/`, {
      method: "DELETE",
    }),

  productImages: (productId: number) =>
    apiFetch<DashboardProductImage[]>(
      `/api/dashboard/products/${productId}/images/`,
    ),

  addProductImage: (productId: number, input: ProductImageInput) =>
    apiFetch<DashboardProductImage>(
      `/api/dashboard/products/${productId}/images/`,
      {
        method: "POST",
        body: input,
      },
    ),

  updateProductImage: (
    productId: number,
    imageId: number,
    input: Partial<ProductImageInput>,
  ) =>
    apiFetch<DashboardProductImage>(
      `/api/dashboard/products/${productId}/images/${imageId}/`,
      {
        method: "PATCH",
        body: input,
      },
    ),

  deleteProductImage: (productId: number, imageId: number) =>
    apiFetch<void>(`/api/dashboard/products/${productId}/images/${imageId}/`, {
      method: "DELETE",
    }),
};
