import { Router } from "express";
import QRCode from "qrcode";
import User from "../models/User.js";

const r = Router();
r.get("/:token", async (req, res, next) => {
  try {
    const user = await User.findOne({ token: req.params.token, role: "member", status: "Active" });
    if (!user || (user.expiry && new Date(`${user.expiry}T23:59:59`) < new Date())) {
      return res.status(404).send("This IronPulse QR pass is invalid or expired.");
    }
    const png = await QRCode.toBuffer(user.token, { type: "png", width: 480, margin: 2, errorCorrectionLevel: "H" });
    res.set({ "Content-Type": "image/png", "Cache-Control": "no-store", "Content-Disposition": `inline; filename="${user.memberId}-qr.png"` });
    res.send(png);
  } catch (error) { next(error); }
});
export default r;
