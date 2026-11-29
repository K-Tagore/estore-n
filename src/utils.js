export const rs = (n) => "₹" + Number(n).toLocaleString("en-IN");
export const PHONE_RE = /^[6-9]\d{9}$/;

// Shrinks a photo to max 600px and returns a JPEG data URL.
export function shrink(file, max = 600) {
  return new Promise((ok, no) => {
    const r = new FileReader();
    r.onerror = no;
    r.onload = () => {
      const im = new Image();
      im.onerror = no;
      im.onload = () => {
        const s = Math.min(1, max / Math.max(im.width, im.height));
        const c = document.createElement("canvas");
        c.width = im.width * s; c.height = im.height * s;
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        ok(c.toDataURL("image/jpeg", 0.82));
      };
      im.src = r.result;
    };
    r.readAsDataURL(file);
  });
}
