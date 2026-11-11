import { apiFetch } from "./api-client";

export type Category = {
  id: number;
  name: string;
  slug: string;
  description: string;
  image_url: string;
};

export type ProductImage = {
  id: number;
  image_url: string;
  alt_text: string;
  sort_order: number;
  is_primary: boolean;
};

export type Product = {
  id: number;
  name: string;
  slug: string;
  sku: string;
  product_type: string;
  brand: string;
  gender: "him" | "her" | "unisex";
  material: string;
  short_description: string;
  description?: string;
  price: string;
  compare_at_price: string | null;
  stock_quantity: number;
  is_featured: boolean;
  category: Category | null;
  primary_image: ProductImage | null;
  images?: ProductImage[];
};

export type ProductPage = {
  count: number;
  next: string | null;
  previous: string | null;
  results: Product[];
};

type ProductFilters = {
  category?: string;
  type?: string;
  featured?: boolean;
  brands?: string[];
  genders?: string[];
  materials?: string[];
  minPrice?: string;
  maxPrice?: string;
};

type ProductPageFilters = ProductFilters & {
  page?: number;
};

function productsPath(filters?: ProductPageFilters) {
  const query = new URLSearchParams();

  if (filters?.category) query.set("category", filters.category);
  if (filters?.type) query.set("type", filters.type);
  if (filters?.featured) query.set("featured", "true");
  if (filters?.minPrice) query.set("min_price", filters.minPrice);
  if (filters?.maxPrice) query.set("max_price", filters.maxPrice);

  if (filters?.page && filters.page > 1) {
    query.set("page", String(filters.page));
  }

  filters?.brands?.forEach((brand) => query.append("brand", brand));
  filters?.genders?.forEach((gender) => query.append("gender", gender));
  filters?.materials?.forEach((material) => query.append("material", material));

  const suffix = query.size > 0 ? `?${query.toString()}` : "";

  return `/api/catalog/products/${suffix}`;
}

export const catalogApi = {
  categories() {
    return apiFetch<Category[]>("/api/catalog/categories/");
  },

  products(filters?: ProductFilters) {
    return apiFetch<ProductPage>(productsPath(filters)).then(
      (response) => response.results,
    );
  },

  productsPage(filters?: ProductPageFilters) {
    return apiFetch<ProductPage>(productsPath(filters));
  },

  product(slug: string) {
    return apiFetch<Product>(`/api/catalog/products/${slug}/`);
  },
};
