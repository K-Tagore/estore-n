import { useEffect, useState } from "react";
import Storefront from "./store/Storefront";
import Admin from "./admin/Admin";

// Customer store:  /            Admin panel:  /#/admin  (separate screen, passcode protected)
export default function App() {
  const [hash, setHash] = useState(window.location.hash);
  useEffect(() => {
    const h = () => setHash(window.location.hash);
    window.addEventListener("hashchange", h);
    return () => window.removeEventListener("hashchange", h);
  }, []);
  return hash.startsWith("#/admin") ? <Admin /> : <Storefront />;
}
