# ByKAVY.in — Full Website Audit, Mistakes, Missing Details & E-Commerce Checklist

**Scan Date:** 2026-11-21  
**Project:** `MY shop WEBSITE` (React + Vite Frontend + Node/Express + Supabase Backend)

---

## 1. Critical Bugs & Broken Features (Turant Fix Karne Layak Mistakes)

Ye wo cheezein hain jo abhi website par **tooti hui hain (broken)**, **fake/dummy hain**, ya **galat kaam kar rahi hain**:

1. **Admin "Edit Product" Button Broken Route**
   - **File:** `client/src/pages/AdminDashboard/AdminProducts.jsx` (Line 157)
   - **Mistake:** `navigate('/admin/products/' + p.id)` likha hai, jabki admin routes `/kavy-admin-x7/products/:id` par hain (`router.jsx`). Edit par click karne se blank/404 page khulta hai.

2. **Product Image Upload Hamesha Fail Hota Hai**
   - **Files:** `client/src/pages/AdminDashboard/AdminProductEdit.jsx` (Line 99) vs `server/routes/uploads.js` (Line 8)
   - **Mistake:** Frontend `formData.append('image', file)` bhejta hai, jabki backend `upload.single('file')` expect karta hai. Field name mismatch ki wajah se file upload fail hota hai.
   - *Note:* Production (Vercel/Render) par local `/storage` folder deploy/restart par reset ho sakta hai — images Supabase Storage / Cloudinary me upload honi chahiye.

3. **Product Edit Par Images Aur Variants Save Nahi Hote**
   - **Files:** `client/src/pages/AdminDashboard/AdminProductEdit.jsx` (Line 147) vs `server/routes/admin.js` (Lines 134–163)
   - **Mistake:** `PUT /api/admin/products/:id` sirf title, price, category, sku, stock, description update karta hai — `images` aur `variants` ko completely ignore karta hai. Admin edit me sizes/colors edit karne ka UI bhi nahi hai.

4. **Database Backup Button Crash Hota Hai**
   - **Files:** `client/src/pages/AdminDashboard/AdminSettings.jsx` (Line 113) vs `server/routes/admin.js` (Line 423)
   - **Mistake:** Frontend `res.backup.filename` padhta hai, par backend sirf `{ message, info }` return karta hai (`res.backup` undefined hai → JS crash).

5. **Payment Gateways (Razorpay / Cashfree / PhonePe) Fake/Mocked Hain**
   - **Files:** `client/src/pages/Checkout/Checkout.jsx` (Lines 202–207), `server/routes/payments.js` (Lines 30–115)
   - **Mistake:** Online payment select karne par koi real Razorpay/Cashfree/PhonePe popup nahi khulta. Checkout seedha `PAY_MOCK_${Date.now()}` bhej kar order ko `paid` mark kar deta hai. Backend me `server/services/razorpay.js`, `cashfree.js`, `phonepe.js` use hi nahi ho rahe aur Admin Panel me save ki hui keys bhi `payments.js` nahi padhta.

6. **Forgot Password Poori Tarah Fake Hai**
   - **Files:** `client/src/pages/ForgotPassword/ForgotPassword.jsx`, `server/routes/auth.js` (Lines 345–351), `client/src/router.jsx`
   - **Mistake:** `POST /api/auth/forgot-password` koi token generate nahi karta aur koi email nahi bhejta — sirf fake success message deta hai. Website me `/reset-password` page aur API route hi nahi hai.

7. **Contact Form & Newsletter Subscription Fake Hain**
   - **Files:** `client/src/pages/StaticPage/StaticPage.jsx` (Lines 131–136), `client/src/components/Footer/Footer.jsx` (Lines 18–27), `client/src/components/Newsletter/Newsletter.jsx` (Lines 12–18)
   - **Mistake:** Teeno jagah `setTimeout` se fake loading dikha kar success message show hota hai — koi API call, database save, ya email notification nahi jaata.

8. **Buy Now Button Checkout Ke Upar Cart Drawer Khol Deta Hai**
   - **File:** `client/src/pages/Product/Product.jsx` (Lines 263–267)
   - **Mistake:** `handleBuyNow()` pehle `handleAddToCart()` aur `openCart()` call karta hai, phir `navigate('/checkout')`. Isse Checkout page par aane ke baad Cart Drawer khula rehta hai aur page scroll lock ho jaata hai.

9. **Home Sale Banners Galat Query Parameter Bhejte Hain**
   - **Files:** `client/src/pages/Home/Home.jsx` (Lines 44–45, 73) vs `client/src/pages/Shop/Shop.jsx`
   - **Mistake:** Menswear / Womenswear sale banners `/shop?gender=men` aur `/shop?gender=women` par bhejte hain (aur `<a href>` use karte hain jo full page reload karta hai), jabki `Shop.jsx` `gender` param read hi nahi karta! User ko saare products dikh jaate hain.

10. **MegaMenu Categories Kabhi Load Nahi Hoti & Quick Links Kaam Nahi Karte**
    - **Files:** `client/src/components/Header/Header.jsx` (Line 109), `client/src/components/Header/MegaMenu.jsx` (Lines 54–65, 90–105)
    - **Mistake:** `Header.jsx` me `const [categories, setCategories] = useState([])` hai par `setCategories` kabhi call hi nahi hota. Isliye MegaMenu hamesha hardcoded fallback dikhata hai jisme sabhi 6 cards `/shop` par jaate hain (bina category filter ke).
    - MegaMenu ke Quick Links `/shop?sort=bestsellers`, `/shop?sale=true`, `/shop?maxPrice=999`, `/shop?collection=summer-2026` bhejte hain, jabki `Shop.jsx` aur `products.js` me `sale`, `maxPrice` (camelCase), `collection`, aur plural `bestsellers` handle hi nahi hote!

11. **Header Me Spelling Typos & Hardcoded Dummy Contact Info**
    - **Files:** `client/src/components/Header/Header.jsx` (Lines 59, 73), `client/src/components/Footer/Footer.jsx` (Lines 419–441, 503), `client/src/pages/StaticPage/StaticPage.jsx` (Line 99–100)
    - **Mistakes:**
      - Navbar me `MANS` aur `WOMANS` likha hai (`MEN` / `WOMEN` hona chahiye).
      - Footer me dummy phone `+91 98765 43210` aur hardcoded social URLs hain — `AdminSettings` se saved `contact_phone`, `contact_email`, `address`, aur social URLs use nahi ho rahe.
      - `AdminSettings` me key `contact_email` save hoti hai, par `StaticPage.jsx` `support_email` search karta hai (key name mismatch).

12. **Free Shipping Threshold Har Jagah Alag Likha Hai (4 Conflicting Rules!)**
    - `Header.jsx` (Line 179) & `MegaMenu.jsx` (Line 168): **Above ₹1,999**
    - `Footer.jsx` (Line 161) & `AnnouncementBar.jsx` (Line 38): **Above ₹999**
    - `StaticPage.jsx` (Lines 21, 72): **Free delivery on all prepaid orders** + **₹49 COD handling fee**
    - `Checkout.jsx` (Line 79) & `orders.js` (Line 150): **Free above ₹2,000, else ₹99** (aur COD fee 0!)
    - *Result:* Customer confuse aur mislead ho sakta hai.

13. **AnnouncementBar Component Bana Hai Par Website Me Kahin Laga Nahi Hai**
    - **Files:** `client/src/components/AnnouncementBar/AnnouncementBar.jsx`, `client/src/pages/AdminDashboard/AdminSettings.jsx` (Lines 129–215)
    - **Mistake:** Admin panel me Announcement Bar text, link, aur color customize karne ka poora form hai, lekin `AnnouncementBar` na `App.jsx` me aur na `Header.jsx` me render hota hai — aur component khud bhi dynamic `announcement_text`, `announcement_link`, aur colors read nahi karta.

14. **404 Not Found Page Missing Hai**
    - **File:** `client/src/router.jsx`
    - **Mistake:** Koi `*` fallback route nahi hai. Galat URL (jaise `/cart`, `/wishlist`, `/abc`) par blank content render hota hai.

---

## 2. Security & Backend Vulnerabilities (Zaroori Fixes)

1. **Price & Discount Tampering Vulnerability (`server/routes/orders.js`)**
   - **Lines 115–121:** Backend client se aaye `item.price` ko allow karta hai agar difference `<= 3000` ho. Koi bhi user devtools/Postman se ₹2,999 ke product ka price `₹1` bhej kar order place kar sakta hai!
   - **Lines 30, 154:** `discount` seedha `req.body.discount` se liya jaata hai bina backend par `couponCode` dubara verify kiye. User `discount: 50000` bhej kar ₹0 me order kar sakta hai!
   - **Fix:** Backend par hamesha DB se `product.price` + `variant.price_modifier` se price calculate karein aur `couponCode` ko DB se re-validate karein.

2. **Public Order Data Leak (`server/routes/orders.js` Line 243)**
   - `GET /api/orders/:orderNumber` par koi authentication ya verification nahi hai. Koi bhi `SNH-YYYYMMDD-XXXX` guess karke customer ka naam, email, phone aur home address dekh sakta hai.

3. **Fake Payment Verification (`server/routes/payments.js` Line 70)**
   - `POST /api/payments/verify` bina Razorpay HMAC-SHA256 signature / Cashfree / PhonePe checksum verify kiye kisi bhi request ko `paid` mark kar deta hai.

4. **No Rate Limiting (`server.js`)**
   - `package.json` me `express-rate-limit` installed hai par kahin use nahi hua. Login, Send-OTP, aur Order endpoints par brute-force aur OTP spam protection missing hai.

5. **Stock Validation Missing Before Order Creation**
   - `orders.js` order create karte waqt check nahi karta ki `product.stock >= item.quantity` hai ya nahi (out-of-stock item bhi order ho sakta hai). Variant-level stock decrement bhi `create_order` RPC me nahi ho raha.

---

## 3. Page-by-Page & Component-by-Component Scan (Chhoti Se Chhoti Details)

### A. Global / Layout / Navigation (`index.html`, `App.jsx`, `Header.jsx`, `Footer.jsx`, `CartDrawer.jsx`)
- **404 Page missing:** Unknown URLs handle nahi hote.
- **Admin par WhatsApp Button:** `App.jsx` (Line 32) me `<WhatsAppButton />` admin panel ke andar bhi dikhta hai.
- **Image URL consistency:** `CartDrawer.jsx` (Line 84), `SearchBar.jsx` (Line 143), `Checkout.jsx` (Line 446), `OrderConfirmation.jsx` (Line 109), `CustomerDashboard.jsx` (Lines 227, 285), `AdminOrders.jsx` (Line 611) me `getImageUrl()` use nahi hua — agar frontend aur backend alag domain par hon (`VITE_API_URL` set ho), toh images toot sakti hain.
- **SearchBar (`SearchBar.jsx`):** Keyboard navigation (Arrow Up/Down), Escape key close, aur recent searches history missing hai.
- **CartDrawer (`CartDrawer.jsx`):**
  - Quantity `+` button par `stock` limit check nahi hai (user 999 quantity kar sakta hai).
  - Free-shipping progress bar ("Add ₹X more for Free Shipping") missing hai.
  - Cart me hi Coupon apply karne ka option / "View Full Cart" page (`/cart`) missing hai.
- **ProductCard (`ProductCard.jsx`):**
  - Hover "Add to Cart" button `variantId: null` aur bina `stock` ke add karta hai — size wale kapdo me default size select nahi hoti ya size prompt nahi aata.
  - Product Card par Wishlist (❤️) button missing hai.
  - Quick View modal nahi hai.

### B. Home Page (`Home.jsx`, `CategoryShowcase.jsx`, `FeatureCustomerShowcase.jsx`, `ReviewCarousel.jsx`)
- **CategoryShowcase (`CategoryShowcase.jsx`):** 13 category slugs link karta hai (`shoes`, `shorts`, `bags`, `ethnic`, `activewear`, etc.), jabki `database.js` sirf 8 categories seed karta hai — missing categories par click karne se empty shop page aata hai.
- **SaleBannerSlider (`Home.jsx`):** `<a>` tag use karta hai (`<Link>` ke bajaye) aur `?gender=men/women` filter kaam nahi karta.
- **ReviewCarousel (`ReviewCarousel.jsx`):**
  - Agar DB me reviews 0 hon toh section heading `"CUSTOMER REVIEWS"` dikhti hai aur neeche poora area blank ho jaata hai.
  - `"4.9 / 5 Rating from 1,200+ Verified Buyers"` aur `"Priya Sharma · Verified Buyer"` video testimonial hardcoded hai (aur wahi same video `FeatureCustomerShowcase.jsx` me bhi repeat hai).
- **Missing Home Sections (Standard Stores):**
  - Announcement Bar (admin-controlled)
  - Shop by Occasion / Budget (Under ₹999, ₹1,499, etc.)
  - Lookbook / Shop the Look
  - Brand Story / Trust Metrics strip
  - Instagram / Social Feed

### C. Shop & Collections Pages (`Shop.jsx`, `Collections.jsx`, `FilterPanel.jsx`)
- **Shop (`Shop.jsx`) & FilterPanel (`FilterPanel.jsx`):**
  - Filters sirf **Category, Price Range, Availability** hain. Clothing store ke zaroori filters missing hain: **Size (XS/S/M/L/XL/XXL), Color, Discount/On Sale, Customer Rating, Collection**.
  - Desktop par sidebar filters hidden hain (sirf button click karne par drawer khulta hai — `shop-page__layout--fullwidth`).
  - URL params `sale=true`, `collection=...`, `gender=...`, `maxPrice=...` kaam nahi karte.
  - Items per page selector (12 / 24 / 48) aur Grid/List view toggle missing hai.
- **Collections (`Collections.jsx`):**
  - Sirf `Accessories`, `Shoes`, `Bags` tabs dikhata hai (`products?limit=100` se client-side regex filter karke). Database ki actual `collections` (`Summer 2026`, `Winter Essentials`, `Everyday Basics`) dikhti hi nahi!

### D. Product Detail Page (`Product.jsx`)
- **Customer Reviews Section & Review Form MISSING:** Backend `reviews` return karta hai, par `Product.jsx` par reviews padhne aur **Write a Review** karne ka koi UI nahi hai!
- **Fake Hardcoded Fallbacks:** Agar rating 0 ho toh `'4.8 (120 reviews)'` dikhata hai (Line 432); SKU na ho toh `'KAVY-DRE-003'` dikhata hai (Line 447).
- **Hardcoded Size Price Offsets (`getSizePrice`):** `S: -100`, `L: +150`, `XL: +300` hardcoded hain, jo shoes/accessories par bhi apply ho jaate hain aur database `price_modifier` ke bina galat price dikha sakte hain.
- **Toast Bug (Line 260):** Jin products me size nahi hai (watch/bag), wahan toast aata hai `"(Size: ) added to cart"`.
- **Gallery Active Thumb Bug (Line 326):** `selectedImage === imgUrl` comparison relative vs full URL me mismatch ho sakta hai.
- **Size Guide Hardcoded (Lines 740–793):** Footwear (UK/EU/CM), Jeans (Waist 28–36), aur Men's Shirts ke liye alag size chart nahi hai — har product par sirf Bust/Waist/Hips chart khulta hai.
- **Color Swatches / Variant Stock:** Sirf `type === 'size'` handle hota hai (`color` variants display nahi hote), aur out-of-stock sizes disable/cross-out nahi hote!
- **Pincode Delivery Check:** "Check Delivery Date by Pincode" widget missing hai.
- **Recently Viewed Products:** Missing hai.
- **Sticky Mobile Add-to-Cart Bar:** Missing hai.

### E. Checkout & Order Confirmation (`Checkout.jsx`, `OrderConfirmation.jsx`)
- **Checkout (`Checkout.jsx`):**
  - Hardcoded shipping `subtotal >= 2000 ? 0 : 99` instead of dynamic settings (`free_shipping_threshold`, `default_shipping_cost`, `cod_charge`, `cod_min_order`, `cod_max_order`).
  - Logged-in user ke liye **Saved Addresses selector** nahi hai (har baar poora address type karna padta hai).
  - **Order Notes / Delivery Instructions** field nahi hai (`orders.js` support karta hai par UI me nahi hai).
  - **GST / Tax Breakdown** nahi hai.
  - **Available Coupons list / popup** nahi hai (user ko khud code guess karna padta hai).
  - Guest password input ke baad koi account-created notification nahi milti.
- **Order Confirmation (`OrderConfirmation.jsx`):**
  - **Download / Print Invoice** button missing hai (sirf Admin me hai, customer ko nahi milta).
  - Order Number prefix backend me `SNH-` hai (purane brand Sanhi ka), jabki website **ByKAVY.in** hai (`KAVY-` hona chahiye).
  - Shipping address aur payment method summary Order Confirmation page par clearly nahi dikhti.

### F. Authentication & Customer Account (`Login.jsx`, `Register.jsx`, `ForgotPassword.jsx`, `CustomerDashboard.jsx`)
- **Login (`Login.jsx`):**
  - OTP login par `navigate(redirectUrl)` hardcoded hai — `res.redirectTo` ignore hota hai (Admin OTP login par `/kavy-admin-x7` nahi jaata).
  - `"Keep me signed in"` (`rememberMe`) checkbox kisi kaam ka nahi hai.
- **Forgot Password (`ForgotPassword.jsx`):** Fake API + `/reset-password` page hi missing hai.
- **Customer Dashboard (`CustomerDashboard.jsx`):**
  - **Wishlist Tab MISSING:** `Product.jsx` `localStorage` me `kavy_wishlist` save karta hai, par user apni wishlist kahin dekh nahi sakta!
  - **Saved Addresses Tab MISSING:** `addresses` table DB me bana hai (`supabase-migration.sql`), par na API hai aur na Customer Dashboard me Address Book UI!
  - **Cancel Order / Return / Size Exchange Request MISSING:** Footer aur FAQs me likha hai *"submit a request from your orders page"*, par customer orders page par koi Cancel, Return, ya Exchange button nahi hai!
  - **Download Invoice Button MISSING** customer order detail me.
  - **Profile Update Bug (Line 77):** `handleUpdateProfile` ke baad `refetchUser()` call nahi hota, isliye header/welcome message purana naam dikhata rehta hai.
  - **OTP-only Users Password Bug:** Jo user bina password ke OTP/Guest Checkout se account banata hai, wo `Change Password` nahi kar sakta kyunki usse random `current_password` nahi pata hota.

### G. Static Pages & Order Tracking (`StaticPage.jsx`, `database.js`)
- **Track Order Page Missing:** Header, Footer, MobileNav sab `/page/track-order` par link karte hain, par:
  1. `database.js` me `track-order` page seed hi nahi hai (404 aata hai).
  2. Guest/customer ke liye **Order Number + Email/Phone daal kar live status track karne ka interactive form** nahi hai!
- **Page Slug Mismatches:** `database.js` `return-policy` aur `terms-of-service` seed karta hai, jabki `Footer.jsx` aur `StaticPage.jsx` `/page/refund-policy` aur `/page/terms-and-conditions` link karte hain (aur `faqs` bhi `database.js` me seeded nahi hai).
- **Contact Form (`StaticPage.jsx`):** Fake submission — backend `/api/contact` endpoint aur DB storage missing hai.

### H. Admin Panel (`AdminLayout.jsx` & `AdminDashboard/*`)
- **Broken Edit Link:** `AdminProducts.jsx` line 157 `/admin/products/:id` par bhejta hai (`/kavy-admin-x7/products/:id` hona chahiye).
- **Dead Topbar Controls (`AdminLayout.jsx`):** Top Search (`Ctrl+K`), Notification Bell, aur Help icon koi kaam nahi karte.
- **Missing Admin Modules:**
  1. **Coupons / Discounts Manager** (DB me `coupons` table hai par Admin panel me coupon create/edit/delete karne ka koi page nahi hai!)
  2. **Categories & Collections Manager** (Admin se category/collection add/edit/reorder karne ka koi page nahi hai)
  3. **Reviews Moderation Page** (`reviews` table me `is_approved` hai par admin approve/reject karne ka UI nahi hai)
  4. **Product Variants & Tags Editor** (`AdminProductEdit.jsx` me sizes, colors, per-variant stock, tags, collection, SEO meta fields missing hain)
  5. **Customer Messages / Inquiries & Newsletter Subscribers List**
  6. **Return / Exchange / Refund Requests Manager**
  7. **Shipping Rules & Maintenance Mode UI** (`AdminSettings.jsx` me `free_shipping_threshold`, `default_shipping_cost`, `gst_number`, aur `maintenance_mode` edit karne ka UI nahi hai)
- **AdminOrders (`AdminOrders.jsx`):**
  - `editNotes` input field modal me render hi nahi kiya gaya (state aur API call hai, par input box missing hai).
  - Tax Invoice par hardcoded fake GSTIN `24AAAFK0000A1Z5` likha hai.
- **AdminDashboard (`AdminDashboard.jsx` & `get_admin_analytics`):**
  - `salesGraph` real daily sales ke bajaye total revenue ko fixed percentages (`0.10, 0.15, ...`) se multiply karke fake chart dikhata hai (`supabase-migration.sql` lines 462–470)!
  - `conversion: '3.4%'` hardcoded hai (line 458).

---

## 4. Ek Standard E-Commerce Website Me Kya-Kya Hota Hai vs Aapki Website

| # | E-Commerce Feature | Aapki Website Status | Kya Missing / Improve Karna Hai |
|---|---|---|---|
| 1 | **Header, Mega Menu & Search** | Partial | Real categories load nahi hoti, `MANS/WOMANS` typo, AnnouncementBar mounted nahi hai |
| 2 | **404 Error Page** | Missing | Wildcard `*` NotFound page add karein |
| 3 | **Wishlist System** | Half-built | ProductCard par heart icon + Dedicated `/wishlist` page / Account tab |
| 4 | **Dedicated Cart Page (`/cart`)** | Missing | Sirf CartDrawer hai; full `/cart` page + free-shipping progress bar + coupon box chahiye |
| 5 | **Filters & Sorting** | Basic | Size, Color, Discount/Sale, Rating filters aur working Gender/Collection/Sale URLs |
| 6 | **Product Detail (PDP)** | Good UI, Missing Logic | Customer reviews list + Write Review form, Color swatches, Out-of-stock per size disable, Category-specific Size Guide, Pincode ETA check, Recently Viewed |
| 7 | **Real Payment Gateway** | Broken / Mocked | Real Razorpay / Cashfree / PhonePe SDK integration + backend cryptographic signature verify |
| 8 | **Checkout Enhancements** | Basic | Saved Addresses book, COD rules/fee enforcement, GST breakdown, Available Coupons list, Order Notes |
| 9 | **Order Tracking (Public)** | Missing | Interactive `/track-order` page (Order # + Email/Phone lookup) |
| 10 | **Returns, Exchanges & Cancel** | Missing | Customer ke liye Cancel Order & 7-Day Return/Exchange request flow |
| 11 | **Invoices (Customer + Admin)** | Admin Only | Customer Dashboard & Order Confirmation par bhi Print/Download Invoice button |
| 12 | **Transactional Emails & WhatsApp** | OTP Only | Order Confirmation email, Shipped/AWB email, Password Reset email, Contact Form auto-reply |
| 13 | **Real Newsletter & Contact API** | Fake (`setTimeout`) | Backend endpoints + DB tables (`newsletter_subscribers`, `contact_messages`) |
| 14 | **Forgot / Reset Password** | Fake | Token-based Reset Password email + `/reset-password` page |
| 15 | **SEO & Performance** | Basic | Per-page dynamic `<title>` & Meta/OG tags, JSON-LD Product Schema, `robots.txt`, `sitemap.xml`, image optimization |
| 16 | **Admin Complete Suite** | Partial | Fix product edit route & image upload, Variants editor, Coupons CRUD, Categories CRUD, Reviews moderation, Real analytics chart, Contact/Newsletter inbox |
| 17 | **Security Hardening** | Vulnerable | Server-side price & coupon validation, Order endpoint auth/ownership check, Rate limiting |

---

## 5. Implementation Checklist (Step-by-Step Add Karne Ke Liye)

### Phase 1 — Urgent Bug Fixes & Security (Sabse Pehle)
- [x] `AdminProducts.jsx`: `/admin/products/${p.id}` → `/kavy-admin-x7/products/${p.id}` fix karein.
- [x] `uploads.js` / `AdminProductEdit.jsx`: Multer field name `'file'` vs `'image'` match karein + `PUT /api/admin/products/:id` me `images` aur `variants` save karein.
- [x] `orders.js`: Server-side par DB se real product price + variant modifier + coupon discount calculate karein (client price/discount par trust mat karein), aur stock check + variant stock decrement add karein.
- [x] `orders.js`: `SNH-` order prefix ko `KAVY-` karein aur `GET /api/orders/:orderNumber` par ownership/email verification lagayein.
- [x] `payments.js` + `Checkout.jsx`: Real Razorpay / Cashfree / PhonePe checkout flow + signature verification implement karein.
- [x] `server.js`: `express-rate-limit` apply karein (`/api/auth/*`, `/api/orders`).
- [x] `AdminSettings.jsx`: Backup button crash (`res.backup`) fix karein.

### Phase 2 — Navigation, Consistency & Broken Links
- [x] `Header.jsx`: `MANS`/`WOMANS` → `MEN`/`WOMEN` fix karein, `/api/categories` fetch karke MegaMenu me pass karein, aur `AnnouncementBar` mount karein.
- [x] `AnnouncementBar.jsx` & `Footer.jsx`: `ThemeContext` (`getSetting`) se dynamic text, link, colors, contact phone, email, address, aur social links render karein.
- [x] Shipping rules sabhi jagah (`Header`, `MegaMenu`, `AnnouncementBar`, `Footer`, `StaticPage`, `Checkout`, `orders.js`) ek barabar rakhein (`free_shipping_threshold` setting se).
- [x] `Product.jsx`: `handleBuyNow` me `openCart()` hatayein, fake rating/SKU fallbacks hatayein, `selectedSize` empty toast fix karein, `getImageUrl` har jagah apply karein.
- [x] `Home.jsx` & `Shop.jsx`: Banners me `<Link>` use karein, `Shop.jsx` me `gender`, `collection`, `sale`, `maxPrice`, `bestsellers` handle karein.
- [x] `database.js`: `refund-policy`, `terms-and-conditions`, `faqs`, `track-order`, aur baaki categories seed karein.
- [x] `router.jsx`: `*` 404 Not Found page add karein.

### Phase 3 — Core Missing E-Commerce Features
- [x] **Wishlist Page / Account Tab** + `ProductCard` par ❤️ icon.
- [x] **Public Track Order Page (`/track-order`)** Order Number + Email/Phone form ke saath.
- [x] **Product Reviews UI & API** (`POST /api/products/:slug/reviews` + `Product.jsx` reviews list & form).
- [x] **Customer Order Cancel / Return / Exchange Flow** + **Download Tax Invoice** on `CustomerDashboard` & `OrderConfirmation`.
- [x] **Saved Addresses Book** (`GET/POST/PUT/DELETE /api/addresses` + Checkout selector + Account tab).
- [x] **Real Forgot / Reset Password** (`/reset-password` page + email token flow).
- [x] **Real Contact Form & Newsletter Backend** (`contact_messages` & `newsletter_subscribers` tables + admin email alerts).
- [x] **Dedicated `/cart` Page** + Free Shipping Progress Bar in `CartDrawer`.
- [x] **Advanced Filters** (`Size`, `Color`, `Sale`, `Rating`) + Pincode Delivery Check + Recently Viewed.
- [x] **Order Confirmation & Shipping Emails** (`server/services/email.js` me order templates).

### Phase 4 — Admin Panel Upgrades & SEO
- [x] **Admin Coupons Manager** (`/kavy-admin-x7/coupons`).
- [x] **Admin Categories & Collections Manager** (`/kavy-admin-x7/categories`).
- [x] **Admin Reviews Moderation** (`/kavy-admin-x7/reviews`).
- [x] **Admin Product Variants & SEO Editor** (`AdminProductEdit.jsx`).
- [x] **Admin Contact Inbox & Newsletter List**.
- [x] **Real Sales Graph Query** (`get_admin_analytics` me actual last 7 days orders group by date).
- [x] **Dynamic SEO** (`usePageMeta`, JSON-LD Product schema, `robots.txt`, `sitemap.xml`).
