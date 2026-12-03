import { create } from "zustand";
import { persist } from "zustand/middleware";

type WishlistState = {
	productIds: string[];
	add: (id: string) => void;
	remove: (id: string) => void;
	isWishlisted: (id: string) => boolean;
};

export const useWishlistStore = create<WishlistState>()(
	persist(
		(set, get) => ({
			productIds: [],
			add: (id) =>
				set((state) => ({
					productIds: state.productIds.includes(id) ? state.productIds : [...state.productIds, id],
				})),
			remove: (id) =>
				set((state) => ({ productIds: state.productIds.filter((item) => item !== id) })),
			isWishlisted: (id) => get().productIds.includes(id),
		}),
		{ name: "wholemart-wishlist" },
	),
);
