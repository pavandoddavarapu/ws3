const express = require("express");
const path = require("path");
const { createProxyMiddleware } = require("http-proxy-middleware");

const app = express();

// Local AI endpoint (kept outside /api/v1 to avoid proxy)
// Apply express.json() ONLY to this route to avoid consuming proxy request bodies
app.post("/ai/summarize", express.json(), async (req, res) => {
    try {
        const apiKey = "AIzaSyDSjYJiNjkfBymFI1rp4mJHSy-RzkhdZoE";
        if (!apiKey) {
            return res.status(500).json({ isSuccess: false, message: "SERVER SLOW" });
        }

        const { title, description, specs } = req.body || {};
        const text = [title, description, Array.isArray(specs) ? specs.join("; ") : ""].filter(Boolean).join(". ");
        const prompt = `Summarize the following product for a shopping app in 3-5 bullet points. Focus on key value, important specs, who it's for, and any cautions. Keep under 80 words.\n\nProduct:\n${text}`;

        const response = await fetch(
            "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent",
            {
                method: "POST",
                headers: {
                    "content-type": "application/json",
                    "X-Goog-Api-Key": apiKey,
                },
                body: JSON.stringify({
                    contents: [
                        {
                            parts: [{ text: prompt }],
                        },
                    ],
                    generationConfig: { temperature: 0.5, maxOutputTokens: 180 },
                }),
            }
        );

        if (!response.ok) {
            const errTxt = await response.text();
            return res.status(500).json({ isSuccess: false, message: "AI API error", error: errTxt });
        }

        const data = await response.json();
        const summary =
            data?.candidates?.[0]?.content?.parts?.map((p) => p.text).join("\n").trim() || "";
        return res.json({ isSuccess: true, data: { summary } });
    } catch (err) {
        return res.status(500).json({ isSuccess: false, message: err.message });
    }
});

// --- Demo mock endpoints (placed BEFORE proxy) ---
// Toggle: set DEMO_MOCKS=true env to enable mocks; otherwise fall through to proxy
const DEMO_MOCKS = process.env.DEMO_MOCKS === "true";

if (DEMO_MOCKS) {
    // Minimal cookie helper
    const setDemoCookie = (res) => {
        const expires = new Date(Date.now() + 7 * 24 * 3600 * 1000).toUTCString();
        res.setHeader("Set-Cookie", [`demo_session=1; Path=/; HttpOnly; SameSite=Lax; Expires=${expires}`]);
    };

    // Auth login mock
    app.post("/api/v1/auth/login", express.json(), (req, res) => {
        setDemoCookie(res);
        return res.status(200).json({ isSuccess: true, message: "Logged in (demo)", data: { user: { email: req.body?.email || "demo@user" } } });
    });

    // Users/me mock
    app.get("/api/v1/users/me", (req, res) => {
        return res.json({ isSuccess: true, data: { user: { email: "demo@user", name: "Demo User" } } });
    });

    // Admins/me mock (always admin in demo)
    app.get("/api/v1/admins/me", (req, res) => {
        return res.json({ isSuccess: true, data: { user: { email: "admin@demo", role: "admin" } } });
    });

    // Orders (user)
    app.get("/api/v1/orders", (req, res) => {
        const now = new Date().toISOString();
        return res.json({
            isSuccess: true,
            data: {
                orders: [
                    {
                        _id: "ord_demo_1",
                        address: "221B Baker Street, London",
                        createdAt: now,
                        products: [
                            { _id: "itm1", cartQuantity: 1, price: 999, product: "prod_demo_1" },
                        ],
                        user: { email: "demo@user" },
                        contactNumbers: ["9999999999"],
                        orderStatus: "PLACED",
                        paymentStatus: "SUCCESS",
                    },
                ],
            },
        });
    });

    // Orders (admin)
    app.get("/api/v1/admins/orders", (req, res) => {
        const now = new Date().toISOString();
        return res.json({
            isSuccess: true,
            data: {
                orders: [
                    {
                        _id: "ord_admin_demo_1",
                        address: "742 Evergreen Terrace",
                        createdAt: now,
                        products: [
                            { _id: "itm2", cartQuantity: 2, price: 499, product: "prod_demo_2" },
                        ],
                        user: { email: "buyer@demo" },
                        contactNumbers: ["8888888888"],
                        orderStatus: "DISPATCHED",
                        paymentStatus: "SUCCESS",
                        paymentDetails: { gateway: "demo", amount: 998 },
                    },
                ],
            },
        });
    });

    // Payment: create order (returns payment_session_id for Cashfree demo)
    app.post("/api/v1/orders", express.json(), (req, res) => {
        const body = req.body || {};
        return res.json({
            isSuccess: true,
            message: "Order created (demo)",
            data: {
                orderId: "ord_demo_pay_1",
                paymentDetails: {
                    payment_session_id: "demo_session_123",
                },
                received: body,
            },
        });
    });

    // Payment: status check
    app.get("/api/v1/orders/:orderId/payment-status", (req, res) => {
        const { orderId } = req.params;
        return res.json({
            isSuccess: true,
            message: "Payment status fetched (demo)",
            data: {
                orderId,
                paymentStatus: "SUCCESS",
                paymentDetails: { gateway: "demo", paymentMessage: "Paid (demo)" },
            },
        });
    });
}

// Proxy to real backend (override with BACKEND_TARGET env). Defaults to Render URL.
const API_TARGET = process.env.BACKEND_TARGET || "https://ppa-summer-online-cohort.onrender.com";
app.use(
    "/api/v1",
    createProxyMiddleware({
        target: API_TARGET,
        changeOrigin: true,
        // keep path as-is
        pathRewrite: { "^/api/v1": "/api/v1" },
        cookieDomainRewrite: "",
        onProxyReq: (proxyReq, req) => {
            // forward cookies for authenticated routes if present
            const cookie = req.headers["cookie"]; 
            if (cookie) proxyReq.setHeader("cookie", cookie);
        },
    })
);

// Static assets from frontend build
app.use(express.static(path.join(__dirname, "public")));

// API routes
app.get("/api", (req, res) => {
    console.log("req res on '/api' (GET)");
    res.json({
        isSuccess: true,
        message: "Server (GET) is running fine...",
        data: {},
    });
});

app.post("/api", (req, res) => {
    console.log("req res on '/api' (POST)");
    res.json({
        isSuccess: true,
        message: "Server (POST) is running fine...",
        data: {},
    });
});

// SPA fallback - serve index.html for unmatched routes
app.get(/.*/, (req, res) => {
    res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(2900, () => {
    console.log("---------=== Server Started ===---------");
});

