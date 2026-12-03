import { create } from "zustand";
import { persist } from "zustand/middleware";

export type CartItem = {
	productId: string;
	name: string;
	price: number;
	image: string;
	variant: string;
	quantity: number;
	stock: number;
};

type CartState = {
	items: CartItem[];
	hasHydrated: boolean;
	addItem: (item: CartItem) => void;
	removeItem: (productId: string, variant: string) => void;
	increaseQuantity: (productId: string, variant: string) => void;
	decreaseQuantity: (productId: string, variant: string) => void;
	clearCart: () => void;
	setItems: (items: CartItem[]) => void;
	setHasHydrated: (value: boolean) => void;
};

export const useCartStore = create<CartState>()(
	persist(
		(set) => ({
			items: [],
			hasHydrated: false,
			addItem: (item) =>
				set((state) => {
					const existing = state.items.find(
						(row) => row.productId === item.productId && row.variant === item.variant,
					);
					if (existing) {
						return {
							items: state.items.map((row) =>
								row.productId === item.productId && row.variant === item.variant
									? { ...row, quantity: Math.min(row.quantity + item.quantity, row.stock) }
									: row,
							),
						};
					}
					return { items: [...state.items, { ...item, quantity: Math.min(item.quantity, item.stock) }] };
				}),
			removeItem: (productId, variant) =>
				set((state) => ({
					items: state.items.filter((row) => !(row.productId === productId && row.variant === variant)),
				})),
			increaseQuantity: (productId, variant) =>
				set((state) => ({
					items: state.items.map((row) =>
						row.productId === productId && row.variant === variant
							? { ...row, quantity: Math.min(row.quantity + 1, row.stock) }
							: row,
					),
				})),
			decreaseQuantity: (productId, variant) =>
				set((state) => ({
					items: state.items.map((row) =>
						row.productId === productId && row.variant === variant
							? { ...row, quantity: Math.max(row.quantity - 1, 1) }
							: row,
					),
				})),
			clearCart: () => set({ items: [] }),
			setItems: (items) => set({ items }),
			setHasHydrated: (value) => set({ hasHydrated: value }),
		}),
		{
			name: "wholemart-cart",
			onRehydrateStorage: () => (state) => state?.setHasHydrated(true),
		},
	),
);
