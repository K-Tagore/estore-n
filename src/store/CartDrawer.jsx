import { useState } from "react";
import { CFG } from "../data";
import { api } from "../api";
import { rs, PHONE_RE } from "../utils";
import Stepper from "./Stepper";

export default function CartDrawer({ open, lines, sub, area, change, onClose, onOrdered }) {
  const [f, setF] = useState({ name: "", phone: "", addr: "" });
  const [loc, setLoc] = useState(null);
  const [geoMsg, setGeoMsg] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(null);

  const save = lines.reduce((t, l) => t + (l.p.m - l.p.p) * l.q, 0);
  const fee = sub >= CFG.free ? 0 : CFG.fee;
  const total = sub + fee;
  const need = CFG.free - sub;
  const set = (k) => (e) => setF({ ...f, [k]: k === "phone" ? e.target.value.replace(/\D/g, "").slice(0, 10) : e.target.value });
  const addr = f.addr || area;

  function getLocation() {
    if (!navigator.geolocation) { setGeoMsg("Location is not available here. Type your address instead."); return; }
    setGeoMsg("Finding your location…");
    navigator.geolocation.getCurrentPosition(
      (p) => {
        const acc = Math.round(p.coords.accuracy);
        if (acc > 300) { setLoc(null); setGeoMsg(`Location is not accurate enough (about ${acc} m). Go near a window or outdoors and tap again.`); return; }
        setLoc({ lat: +p.coords.latitude.toFixed(5), lng: +p.coords.longitude.toFixed(5), acc });
        setGeoMsg(`Location added (within about ${acc} m). Please still check your address.`);
      },
      () => setGeoMsg("Could not get your location. Allow location access or type your address."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }

  async function place() {
    const name = f.name.trim(), a = addr.trim();
    if (name.length < 2) return setErr("Enter your full name.");
    if (!PHONE_RE.test(f.phone)) return setErr("Enter a valid 10-digit mobile number (digits only, starting with 6, 7, 8 or 9).");
    if (a.length < 10) return setErr("Enter your full delivery address (house no., street, area).");
    if (!loc) return setErr("Share your current location so we can find you. Tap “Use my current location”.");
    setBusy(true); setErr("");
    try {
      const order = await api.placeOrder({
        name, phone: f.phone, addr: a, loc,
        items: lines.map((l) => ({ n: l.p.n, u: l.p.u, q: l.q, p: l.p.p })),
        sub, fee, total,
      });
      onOrdered(); setLoc(null); setDone({ no: order.no, name, total });
    } catch {
      setErr("Your order was not saved. Please try again or contact the shop.");
    } finally { setBusy(false); }
  }

  function close() { setDone(null); onClose(); }

  return (
    <aside className={open ? "open" : ""} aria-label="Your cart">
      <div className="ch"><h2>Your cart</h2><button className="link" onClick={close}>Close</button></div>

      {done ? (
        <>
          <div className="body"><div className="done"><div style={{ fontSize: 56 }}>✅</div>
            <h2>Order {done.no} placed</h2>
            <p>Thanks, {done.name}. Pay {rs(done.total)} on delivery. We will call you to confirm.</p></div></div>
          <div className="foot"><button className="primary" style={{ justifyContent: "center" }} onClick={close}>Continue shopping</button></div>
        </>
      ) : !lines.length ? (
        <div className="body"><div className="done"><div style={{ fontSize: 54 }}>🛒</div><h2>Your cart is empty</h2>
          <p className="note">Add groceries and they show up here.</p></div></div>
      ) : (
        <>
          <div className="body">
            {save > 0 && <div className="saved">🎉 You saved {rs(save)} on this order</div>}
            <div className="box"><b>Delivery in {CFG.eta}</b>
              <div className="unit">{need > 0 ? `Add ${rs(need)} more for free delivery` : "You get free delivery"}</div></div>
            <div className="box">
              {lines.map(({ p, q }) => (
                <div className="line" key={p.id}>
                  <div className="e">{p.img ? <img src={p.img} alt="" style={{ width: "100%", height: "100%", objectFit: "cover", borderRadius: 10 }} /> : p.e}</div>
                  <div className="grow"><div className="name">{p.n}</div><div className="unit">{p.u}</div></div>
                  <Stepper q={q} name={p.n} onChange={(d) => change(p.id, d)} />
                  <b style={{ minWidth: 56, textAlign: "right" }}>{rs(p.p * q)}</b>
                </div>
              ))}
            </div>
            <div className="box bill">
              <div><span>Item total</span><span>{rs(sub)}</span></div>
              <div><span>Delivery fee</span><span>{fee ? rs(fee) : <span className="free">FREE</span>}</span></div>
              <div className="g"><span>To pay</span><span>{rs(total)}</span></div>
            </div>
            <div className="box">
              <b>Delivery details</b><div style={{ height: 8 }} />
              <label className="field"><span>Your name</span><input value={f.name} onChange={set("name")} autoComplete="name" /></label>
              <label className="field"><span>Phone number</span>
                <input value={f.phone} onChange={set("phone")} type="tel" inputMode="numeric" maxLength={10} placeholder="10-digit mobile number" autoComplete="tel-national" /></label>
              <label className="field"><span>Delivery address</span>
                <textarea rows={2} value={addr} onChange={set("addr")} placeholder="House no., street, area, landmark" autoComplete="street-address" /></label>
              <button className="link" style={{ padding: "0 0 6px" }} onClick={getLocation}>📍 Use my current location (required)</button>
              <div className="unit" role="status">{geoMsg || "Location is required for delivery. It is shared only to deliver your order."}</div>
              <div className="err" role="alert">{err}</div>
            </div>
          </div>
          <div className="foot">
            <button className="primary" disabled={busy} onClick={place}><span>{busy ? "Placing your order…" : "Place order"}</span><span>{rs(total)}</span></button>
            <p className="note">Pay on delivery</p>
          </div>
        </>
      )}
    </aside>
  );
}
