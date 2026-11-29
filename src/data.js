export const CFG = {
  eta: "15 minutes",
  fee: 25,
  free: 199,
  passcode: import.meta.env.VITE_ADMIN_PASSCODE || "admin123",
};
export const STATUSES = ["New", "Packed", "Out for delivery", "Delivered", "Cancelled"];
export const ICON = { All: "🛒", Vegetables: "🥦", Fruits: "🍎", Dairy: "🥛", Staples: "🌾", Beverages: "☕", Snacks: "🍪" };

const raw = [
  ["Tomatoes", "1 kg", 40, "Vegetables", "🍅"], ["Onions", "1 kg", 35, "Vegetables", "🧅"],
  ["Potatoes", "1 kg", 30, "Vegetables", "🥔"], ["Carrots", "500 g", 32, "Vegetables", "🥕"],
  ["Spinach", "1 bunch", 20, "Vegetables", "🥬"], ["Bananas", "1 dozen", 60, "Fruits", "🍌"],
  ["Apples", "1 kg", 180, "Fruits", "🍎"], ["Mangoes", "1 kg", 120, "Fruits", "🥭"],
  ["Milk", "1 litre", 58, "Dairy", "🥛"], ["Curd", "500 g", 45, "Dairy", "🥣"],
  ["Eggs", "12 pcs", 84, "Dairy", "🥚"], ["Basmati rice", "5 kg", 520, "Staples", "🍚"],
  ["Wheat flour", "5 kg", 240, "Staples", "🌾"], ["Toor dal", "1 kg", 160, "Staples", "🫘"],
  ["Sunflower oil", "1 litre", 150, "Staples", "🫒"], ["Tea powder", "250 g", 110, "Beverages", "🍵"],
  ["Coffee", "200 g", 240, "Beverages", "☕"], ["Biscuits", "1 pack", 30, "Snacks", "🍪"],
];
// Sample products. m = MRP (sample values). Replace with your real catalogue.
export const SAMPLE = raw.map(([n, u, p, c, e], i) => ({
  id: "s" + (i + 1), n, u, p, c, e, img: "", out: false,
  m: Math.round(p * (1.06 + ((i + 1) % 4) * 0.05)),
}));
