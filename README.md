# HarvestLink — Static WhatsApp Vegetable Store

A zero-backend static web storefront built with **React (TypeScript) + Tailwind CSS + Vite**. Both **Home Retail** customers and **Veg Market / Wholesale** buyers can select vegetables, choose pack sizes, and send a formatted order directly to your WhatsApp number.

## Quick Configuration

Open [`src/config/storeConfig.ts`](./src/config/storeConfig.ts) to customize:
- `whatsappNumber`: Your WhatsApp number with country code (digits only, e.g., `919876543210`).
- `storeName`, `currencySymbol`, `deliverySlots`, and minimum order values.
- `VEGETABLES`: Add, remove, or update daily retail & wholesale pack prices and `inStock` status.

## Local Development & Static Build

```bash
npm install
npm run dev      # Start local dev server
npm run build    # Outputs static files into dist/
```

Deploy the generated `dist/` folder for free on **GitHub Pages**, **Netlify**, **Vercel**, or **Cloudflare Pages**—no backend server required.
