import { useState } from "react";
import { CFG, STATUSES } from "../data";
import { api, useData } from "../api";
import { rs, shrink } from "../utils";

function Login({ onOk }) {
  const [v, setV] = useState(""); const [bad, setBad] = useState(false);
  const go = () => { if (v === CFG.passcode) { sessionStorage.setItem("ek-admin", "1"); onOk(); } else setBad(true); };
  return (
    <div className="login">
      <h2>Ecokart admin</h2>
      <label className="field"><span>Passcode</span>
        <input type="password" value={v} onChange={(e) => setV(e.target.value)} onKeyDown={(e) => e.key === "Enter" && go()} /></label>
      {bad && <div className="err" role="alert">Wrong passcode.</div>}
      <button className="primary" style={{ justifyContent: "center" }} onClick={go}>Sign in</button>
    </div>
  );
}

function Orders() {
  const orders = useData(api.listOrders);
  if (!orders.length) return <p className="empty">No orders yet. New orders appear here as soon as customers place them.</p>;
  return orders.map((o) => (
    <div className="ord" key={o.no}>
      <div style={{ display: "flex", justifyContent: "space-between", gap: 8, alignItems: "center" }}>
        <b>{o.no} · {rs(o.total)}</b>
        <select style={{ width: "auto" }} value={o.status} onChange={(e) => api.setStatus(o.no, e.target.value)} aria-label="Order status">
          {STATUSES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      <div className="unit">{new Date(o.t).toLocaleString("en-IN")}</div>
      <div>{o.name} · <a href={`tel:${o.phone}`}>{o.phone}</a></div>
      <div className="unit">{o.addr}</div>
      {o.loc ? (
        <div style={{ marginTop: 4 }}>📍 <a href={`https://www.google.com/maps?q=${o.loc.lat},${o.loc.lng}`} target="_blank" rel="noopener noreferrer">Open in Maps</a>{" "}
          <span className="unit">{o.loc.lat},{o.loc.lng} (within about {o.loc.acc} m)</span></div>
      ) : <div className="unit">No GPS location shared.</div>}
      <div style={{ marginTop: 6 }}>{o.items.map((i) => `${i.n} × ${i.q}`).join(", ")}</div>
    </div>
  ));
}

function ProductForm({ initial, onClose }) {
  const [f, setF] = useState({ n: "", u: "", p: "", m: "", c: "", e: "🛍️", img: "", out: false, ...initial });
  const [msg, setMsg] = useState(""); const [arm, setArm] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.type === "checkbox" ? e.target.checked : e.target.value });
  const input = (k, label, type) => (
    <label className="field"><span>{label}</span><input value={f[k]} onChange={set(k)} type={type} inputMode={type ? "decimal" : undefined} /></label>
  );
  async function photo(e) {
    const file = e.target.files[0]; if (!file) return;
    try { setMsg("Processing photo…"); setF({ ...f, img: await shrink(file) }); setMsg("Photo added. Tap Save."); }
    catch { setMsg("Could not read that photo."); }
  }
  function save() {
    const p = +f.p;
    if (!f.n.trim() || !(p > 0)) return setMsg("Enter a name and a price above 0.");
    api.saveProduct({ ...f, id: f.id || "p" + Date.now(), n: f.n.trim(), u: f.u.trim(), p, m: +f.m || p, c: f.c.trim() || "Other", e: f.e || "🛍️" });
    onClose();
  }
  return (
    <div className="ord">
      <b>{f.id ? "Edit product" : "Add product"}</b>
      <div className="grid2" style={{ marginTop: 8 }}>
        {input("n", "Name")}{input("u", "Unit, e.g. 1 kg")}{input("p", "Price (₹)", "number")}
        {input("m", "MRP (₹), optional", "number")}{input("c", "Category")}{input("e", "Emoji if no photo")}
      </div>
      <label className="field"><span>Photo</span><input type="file" accept="image/*" onChange={photo} /></label>
      {f.img && <div className="thumb" style={{ marginBottom: 8 }}><img src={f.img} alt="" /></div>}
      <div className="unit" role="status">{msg}</div>
      <label style={{ display: "flex", gap: 8, alignItems: "center", margin: "8px 0" }}>
        <input type="checkbox" style={{ width: "auto" }} checked={f.out} onChange={set("out")} /> Sold out</label>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
        <button className="primary" style={{ width: "auto", padding: "10px 20px" }} onClick={save}>Save</button>
        <button className="tab" onClick={onClose}>Cancel</button>
        {f.id && <button className="tab" style={{ color: "var(--danger)" }}
          onClick={() => { if (arm) { api.deleteProduct(f.id); onClose(); } else setArm(true); }}>{arm ? "Tap again to delete" : "Delete"}</button>}
      </div>
    </div>
  );
}

function Products() {
  const products = useData(api.getProducts);
  const samples = useData(api.usingSamples);
  const [edit, setEdit] = useState(null);
  if (samples) return (<>
    <p className="empty">The store is showing built-in sample products. Load them to edit prices, add photos and manage stock.</p>
    <button className="tab" onClick={api.seedProducts}>Load sample products</button></>);
  return (<>
    {edit && <ProductForm key={edit.id || "new"} initial={edit} onClose={() => setEdit(null)} />}
    <button className="primary" style={{ width: "auto", padding: "10px 18px", marginBottom: 12 }} onClick={() => setEdit({})}>+ Add product</button>
    {products.map((p) => (
      <div className="prow" key={p.id}>
        <div className="thumb">{p.img ? <img src={p.img} alt="" /> : p.e}</div>
        <div className="grow"><div className="name">{p.n}{p.out ? " (sold out)" : ""}</div><div className="unit">{p.u} · {rs(p.p)} · {p.c}</div></div>
        <button className="link" onClick={() => setEdit(p)}>Edit</button>
      </div>
    ))}
  </>);
}

export default function Admin() {
  const [ok, setOk] = useState(sessionStorage.getItem("ek-admin") === "1");
  const [tab, setTab] = useState("orders");
  return (<>
    <header><div className="wrap"><div className="top" style={{ paddingBottom: 12 }}>
      <div className="eta">Ecokart admin</div>
      <a className="cartbtn" style={{ marginLeft: "auto", textDecoration: "none" }} href="#/">← Back to store</a>
    </div></div></header>
    {!ok ? <Login onOk={() => setOk(true)} /> : (
      <main className="wrap adm on">
        <div className="tabs">
          <button className="tab" aria-pressed={tab === "orders"} onClick={() => setTab("orders")}>Orders</button>
          <button className="tab" aria-pressed={tab === "products"} onClick={() => setTab("products")}>Products</button>
          <button className="tab" onClick={() => { sessionStorage.removeItem("ek-admin"); setOk(false); }}>Sign out</button>
        </div>
        {tab === "orders" ? <Orders /> : <Products />}
      </main>
    )}
  </>);
}
