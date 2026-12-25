export type MenuCategory = "Makanan Berat" | "Makanan Ringan" | "Minuman";

export type MenuVariant = { id: string; name: string; price: number };

export type MenuItem = {
  id: string;
  name: string;
  category: MenuCategory;
  image: string;
  description?: string;
  featured?: boolean;
  /** Selalu berisi minimal satu. Menu tanpa pilihan memakai satu varian bernama kosong. */
  variants: MenuVariant[];
};
