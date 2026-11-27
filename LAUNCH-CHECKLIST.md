# Launch checklist: Dbest Empire store

Keep this file in the project. Tick things off as you go.

## 1. Settings that must be right

**Render (backend) environment variables**

| Name | Value |
| --- | --- |
| `MONGODB_URI` | your Atlas connection string (secret) |
| `NODE_ENV` | `production` |
| `CLIENT_URL` | `https://luxe-store-azure.vercel.app` (later: your domain too, separated by a comma) |
| `JWT_SECRET` | long random text, 32+ characters (secret) |
| `ADMIN_EMAIL` | the admin login email |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | from Cloudinary (secret) |
| `SITE_URL` (optional) | the public site address, used in the sitemap |
| `DELIVERY_FEE` (optional) | flat delivery fee in Naira (default 4500) |
| `ORDER_PREFIX` (optional) | start of order numbers (default DBE) |

**Vercel (frontend) environment variables**

| Name | Value |
| --- | --- |
| `VITE_API_URL` | `https://luxe-store-tgxk.onrender.com/api` |
| `VITE_SITE_URL` (optional) | the public site address, used in link previews |

Tick when done:
- [ ] `ADMIN_PASSWORD` is deleted from Render (it is only needed for the first login)
- [ ] `RESET_ADMIN_PASSWORD` is not set
- [ ] You logged in once and the password is saved somewhere safe

## 2. Replace the sample content

- [ ] Add your real products with photos in the admin area
- [ ] **Delete `SEED_ON_START` from Render BEFORE deleting the sample products.** If it stays on and the shop ever has no products, the samples come back when the server restarts.
- [ ] Delete the sample products
- [ ] Replace `frontend/public/hero.jpg` and `og-image.jpg` with photos you own or have permission to use (the current ones are for testing only)
- [ ] Put your real Instagram and Facebook links in `frontend/src/config/storeConfig.js`

## 3. Keep the server awake

Render's free plan puts the server to sleep after about 15 minutes without visitors, and the next visitor waits 30 to 60 seconds. A free pinger avoids most of that:
1. Create a free account on UptimeRobot.
2. Add a monitor of type HTTP(s) for `https://luxe-store-tgxk.onrender.com/api/health`, checking every 5 minutes.

For a paying client, a paid Render plan removes sleeping completely.

## 4. Custom domain (the client buys it, in the client's name)

1. The client registers the domain with their own account and email.
2. Vercel: your project, Settings, Domains, Add. Copy the DNS records Vercel shows into the registrar.
3. Render: set `CLIENT_URL` to `https://their-domain.com,https://luxe-store-azure.vercel.app` and `SITE_URL` to `https://their-domain.com`.
4. Vercel: set `VITE_SITE_URL` to `https://their-domain.com`, then Redeploy.
5. Open the new address and place a test order.

## 5. Costs to tell the client about

Check each provider's current prices and terms before launch:
- **Vercel:** the free Hobby plan is meant for personal, non-commercial projects. A business store should be on a paid plan, or on a host whose free plan allows commercial use.
- **Render:** the free plan is for testing and sleeps. A paid plan keeps the server always on.
- **MongoDB Atlas:** the free cluster has no automatic backups. For a real business, use a paid tier or export the data regularly.
- **Cloudinary:** the free plan has storage and bandwidth limits.
- **Domain:** a yearly fee, paid by the client.

## 6. Final test (phone and computer)

- [ ] Homepage, shop, search, filters, product page
- [ ] Add to cart, change quantity, place a test order (WhatsApp opens directly with the order number)
- [ ] The order appears in admin as Pending; move it through the statuses
- [ ] Admin: add, edit and delete a product with photos
- [ ] `/admin` redirects to the login page when logged out
- [ ] `/sitemap.xml` and `/robots.txt` open on the live site
- [ ] Privacy page opens from the footer

## 7. Reusing this store for another client

Change these:
- `frontend/src/config/storeConfig.js`: name, description, colours, WhatsApp number, contact, social links, delivery fee, order prefix, nav, trust points, price ranges
- `frontend/public/`: `hero.jpg`, `og-image.jpg`, `favicon.svg`, `apple-touch-icon.png`
- `frontend/vercel.json`: the two Render addresses for sitemap and robots
- `backend/utils/seed.js`: the sample categories and products (or skip seeding)
- Fonts: `frontend/tailwind.config.js` and `frontend/index.html`
- Environment variables on Render and Vercel (section 1) with the new client's own accounts
