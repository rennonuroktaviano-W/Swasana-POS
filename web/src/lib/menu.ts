import type { MenuCategory, MenuItem, MenuVariant } from "@/types/menu";

export const categories: MenuCategory[] = [
  "Makanan Berat",
  "Makanan Ringan",
  "Minuman",
];

type Options = { image?: string; description?: string; featured?: boolean };

const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function item(
  category: MenuCategory,
  name: string,
  price: number | Record<string, number>,
  { image, ...rest }: Options = {},
): MenuItem {
  const id = slug(name);
  const variants: MenuVariant[] =
    typeof price === "number"
      ? [{ id: "reguler", name: "", price }]
      : Object.entries(price).map(([label, value]) => ({
          id: slug(label),
          name: label,
          price: value,
        }));
  return {
    id,
    name,
    category,
    image: `/menu/${image ?? id}.jpg`,
    variants,
    ...rest,
  };
}

const iceHot = (ice: number, hot: number) => ({ Ice: ice, Hot: hot });

export const menu: MenuItem[] = [
  item("Makanan Berat", "Nasi Magelangan", 18000, { featured: true }),
  item("Makanan Berat", "Nasi Karage Sambal Matah", 25000, { featured: true }),
  item("Makanan Berat", "Nasi Karage Teriyaki", 25000, { featured: true }),
  item("Makanan Berat", "Mie Nyemek", 18000, { featured: true }),
  item("Makanan Berat", "Mie Goreng Swasana", 18000, { image: "mie-nyemek" }),
  item("Makanan Berat", "Indomie Goreng", 8000, {
    description: "Polos tanpa topping",
  }),
  item("Makanan Berat", "Indomie Kuah", 8000, {
    description: "Polos tanpa topping",
  }),

  item("Makanan Ringan", "Kentang Goreng", 15000),
  item(
    "Makanan Ringan",
    "Mix Platter",
    { "Kentang + Sosis": 18000, "Kentang + Nugget": 18000 },
    { featured: true },
  ),
  item(
    "Makanan Ringan",
    "Dimsum",
    { Mentai: 20000, Kukus: 17000, Goreng: 17000 },
    { featured: true },
  ),
  item("Makanan Ringan", "Singkong Keju", 15000),
  item("Makanan Ringan", "Cireng Bumbu Rujak", 15000),
  item("Makanan Ringan", "Otak-Otak Goreng", 15000),
  item("Makanan Ringan", "Tahu Bakso", 18000),
  item(
    "Makanan Ringan",
    "Pancong Lumer",
    { Original: 6000, Cokelat: 10000, Keju: 10000, Mix: 11000 },
    { description: "Manis meleleh di mulut", featured: true },
  ),
  item(
    "Makanan Ringan",
    "Roti Bakar",
    { Cokelat: 13000, Keju: 13000, Mix: 15000 },
    { featured: true },
  ),
  item("Makanan Ringan", "Pisang Bakar", {
    Cokelat: 12000,
    Keju: 12000,
    Mix: 14000,
  }),

  item("Minuman", "Es Lemon Tea", 13000, { image: "lemon-tea" }),
  item("Minuman", "Es Lychee Tea", 13000, { image: "lemon-tea" }),
  item("Minuman", "Kuku Bima", 6000),
  item("Minuman", "GoodDay", {
    "Cappuccino Ice": 8000,
    "Cappuccino Hot": 6000,
    "Freeze Ice": 10000,
    "Freeze Hot": 8000,
    "Varian Ice": 8000,
    "Varian Hot": 6000,
  }),
  item("Minuman", "Es Americano", iceHot(8000, 6000), {
    image: "americano",
    featured: true,
  }),
  item("Minuman", "Es Luwak", iceHot(8000, 6000), {
    image: "luwak",
    description: "White coffee",
  }),
  item("Minuman", "Es Torabika", iceHot(8000, 6000), {
    image: "torabika",
    description: "Cappuccino",
  }),
  item("Minuman", "Milo", iceHot(8000, 6000)),
  item("Minuman", "Chocolatos", iceHot(8000, 6000)),
  item("Minuman", "Jeruk Peras", iceHot(6000, 5000), {
    description: "Panas atau dingin",
  }),
  item("Minuman", "Susu Kental Manis", iceHot(8000, 6000)),
  item("Minuman", "Es Poci", {
    "Manis Ice": 5000,
    "Manis Hot": 4000,
    "Tawar Ice": 4000,
    "Tawar Hot": 3000,
  }),
  item("Minuman", "Nutrisari", iceHot(6000, 5000), { featured: true }),
  item("Minuman", "Susu Jahe", 6000, { description: "Anget sari" }),
  item("Minuman", "Air Mineral", 4000, { description: "Botol" }),
];

export const featuredMenu = menu.filter((entry) => entry.featured);

export const lowestPrice = (entry: MenuItem) =>
  Math.min(...entry.variants.map((variant) => variant.price));

export function searchMenu(query: string, category: MenuCategory | null) {
  const needle = query.trim().toLowerCase();
  return menu.filter(
    (entry) =>
      (!category || entry.category === category) &&
      `${entry.name} ${entry.description ?? ""}`.toLowerCase().includes(needle),
  );
}

export function findVariant(menuId: string, variantId: string) {
  const entry = menu.find((candidate) => candidate.id === menuId);
  const variant = entry?.variants.find(
    (candidate) => candidate.id === variantId,
  );
  if (!entry || !variant) return null;
  return {
    name: variant.name ? `${entry.name} (${variant.name})` : entry.name,
    price: variant.price,
  };
}
