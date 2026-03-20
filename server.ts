import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API routes FIRST
  app.get("/api/get_cdms", async (req, res) => {
    const searchId = req.query.id as string;
    
    if (!searchId) {
      return res.status(400).json({ status: "error", message: "ID is required" });
    }

    try {
      // ১. টার্গেট URL (আপনার লগ থেকে পাওয়া)
      const targetUrl = "https://cdms.police.gov.bd/cdms/wwv_flow.ajax?p_context=105:600:1267277770162";
      
      // ২. হেডার সেটআপ (কুকিজ সহ)
      // NOTE: এখানে আপনার আসল কুকি বসাতে হবে। আপনি চাইলে .env ফাইলে CDMS_COOKIE নামে সেভ করতে পারেন।
      const cookie = process.env.CDMS_COOKIE || "YOUR_COOKIE_HERE";

      // ৩. POST পেলোড (Oracle APEX wwv_flow.ajax এর জন্য নির্দিষ্ট প্যারামিটার লাগে)
      // ব্রাউজারের Network ট্যাব থেকে দেখে নিন আসল রিকোয়েস্টে কী কী ডাটা পাঠানো হয়
      const bodyParams = new URLSearchParams({
        p_request: 'APPLICATION_PROCESS=GET_DATA', // এটি একটি উদাহরণ, আসল ভ্যালু বসান
        x01: searchId // এটিও একটি উদাহরণ
      });

      const response = await fetch(targetUrl, {
        method: "POST",
        headers: {
          "Accept": "application/json, text/javascript, */*; q=0.01",
          "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
          "Cookie": cookie,
          "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        },
        body: bodyParams.toString()
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.text();
      
      res.json({
        status: "success",
        id: searchId,
        data: data
      });

    } catch (error: any) {
      console.error("Proxy error:", error);
      res.status(500).json({ status: "error", message: error.message });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
