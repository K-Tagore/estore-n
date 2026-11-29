import { useEffect, useState } from "react";
import { SAMPLE } from "./data";

/*
 * DATA LAYER. This demo stores everything in the browser (localStorage), so the
 * store and the admin only share data on the same device. To go live, replace the
 * bodies of these functions with calls to your backend (Firebase, Supabase, or your
 * own REST API). The components only use this `api` object.
 */
const K = { products: "ek-products", orders: "ek-orders" };
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const write = (k, v) => { localStorage.setItem(k, JSON.stringify(v)); window.dispatchEvent(new Event("ek-change")); };

export const api = {
  getProducts() { const p = read(K.products, null); return p && p.length ? p : SAMPLE; },
  usingSamples() { const p = read(K.products, null); return !(p && p.length); },
  seedProducts() { write(K.products, SAMPLE); },
  saveProduct(p) {
    const all = api.getProducts().slice();
    const i = all.findIndex((x) => x.id === p.id);
    if (i >= 0) all[i] = p; else all.push(p);
    write(K.products, all);
  },
  deleteProduct(id) { write(K.products, api.getProducts().filter((p) => p.id !== id)); },
  listOrders() { return read(K.orders, []).sort((a, b) => b.t - a.t); },
  async placeOrder(o) {
    const order = { ...o, no: "EK" + Date.now().toString(36).slice(-5).toUpperCase(), t: Date.now(), status: "New" };
    write(K.orders, [...read(K.orders, []), order]);
    return order;
  },
  setStatus(no, status) { write(K.orders, read(K.orders, []).map((o) => (o.no === no ? { ...o, status } : o))); },
  subscribe(fn) {
    window.addEventListener("ek-change", fn); window.addEventListener("storage", fn);
    return () => { window.removeEventListener("ek-change", fn); window.removeEventListener("storage", fn); };
  },
};

// Re-renders when the data changes.
export function useData(getter) {
  const [v, setV] = useState(getter);
  useEffect(() => api.subscribe(() => setV(getter())), []); // eslint-disable-line
  return v;
}
