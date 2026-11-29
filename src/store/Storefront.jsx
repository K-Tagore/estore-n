import { useEffect, useMemo, useState } from "react";
import { CFG, ICON } from "../data";
import { api, useData } from "../api";
import { rs } from "../utils";
import CartDrawer from "./CartDrawer";
import Stepper from "./Stepper";

function Card({ p, q, onChange }) {
  const off = Math.round(((p.m - p.p) / p.m) * 100);
  return (
    <div className="card">
      <div className="pic">
        {off > 0 && <span className="off">{off}% OFF</span>}
        {p.img ? <img src={p.img} alt={p.n} loading="lazy" /> : <span aria-hidden="true">{p.e}</span>}
        <div className="ctl">
          {p.out ? <span className="unit">Sold out</span>
            : q ? <Stepper q={q} name={p.n} onChange={onChange} />
            : <button className="add" onClick={() => onChange(1)} aria-label={`Add ${p.n}`}>ADD</button>}
        </div>
      </div>
      <div className="pr"><b>{rs(p.p)}</b>{p.m > p.p && <s>{rs(p.m)}</s>}</div>
      <div className="name">{p.n}</div>
      <div className="unit">{p.u}</div>
    </div>
  );
}

export default function Storefront() {
  const products = useData(api.getProducts);
  const [cat, setCat] = useState("All");
  const [term, setTerm] = useState("");
  const [open, setOpen] = useState(false);
  const [editArea, setEditArea] = useState(false);
  const [area, setArea] = useState(() => localStorage.getItem("ek-area") || "");
  const [cart, setCart] = useState(() => { try { return JSON.parse(localStorage.getItem("ek-cart")) || {}; } catch { return {}; } });

  useEffect(() => localStorage.setItem("ek-cart", JSON.stringify(cart)), [cart]);
  useEffect(() => localStorage.setItem("ek-area", area), [area]);

  const byId = useMemo(() => Object.fromEntries(products.map((p) => [p.id, p])), [products]);
  const lines = Object.entries(cart).filter(([id]) => byId[id]).map(([id, q]) => ({ p: byId[id], q }));
  const count = lines.reduce((t, l) => t + l.q, 0);
  const sub = lines.reduce((t, l) => t + l.p.p * l.q, 0);
  const change = (id, d) => setCart((c) => {
    const q = (c[id] || 0) + d, n = { ...c };
    if (q <= 0) delete n[id]; else n[id] = q;
    return n;
  });
  const cats = ["All", ...new Set(products.map((p) => p.c))];
  const list = products.filter((p) => (cat === "All" || p.c === cat) && p.n.toLowerCase().includes(term.trim().toLowerCase()));

  return (
    <>
      <header>
        <div className="wrap">
          <div className="top">
            <div>
              <div className="eta">Delivery in {CFG.eta}</div>
              <button className="loc" onClick={() => setEditArea((v) => !v)}>
                {area ? `Delivering to ${area}` : "Add your delivery area"} ▾
              </button>
            </div>
            <button className="cartbtn" style={{ marginLeft: "auto" }} onClick={() => setOpen(true)}>🛒 {count}</button>
          </div>
          {editArea && (
            <div className="locrow open">
              <input value={area} onChange={(e) => setArea(e.target.value)} placeholder="Your area, e.g. street or colony" aria-label="Delivery area" />
            </div>
          )}
          <input className="search" type="search" value={term} onChange={(e) => setTerm(e.target.value)}
            placeholder='Search "milk", "rice", "apples"' aria-label="Search groceries" />
        </div>
      </header>

      <main className="wrap">
        <div className="promo">
          <div className="big">🥬</div>
          <div><b>Free delivery on orders above {rs(CFG.free)}</b>
            <span>Fresh vegetables, fruit, dairy and daily staples from Ecokart.</span></div>
        </div>
        <h2>Shop by category</h2>
        <div className="cats">
          {cats.map((c) => (
            <button key={c} className="cat" aria-pressed={c === cat} onClick={() => setCat(c)}>
              <i>{ICON[c] || "🛍️"}</i>{c}
            </button>
          ))}
        </div>
        <h2>{cat === "All" ? "All products" : cat}</h2>
        <div className="grid">
          {list.map((p) => <Card key={p.id} p={p} q={cart[p.id] || 0} onChange={(d) => change(p.id, d)} />)}
        </div>
        {!list.length && <p className="empty">Nothing found. Try another word or pick a category.</p>}
      </main>

      {count > 0 && !open && (
        <button className="fbar" onClick={() => setOpen(true)}>
          <span>{count} {count === 1 ? "item" : "items"}<small>plus delivery</small></span>
          <span>{rs(sub)}</span><span>View cart ›</span>
        </button>
      )}

      <div className={"scrim" + (open ? " open" : "")} onClick={() => setOpen(false)} />
      <CartDrawer open={open} lines={lines} sub={sub} area={area} change={change}
        onClose={() => setOpen(false)} onOrdered={() => setCart({})} />
    </>
  );
}
