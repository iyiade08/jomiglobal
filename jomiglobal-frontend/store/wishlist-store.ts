import { create } from "zustand";
import { persist } from "zustand/middleware";

export type WishlistItem = {
  productId: number;
  slug: string;
  name: string;
  price: string;
  imageUrl: string | null;
};

type WishlistState = {
  items: WishlistItem[];
  addItem: (item: WishlistItem) => void;
  removeItem: (productId: number) => void;
  hasItem: (productId: number) => boolean;
};

export const useWishlistStore = create<WishlistState>()(
  persist(
    (set, get) => ({
      items: [],

      addItem: (item) => {
        if (get().hasItem(item.productId)) return;

        set((state) => ({
          items: [...state.items, item],
        }));
      },

      removeItem: (productId) =>
        set((state) => ({
          items: state.items.filter((item) => item.productId !== productId),
        })),

      hasItem: (productId) =>
        get().items.some((item) => item.productId === productId),
    }),
    {
      name: "jomi-wishlist",
    },
  ),
);
