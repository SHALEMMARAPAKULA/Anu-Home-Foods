// =======================================================
// ANU HOME FOODS - Extended Backend Database & Repository Layer
// Connects to MySQL Pool with In-Memory Repository Fallbacks
// =======================================================

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';
import {
  buildOrderStatusNotification,
  dispatchExternalNotificationChannels
} from '../services/notificationService.js';

dotenv.config();

// In-Memory Catalog & Repositories (Fallback when MySQL is Offline)
export const PRODUCTS_DB = [
  {
    id: 'andhra-mango-pickle',
    name: 'Andhra Cut Mango Pickle (Avakaya)',
    category: 'veg-pickles',
    categoryName: 'Veg Pickles',
    subcategory: 'traditional-pickles',
    price: 299,
    oldPrice: 349,
    discount: '14% OFF',
    rating: 4.9,
    reviewsCount: 142,
    image: '/images/mango_pickle.png',
    weights: ['250g', '500g', '1kg'],
    weightPrices: { '250g': 160, '500g': 299, '1kg': 575 },
    isVeg: true,
    isBestSeller: true,
    isFeatured: true,
    isSpicy: true,
    spiceLevel: 'High',
    stock: 85,
    shortDescription: 'The king of Andhra pickles! Cut raw mangoes seasoned with spicy red chilli, mustard powder, and sesame oil.',
    description: 'Our signature Andhra Avakaya Cut Mango Pickle is crafted using hand-picked raw sour mangoes from local orchards. Every piece is cut with precision and cured under the sun, then seasoned with coarsely ground mustard powder, fiery Guntur red chilli powder, garlic, and pure cold-pressed sesame oil. Aged naturally without any artificial preservatives.',
    ingredients: 'Raw Mango pieces, Cold-Pressed Sesame Oil, Guntur Red Chilli Powder, Ground Mustard Seeds, Garlic Cloves, Salt, Turmeric & Asafoetida.',
    storageInstructions: 'Store in a cool, dry place. Always use a dry spoon. Do not refrigerate. Shelf life: 12 Months.',
    shippingInfo: 'Packed in food-grade leakproof sealed glass jars. Dispatched within 24 hours of ordering.',
    reviews: [
      { id: 1, user: 'Priya Reddy', rating: 5, date: '2 days ago', comment: 'Absolutely loved the authentic Andhra flavor! Tastes just like my grandmother made it at home.' },
      { id: 2, user: 'Ramesh K.', rating: 5, date: '1 week ago', comment: 'Perfect spice level and rich oil flavor. The mango pieces stay crunchy and fresh.' },
      { id: 3, user: 'Sravanthi M.', rating: 5, date: '2 weeks ago', comment: 'Fast shipping and leakproof packaging. Will definitely order again!' }
    ]
  },
  {
    id: 'authentic-gongura-pickle',
    name: 'Authentic Andhra Gongura Pickle',
    category: 'veg-pickles',
    categoryName: 'Veg Pickles',
    subcategory: 'traditional-pickles',
    price: 289,
    oldPrice: 339,
    discount: '15% OFF',
    rating: 4.8,
    reviewsCount: 98,
    image: '/images/gongura_pickle.png',
    weights: ['250g', '500g', '1kg'],
    weightPrices: { '250g': 155, '500g': 289, '1kg': 550 },
    isVeg: true,
    isBestSeller: true,
    isFeatured: true,
    isSpicy: false,
    spiceLevel: 'Medium',
    stock: 60,
    shortDescription: 'Famous Andhra Sorrel leaves pickle simmered with garlic, spices, and cold-pressed sesame oil.',
    description: 'Renowned as the "Andhra Shakambhari", Gongura (sorrel leaves) brings a distinctive tangy flavor profile. Fresh sorrel leaves are plucked, slow-simmered in cold-pressed peanut oil with roasted coriander, fenugreek, and fried garlic, creating a rich sour-tangy paste that pairs perfectly with warm rice and ghee.',
    ingredients: 'Fresh Gongura Leaves, Garlic Cloves, Cold-Pressed Groundnut Oil, Red Chilli Powder, Salt, Tamarind, Mustard Seeds, Coriander Seeds & Fenugreek.',
    storageInstructions: 'Keep in an airtight jar away from moisture. Use a clean dry spoon. Shelf life: 9 Months.',
    shippingInfo: 'Delivered nationwide in insulated bubble wrap containers.',
    reviews: [
      { id: 1, user: 'Karthik Rao', rating: 5, date: '3 days ago', comment: 'Tangy and flavorful! Tastes heavenly with hot rice and ghee.' },
      { id: 2, user: 'Anitha V.', rating: 4, date: '1 week ago', comment: 'Very authentic Gongura flavor. Perfectly balanced spices.' }
    ]
  },
  {
    id: 'spicy-garlic-pickle',
    name: 'Spicy Homemade Garlic Pickle',
    category: 'spicy-pickles',
    categoryName: 'Spicy Pickles',
    subcategory: 'veg-pickles',
    price: 349,
    oldPrice: 399,
    discount: '12% OFF',
    rating: 4.9,
    reviewsCount: 115,
    image: '/images/garlic_pickle.png',
    weights: ['250g', '500g', '1kg'],
    weightPrices: { '250g': 190, '500g': 349, '1kg': 660 },
    isVeg: true,
    isBestSeller: true,
    isFeatured: true,
    isSpicy: true,
    spiceLevel: 'High',
    stock: 45,
    shortDescription: 'Peeled whole organic garlic cloves infused in traditional Andhra spices and cold-pressed mustard oil.',
    description: 'Packed with rich health benefits and intense flavor, our Garlic Pickle features soft whole garlic cloves infused in a fragrant blend of dark roasted spices, tamarind pulp, red chilli, and pure mustard oil. Each bite delivers a punch of garlic warmth.',
    ingredients: 'Peeled Garlic Cloves, Red Chilli Powder, Tamarind Paste, Cold-Pressed Mustard Oil, Mustard Seeds, Fenugreek, Asafoetida & Salt.',
    storageInstructions: 'Store in a dry cupboard. Do not use wet utensils. Shelf life: 12 Months.',
    shippingInfo: 'Dispatched in double-sealed safety jars.',
    reviews: [
      { id: 1, user: 'Dr. Srinivas', rating: 5, date: '4 days ago', comment: 'Generous garlic cloves and exceptional taste. Great for digestion!' },
      { id: 2, user: 'Meenakshi N.', rating: 5, date: '2 weeks ago', comment: 'My husband loves garlic pickle and this is by far the best we have bought online.' }
    ]
  },
  {
    id: 'boneless-chicken-pickle',
    name: 'Homemade Boneless Chicken Pickle',
    category: 'non-veg-pickles',
    categoryName: 'Non-Veg Pickles',
    subcategory: 'spicy-pickles',
    price: 549,
    oldPrice: 649,
    discount: '15% OFF',
    rating: 5.0,
    reviewsCount: 180,
    image: '/images/chicken_pickle.png',
    weights: ['250g', '500g', '1kg'],
    weightPrices: { '250g': 290, '500g': 549, '1kg': 1050 },
    isVeg: false,
    isBestSeller: true,
    isFeatured: true,
    isSpicy: true,
    spiceLevel: 'High',
    stock: 50,
    shortDescription: 'Tender boneless chicken pieces fried crisp and marinated in rich homemade Andhra pickle masala.',
    description: 'Prepared fresh to order! Fresh tender farm-raised boneless chicken chunks are deep-fried to golden crispness and simmered in a hot homemade garam masala marinade, ginger-garlic paste, lemon juice, and cold-pressed groundnut oil. Made with zero preservatives or MSG.',
    ingredients: 'Boneless Chicken Chunks, Ginger Garlic Paste, Guntur Red Chilli Powder, Cold-Pressed Groundnut Oil, Lemon Juice, Cloves, Cinnamon, Salt & Curry Leaves.',
    storageInstructions: 'Store in a cool dry place or refrigerate for extended freshness up to 6 Months. Always use a dry spoon.',
    shippingInfo: 'Freshly prepared upon order and shipped via fast courier express.',
    reviews: [
      { id: 1, user: 'Vikram B.', rating: 5, date: '1 day ago', comment: 'Mind blowing taste! Chunk size is huge and full of juicy chicken pieces.' },
      { id: 2, user: 'Deepak S.', rating: 5, date: '5 days ago', comment: 'Best chicken pickle ever! Perfect spice kick and no bone hassle.' }
    ]
  },
  {
    id: 'tangy-lemon-pickle',
    name: 'Tangy Sun-Cured Lemon Pickle',
    category: 'veg-pickles',
    categoryName: 'Veg Pickles',
    subcategory: 'traditional-pickles',
    price: 249,
    oldPrice: 289,
    discount: '14% OFF',
    rating: 4.7,
    reviewsCount: 76,
    image: '/images/mango_pickle.png',
    weights: ['250g', '500g', '1kg'],
    weightPrices: { '250g': 135, '500g': 249, '1kg': 475 },
    isVeg: true,
    isBestSeller: false,
    isFeatured: true,
    isSpicy: false,
    spiceLevel: 'Medium',
    stock: 90,
    shortDescription: 'Sun-cured juicy thin-skinned lemons steeped in aromatic spices and oil for a rich tangy kick.',
    description: 'Juicy lemons are cured under natural sunlight for 14 days with salt until the skin turns soft and translucent. Then tossed with roasted fenugreek powder, crushed mustard, red chillies, and warm sesame oil. Perfect comfort food accompaniment for curd rice.',
    ingredients: 'Fresh Thin-skinned Lemons, Red Chilli Powder, Salt, Fenugreek Powder, Mustard Seeds, Cold-Pressed Sesame Oil & Turmeric.',
    storageInstructions: 'Store at room temperature. Gets softer and tastier as it ages. Shelf life: 18 Months.',
    shippingInfo: 'Sealed glass jar packaging.',
    reviews: [
      { id: 1, user: 'Sunitha P.', rating: 5, date: '1 week ago', comment: 'Curd rice + ANU Lemon Pickle = Pure Happiness! Soft skin and tangy taste.' }
    ]
  },
  {
    id: 'andhra-red-chilli-pickle',
    name: 'Andhra Red Chilli Pickle (Pandu Mirchi)',
    category: 'spicy-pickles',
    categoryName: 'Spicy Pickles',
    subcategory: 'traditional-pickles',
    price: 329,
    oldPrice: 379,
    discount: '13% OFF',
    rating: 4.9,
    reviewsCount: 88,
    image: '/images/garlic_pickle.png',
    weights: ['250g', '500g', '1kg'],
    weightPrices: { '250g': 175, '500g': 329, '1kg': 620 },
    isVeg: true,
    isBestSeller: false,
    isFeatured: true,
    isSpicy: true,
    spiceLevel: 'Extra High',
    stock: 40,
    shortDescription: 'Fiery ripe red chillies (Pandu Mirapa) ground with tamarind and traditional spices.',
    description: 'A cult favorite across Andhra households! Fresh ripe red chillies (Pandu Mirchi) are coarsely stone-ground with ripe tamarind pulp, garlic cloves, sea salt, and tempered with mustard and asafoetida in sesame oil. Fiery, tangy, and deeply aromatic.',
    ingredients: 'Fresh Ripe Red Chillies (Pandu Mirchi), Tamarind Pulp, Garlic Cloves, Mustard Seeds, Asafoetida, Cold-Pressed Sesame Oil & Sea Salt.',
    storageInstructions: 'Keep airtight. Use clean dry spoon only. Shelf life: 12 Months.',
    shippingInfo: 'Express courier delivery in secure air-cushioned boxes.',
    reviews: [
      { id: 1, user: 'Venkatesh Rao', rating: 5, date: '4 days ago', comment: 'Super fiery! Authentic Pandu Mirchi taste. Reminds me of Vijayawada.' }
    ]
  },
  {
    id: 'mixed-vegetable-pickle',
    name: 'Crunchy Mixed Vegetable Pickle',
    category: 'veg-pickles',
    categoryName: 'Veg Pickles',
    subcategory: 'traditional-pickles',
    price: 269,
    oldPrice: 309,
    discount: '13% OFF',
    rating: 4.6,
    reviewsCount: 54,
    image: '/images/gongura_pickle.png',
    weights: ['250g', '500g', '1kg'],
    weightPrices: { '250g': 145, '500g': 269, '1kg': 510 },
    isVeg: true,
    isBestSeller: false,
    isFeatured: false,
    isSpicy: false,
    spiceLevel: 'Medium',
    stock: 65,
    shortDescription: 'Crunchy carrots, cauliflower florets, and green chillies pickled in traditional aromatic masala.',
    description: 'A delightful combination of farm-fresh winter vegetables including diced carrots, cauliflower florets, raw mango, and slit green chillies. Pickled with tangy lemon juice, crushed mustard, and cold-pressed mustard oil.',
    ingredients: 'Carrot, Cauliflower, Green Chilli, Raw Mango, Lemon Juice, Mustard Seeds, Cold-Pressed Oil, Salt & Spices.',
    storageInstructions: 'Refrigerate for long-lasting crunch. Shelf life: 6 Months.',
    shippingInfo: 'Glass jar with leakproof safety foil.',
    reviews: [
      { id: 1, user: 'Neha Sharma', rating: 5, date: '2 weeks ago', comment: 'Crispy and tangy! Kids loved the mixed veg flavor.' }
    ]
  },
  {
    id: 'spicy-fish-pickle',
    name: 'Spicy Coastal Fish Pickle',
    category: 'non-veg-pickles',
    categoryName: 'Non-Veg Pickles',
    subcategory: 'spicy-pickles',
    price: 599,
    oldPrice: 699,
    discount: '14% OFF',
    rating: 4.9,
    reviewsCount: 62,
    image: '/images/chicken_pickle.png',
    weights: ['250g', '500g', '1kg'],
    weightPrices: { '250g': 320, '500g': 599, '1kg': 1150 },
    isVeg: false,
    isBestSeller: true,
    isFeatured: true,
    isSpicy: true,
    spiceLevel: 'High',
    stock: 35,
    shortDescription: 'Fresh coastal fish boneless chunks shallow fried and blended with spicy Andhra pickle masala.',
    description: 'Delicacy from coastal Andhra! Fresh boneless fish fillets are cleaned, marinated in turmeric and salt, crisp-fried, and coated in a fiery marinade of ginger, garlic, crushed spices, and vinegar-lemon reduction in pure groundnut oil.',
    ingredients: 'Boneless Fish Chunks, Ginger, Garlic, Red Chilli Powder, Vinegar, Lemon Juice, Cold-Pressed Groundnut Oil, Fenugreek, Mustard & Curry Leaves.',
    storageInstructions: 'Refrigerate after opening. Shelf life: 4 Months.',
    shippingInfo: 'Packed in vacuum-sealed double jars for zero aroma leakage.',
    reviews: [
      { id: 1, user: 'Rajesh Naidu', rating: 5, date: '3 days ago', comment: 'No fishy smell at all! Fish pieces are firm, spicy, and super tasty.' }
    ]
  }
];

export const ORDERS_DB = [];
export const PAYMENTS_DB = [];
export const PROCESSED_WEBHOOK_EVENTS_DB = new Set();
export const USERS_DB = [];
export const CARTS_DB = [];
export const WISHLIST_DB = [];
export const NOTIFICATIONS_DB = [];
export const REVIEWS_DB = [];
export const DELIVERY_ZONES_DB = [
  { id: 1, zone_name: 'Vijayawada Central', pincode: '520001', delivery_fee: 0.00, estimated_hours: 24, bulk_free_delivery_threshold: 500.00, is_active: true },
  { id: 2, zone_name: 'Guntur Urban', pincode: '522002', delivery_fee: 0.00, estimated_hours: 24, bulk_free_delivery_threshold: 500.00, is_active: true },
  { id: 3, zone_name: 'Narasaraopet Local', pincode: '522439', delivery_fee: 0.00, estimated_hours: 48, bulk_free_delivery_threshold: 500.00, is_active: true },
  { id: 4, zone_name: 'Visakhapatnam Metro', pincode: '530001', delivery_fee: 0.00, estimated_hours: 48, bulk_free_delivery_threshold: 500.00, is_active: true },
  { id: 5, zone_name: 'Hyderabad Metro', pincode: '500001', delivery_fee: 0.00, estimated_hours: 48, bulk_free_delivery_threshold: 500.00, is_active: true },
  { id: 6, zone_name: 'Tirupati Temple Zone', pincode: '517501', delivery_fee: 0.00, estimated_hours: 72, bulk_free_delivery_threshold: 600.00, is_active: true }
];

const INVENTORY_SETTINGS_DB = {
  low_stock_threshold: 5
};

// Optional test hook to simulate database failure mid-transaction
let orderFailureSimulator = null;
export const setOrderFailureSimulator = (fn) => {
  orderFailureSimulator = typeof fn === 'function' ? fn : null;
};

// MySQL Connection Pool Setup (supports Railway/cloud DATABASE_URL or DB_*/MYSQL* vars)
let dbPool = null;
let dbInitPromise = null;
let lastAttemptAt = 0;
let lastLoggedReason = null;
let cartSchemaChecked = false;
let orderSchemaChecked = false;
let notificationSchemaChecked = false;
let inventorySchemaChecked = false;
let paymentSchemaChecked = false;
let reviewSchemaChecked = false;
let analyticsSchemaChecked = false;
let catalogSyncedToDb = false;

const syncCatalogToDb = async (conn) => {
  if (catalogSyncedToDb) return;
  catalogSyncedToDb = true;
  try {
    // Seed initial delivery zones once if table is empty (admin edits persist cleanly)
    const [[{ zcnt }]] = await conn.execute(`SELECT COUNT(*) AS zcnt FROM delivery_zones`);
    if (zcnt === 0) {
      for (const z of DELIVERY_ZONES_DB) {
        await conn.execute(
          `INSERT IGNORE INTO delivery_zones (zone_name, pincode, delivery_fee, estimated_hours, bulk_free_delivery_threshold, is_active)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [z.zone_name, z.pincode, z.delivery_fee, z.estimated_hours, z.bulk_free_delivery_threshold, z.is_active ? 1 : 0]
        );
      }
    }

    // One-time automatic migration: make all existing delivery zones free (₹0) while keeping future Admin edits intact
    const [freeMig] = await conn.execute(
      `SELECT setting_value FROM store_settings WHERE setting_key = 'free_delivery_all_zones_v1' LIMIT 1`
    ).catch(() => [[]]);
    if (Array.isArray(freeMig) && freeMig.length === 0) {
      await conn.execute(`UPDATE delivery_zones SET delivery_fee = 0.00`).catch(() => {});
      await conn.execute(
        `INSERT INTO store_settings (setting_key, setting_value) VALUES ('free_delivery_all_zones_v1', '1')
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`
      ).catch(() => {});
    }

    // Fast check: skip 32 round-trip inserts on serverless cold starts when catalog is already synced
    const [existingFish] = await conn.execute(
      `SELECT id FROM product_variants WHERE product_id = 'spicy-fish-pickle' LIMIT 1`
    );
    const [[{ cnt }]] = await conn.execute(`SELECT COUNT(*) AS cnt FROM products`);
    if (cnt >= PRODUCTS_DB.length && existingFish.length > 0) {
      return;
    }

    for (const p of PRODUCTS_DB) {
      await conn.execute(
        `INSERT IGNORE INTO products
          (id, name, category, base_price, old_price, rating, reviews_count, is_veg, is_bestseller, is_active, discount, image_url, short_description, description, ingredients, storage_info, shipping_info)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, TRUE, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.id,
          p.name,
          p.category,
          p.price,
          p.oldPrice || null,
          p.rating || 5.0,
          p.reviewsCount || 0,
          p.isVeg ? 1 : 0,
          p.isBestSeller ? 1 : 0,
          p.discount || null,
          p.image,
          p.shortDescription || null,
          p.description || null,
          p.ingredients || null,
          p.storageInstructions || null,
          p.shippingInfo || null
        ]
      );

      const weights = Array.isArray(p.weights) && p.weights.length > 0 ? p.weights : ['250g', '500g', '1kg'];
      for (const w of weights) {
        const variantPrice = Number(p.weightPrices?.[w] ?? p.price);
        const variantStock = Number(p.variantStock?.[w] ?? p.stock ?? 50);
        const sku = `AHF-${p.id.toUpperCase()}-${String(w).toUpperCase()}`;
        await conn.execute(
          `INSERT IGNORE INTO product_variants (product_id, variant_name, price, stock_quantity, sku, is_active)
           VALUES (?, ?, ?, ?, ?, TRUE)`,
          [p.id, w, variantPrice, variantStock, sku]
        );
      }
    }
  } catch (err) {
    catalogSyncedToDb = false;
    console.warn('MySQL catalog sync warning:', err.message);
  }
};

const isRemoteDbConfigured = () => Boolean(
  process.env.DATABASE_URL ||
  process.env.MYSQL_PUBLIC_URL ||
  process.env.MYSQL_URL ||
  (process.env.DB_HOST && process.env.DB_HOST !== 'localhost' && process.env.DB_HOST !== '127.0.0.1')
);

const buildPoolConfig = () => {
  const sslOption = process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : undefined;
  const connectionUrl = process.env.DATABASE_URL || process.env.MYSQL_PUBLIC_URL || process.env.MYSQL_URL;
  const timeoutMs = isRemoteDbConfigured() ? 15000 : 2000;

  if (connectionUrl) {
    return {
      uri: connectionUrl,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      connectTimeout: timeoutMs,
      enableKeepAlive: true,
      ...(sslOption ? { ssl: sslOption } : {})
    };
  }

  return {
    host: process.env.DB_HOST || process.env.MYSQLHOST || 'localhost',
    port: Number(process.env.DB_PORT || process.env.MYSQLPORT || 3306),
    user: process.env.DB_USER || process.env.MYSQLUSER || 'root',
    password: process.env.DB_PASSWORD || process.env.MYSQLPASSWORD || '',
    database: process.env.DB_NAME || process.env.MYSQLDATABASE || 'anu_home_foods',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    connectTimeout: timeoutMs,
    enableKeepAlive: true,
    ...(sslOption ? { ssl: sslOption } : {})
  };
};

const initDbPool = async () => {
  let pool = null;
  lastAttemptAt = Date.now();
  try {
    pool = mysql.createPool(buildPoolConfig());
    const conn = await pool.getConnection();
    dbPool = pool;
    lastLoggedReason = null;
    console.log('✅ MySQL Database Connected successfully');

    if (!cartSchemaChecked || !orderSchemaChecked || !notificationSchemaChecked || !inventorySchemaChecked || !paymentSchemaChecked || !reviewSchemaChecked || !analyticsSchemaChecked) {
      cartSchemaChecked = true;
      orderSchemaChecked = true;
      notificationSchemaChecked = true;
      inventorySchemaChecked = true;
      paymentSchemaChecked = true;
      reviewSchemaChecked = true;
      analyticsSchemaChecked = true;
      try {
        await conn.execute(
          `CREATE TABLE IF NOT EXISTS store_settings (
             setting_key VARCHAR(50) PRIMARY KEY,
             setting_value VARCHAR(100) NOT NULL,
             updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
           )`
        ).catch(() => {});
        await conn.execute(
          `INSERT IGNORE INTO store_settings (setting_key, setting_value) VALUES ('low_stock_threshold', '5')`
        ).catch(() => {});
        await conn.execute(
          `CREATE TABLE IF NOT EXISTS reviews (
             id INT AUTO_INCREMENT PRIMARY KEY,
             user_id INT NOT NULL,
             product_id VARCHAR(50) NOT NULL,
             order_id VARCHAR(50) NOT NULL,
             rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5),
             review_text TEXT NOT NULL,
             is_approved BOOLEAN DEFAULT TRUE,
             created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
             updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
             UNIQUE KEY unique_order_product_review (user_id, product_id, order_id),
             INDEX idx_reviews_product_approved (product_id, is_approved),
             FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
             FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
             FOREIGN KEY (order_id) REFERENCES orders(order_id) ON DELETE CASCADE
           )`
        ).catch(() => {});
        // Fast metadata check via INFORMATION_SCHEMA so warm/existing schemas avoid 5+ cold-start ALTER queries
        const [cols] = await conn.execute(
          `SELECT TABLE_NAME, COLUMN_NAME, COLUMN_TYPE
           FROM INFORMATION_SCHEMA.COLUMNS
           WHERE TABLE_SCHEMA = DATABASE()
             AND ((TABLE_NAME = 'cart_items' AND COLUMN_NAME = 'selected_weight')
               OR (TABLE_NAME = 'orders' AND COLUMN_NAME IN ('order_status', 'idempotency_key', 'delivery_zone', 'delivery_pincode', 'estimated_delivery_hours'))
               OR (TABLE_NAME = 'notifications' AND COLUMN_NAME = 'event_key')
               OR (TABLE_NAME = 'payments' AND COLUMN_NAME IN ('status', 'last_webhook_event_id')))`
        );
        const hasCartWeight = cols.some(c => c.TABLE_NAME === 'cart_items' && c.COLUMN_NAME === 'selected_weight');
        const orderStatusCol = cols.find(c => c.TABLE_NAME === 'orders' && c.COLUMN_NAME === 'order_status');
        const hasIdemCol = cols.some(c => c.TABLE_NAME === 'orders' && c.COLUMN_NAME === 'idempotency_key');
        const hasDeliveryZone = cols.some(c => c.TABLE_NAME === 'orders' && c.COLUMN_NAME === 'delivery_zone');
        const hasDeliveryPin = cols.some(c => c.TABLE_NAME === 'orders' && c.COLUMN_NAME === 'delivery_pincode');
        const hasEstHours = cols.some(c => c.TABLE_NAME === 'orders' && c.COLUMN_NAME === 'estimated_delivery_hours');
        const hasNotifEventKey = cols.some(c => c.TABLE_NAME === 'notifications' && c.COLUMN_NAME === 'event_key');
        const payStatusCol = cols.find(c => c.TABLE_NAME === 'payments' && c.COLUMN_NAME === 'status');
        const hasWebhookEventId = cols.some(c => c.TABLE_NAME === 'payments' && c.COLUMN_NAME === 'last_webhook_event_id');

        if (!hasCartWeight) {
          await conn.execute(`ALTER TABLE cart_items ADD COLUMN selected_weight VARCHAR(20) DEFAULT '500g'`).catch(() => {});
        }
        if (orderStatusCol && !String(orderStatusCol.COLUMN_TYPE || '').includes('PENDING_APPROVAL')) {
          await conn.execute(
            `ALTER TABLE orders MODIFY COLUMN order_status ENUM('PENDING_APPROVAL', 'PLACED', 'ACCEPTED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED') DEFAULT 'PENDING_APPROVAL'`
          ).catch(() => {});
          await conn.execute(`UPDATE orders SET order_status = 'PENDING_APPROVAL' WHERE order_status = 'PLACED'`).catch(() => {});
          await conn.execute(
            `ALTER TABLE orders MODIFY COLUMN order_status ENUM('PENDING_APPROVAL', 'ACCEPTED', 'PREPARING', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED') DEFAULT 'PENDING_APPROVAL'`
          ).catch(() => {});
        }
        if (!hasIdemCol) {
          await conn.execute(`ALTER TABLE orders ADD COLUMN idempotency_key VARCHAR(120) DEFAULT NULL`).catch(() => {});
          await conn.execute(`ALTER TABLE orders ADD UNIQUE KEY unique_user_idempotency (user_id, idempotency_key)`).catch(() => {});
        }
        if (!hasDeliveryZone) {
          await conn.execute(`ALTER TABLE orders ADD COLUMN delivery_zone VARCHAR(100) DEFAULT NULL`).catch(() => {});
        }
        if (!hasDeliveryPin) {
          await conn.execute(`ALTER TABLE orders ADD COLUMN delivery_pincode VARCHAR(20) DEFAULT NULL`).catch(() => {});
        }
        if (!hasEstHours) {
          await conn.execute(`ALTER TABLE orders ADD COLUMN estimated_delivery_hours INT DEFAULT 48`).catch(() => {});
        }
        if (!hasNotifEventKey) {
          await conn.execute(`ALTER TABLE notifications ADD COLUMN event_key VARCHAR(120) NULL UNIQUE`).catch(() => {});
        }
        if (payStatusCol && !String(payStatusCol.COLUMN_TYPE || '').includes('PENDING')) {
          await conn.execute(
            `ALTER TABLE payments MODIFY COLUMN status ENUM('PENDING', 'CREATED', 'PROCESSING', 'SUCCESS', 'FAILED', 'REFUNDED') DEFAULT 'PENDING'`
          ).catch(() => {});
        }
        if (!hasWebhookEventId) {
          await conn.execute(`ALTER TABLE payments ADD COLUMN last_webhook_event_id VARCHAR(120) UNIQUE`).catch(() => {});
        }
        // Ensure analytics query performance indexes exist on existing DBs
        const [idxRows] = await conn.execute(
          `SELECT TABLE_NAME, INDEX_NAME
           FROM INFORMATION_SCHEMA.STATISTICS
           WHERE TABLE_SCHEMA = DATABASE()
             AND ((TABLE_NAME = 'orders' AND INDEX_NAME IN ('idx_order_created_at', 'idx_order_payment_method_created'))
               OR (TABLE_NAME = 'order_items' AND INDEX_NAME IN ('idx_order_items_order', 'idx_order_items_product', 'idx_order_items_variant'))
               OR (TABLE_NAME = 'payments' AND INDEX_NAME = 'idx_payment_status_created'))`
        );
        const hasIdx = (tbl, idx) => idxRows.some(r => r.TABLE_NAME === tbl && r.INDEX_NAME === idx);
        if (!hasIdx('orders', 'idx_order_created_at')) {
          await conn.execute(`CREATE INDEX idx_order_created_at ON orders (created_at)`).catch(() => {});
        }
        if (!hasIdx('orders', 'idx_order_payment_method_created')) {
          await conn.execute(`CREATE INDEX idx_order_payment_method_created ON orders (payment_method, created_at)`).catch(() => {});
        }
        if (!hasIdx('order_items', 'idx_order_items_order')) {
          await conn.execute(`CREATE INDEX idx_order_items_order ON order_items (order_id)`).catch(() => {});
        }
        if (!hasIdx('order_items', 'idx_order_items_product')) {
          await conn.execute(`CREATE INDEX idx_order_items_product ON order_items (product_id)`).catch(() => {});
        }
        if (!hasIdx('order_items', 'idx_order_items_variant')) {
          await conn.execute(`CREATE INDEX idx_order_items_variant ON order_items (variant_id)`).catch(() => {});
        }
        if (!hasIdx('payments', 'idx_payment_status_created')) {
          await conn.execute(`CREATE INDEX idx_payment_status_created ON payments (status, created_at)`).catch(() => {});
        }
      } catch {
        // schema migration check already completed or handled manually
      }
    }
    await syncCatalogToDb(conn);
    conn.release();
  } catch (err) {
    dbPool = null;
    if (pool) {
      await pool.end().catch(() => { });
    }
    const reason = err?.message || err?.code || 'connection refused';
    if (reason !== lastLoggedReason) {
      lastLoggedReason = reason;
      console.log(`ℹ️ MySQL unavailable (${reason}) — using in-memory fallback store.`);
    }
  }
  return dbPool;
};

dbInitPromise = initDbPool().finally(() => {
  dbInitPromise = null;
});

export const ensureDb = async () => {
  if (dbPool) return dbPool;
  if (dbInitPromise) {
    await dbInitPromise;
    if (dbPool) return dbPool;
  }
  // Retry remote cloud DB after 5s cooldown if cold-start handshake timed out
  if (!dbPool && isRemoteDbConfigured() && Date.now() - lastAttemptAt > 5000) {
    dbInitPromise = initDbPool().finally(() => {
      dbInitPromise = null;
    });
    await dbInitPromise;
  }
  return dbPool;
};

export const getDb = () => dbPool;

// =======================================================
// 1. Users & Authentication Repository
// =======================================================
export const sanitizeUser = (user) => {
  if (!user) return null;
  return {
    id: user.id,
    name: user.name || user.full_name || user.email.split('@')[0],
    email: user.email,
    phone: user.phone || null,
    role: user.role || 'CUSTOMER',
    is_active: user.is_active !== undefined ? Boolean(Number(user.is_active)) : true,
    last_login_at: user.last_login_at || null,
    created_at: user.created_at || user.createdAt || new Date().toISOString()
  };
};

export const findUserByEmail = async (email) => {
  const normalizedEmail = email ? email.trim().toLowerCase() : '';
  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(`SELECT * FROM users WHERE LOWER(email) = ?`, [normalizedEmail]);
      if (rows.length > 0) return rows[0];
    } catch (err) {
      console.warn('MySQL findUserByEmail error:', err.message);
    }
  }
  return USERS_DB.find(u => u.email.toLowerCase() === normalizedEmail);
};

export const findUserById = async (id) => {
  const numericId = Number(id);
  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(`SELECT * FROM users WHERE id = ?`, [numericId]);
      if (rows.length > 0) return rows[0];
    } catch (err) {
      console.warn('MySQL findUserById error:', err.message);
    }
  }
  return USERS_DB.find(u => Number(u.id) === numericId);
};

export const createUserInDb = async (userData) => {
  const normalizedEmail = userData.email.trim().toLowerCase();
  const newUserRecord = {
    name: userData.name,
    email: normalizedEmail,
    password_hash: userData.password_hash,
    phone: userData.phone || null,
    role: userData.role || 'CUSTOMER',
    is_active: true,
    last_login_at: null,
    created_at: new Date().toISOString()
  };

  if (await ensureDb()) {
    try {
      const [res] = await dbPool.execute(
        `INSERT INTO users (name, email, password_hash, phone, role, is_active) VALUES (?, ?, ?, ?, ?, TRUE)`,
        [newUserRecord.name, newUserRecord.email, newUserRecord.password_hash, newUserRecord.phone, newUserRecord.role]
      );
      return { id: res.insertId, ...newUserRecord };
    } catch (err) {
      if (err && err.code === 'ER_DUP_ENTRY') {
        throw err;
      }
      console.warn('MySQL createUser error:', err.message);
    }
  }

  const newUser = { id: USERS_DB.length + 1, ...newUserRecord };
  USERS_DB.push(newUser);
  return newUser;
};

export const updateLastLogin = async (userId) => {
  const now = new Date().toISOString();
  if (await ensureDb()) {
    try {
      await dbPool.execute(`UPDATE users SET last_login_at = NOW() WHERE id = ?`, [userId]);
    } catch (err) {
      console.warn('MySQL updateLastLogin error:', err.message);
    }
  }

  const user = USERS_DB.find(u => Number(u.id) === Number(userId));
  if (user) {
    user.last_login_at = now;
  }
};

export const updateUserProfile = async (userId, { name, phone }) => {
  if (await ensureDb()) {
    try {
      await dbPool.execute(`UPDATE users SET name = ?, phone = ? WHERE id = ?`, [name, phone || null, userId]);
      const [rows] = await dbPool.execute(`SELECT * FROM users WHERE id = ?`, [userId]);
      if (rows.length > 0) return rows[0];
    } catch (err) {
      console.warn('MySQL updateUserProfile error:', err.message);
    }
  }

  const user = USERS_DB.find(u => Number(u.id) === Number(userId));
  if (user) {
    if (name) user.name = name;
    if (phone !== undefined) user.phone = phone;
  }
  return user;
};

export const updateUserStatus = async (userId, isActive) => {
  const activeVal = isActive ? 1 : 0;
  if (await ensureDb()) {
    try {
      await dbPool.execute(`UPDATE users SET is_active = ? WHERE id = ?`, [activeVal, userId]);
      const [rows] = await dbPool.execute(`SELECT * FROM users WHERE id = ?`, [userId]);
      if (rows.length > 0) return rows[0];
    } catch (err) {
      console.warn('MySQL updateUserStatus error:', err.message);
    }
  }

  const user = USERS_DB.find(u => Number(u.id) === Number(userId));
  if (user) {
    user.is_active = Boolean(isActive);
  }
  return user;
};

export const getAllUsersFromDb = async () => {
  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(`SELECT * FROM users ORDER BY created_at DESC`);
      return rows.map(sanitizeUser);
    } catch (err) {
      console.warn('MySQL getAllUsers error:', err.message);
    }
  }
  return USERS_DB.map(sanitizeUser);
};

// =======================================================
// 2. Products & Variants Repository
// =======================================================
// =======================================================
// 2. Products Repository (Catalog Read + Inventory Helpers)
// =======================================================
export const computeStockStatus = (stockQuantity, threshold = 5) => {
  const qty = Number(stockQuantity ?? 0);
  const limit = Number.isFinite(Number(threshold)) ? Number(threshold) : 5;
  if (qty <= 0) return 'OUT_OF_STOCK';
  if (qty <= limit) return 'LOW_STOCK';
  return 'IN_STOCK';
};

export const formatStockLabel = (stockStatus) => {
  if (stockStatus === 'OUT_OF_STOCK') return 'Out of Stock';
  if (stockStatus === 'LOW_STOCK') return 'Low Stock';
  return 'In Stock';
};

export const getLowStockThresholdFromDb = async () => {
  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(
        `SELECT setting_value FROM store_settings WHERE setting_key = 'low_stock_threshold'`
      );
      if (rows[0]) {
        const parsed = Number(rows[0].setting_value);
        if (Number.isInteger(parsed) && parsed >= 0) {
          INVENTORY_SETTINGS_DB.low_stock_threshold = parsed;
          return parsed;
        }
      }
    } catch (err) {
      console.warn('MySQL getLowStockThreshold error:', err.message);
    }
  }
  return Number(INVENTORY_SETTINGS_DB.low_stock_threshold ?? 5);
};

export const updateLowStockThresholdInDb = async (rawThreshold) => {
  const num = Number(rawThreshold);
  if (!Number.isInteger(num) || num < 0 || num > 1000) {
    throw new AdminValidationError(
      'Low-stock threshold must be an integer between 0 and 1000.',
      400,
      'INVALID_THRESHOLD'
    );
  }
  if (await ensureDb()) {
    try {
      await dbPool.execute(
        `INSERT INTO store_settings (setting_key, setting_value)
         VALUES ('low_stock_threshold', ?)
         ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
        [String(num)]
      );
    } catch (err) {
      console.warn('MySQL updateLowStockThreshold error:', err.message);
    }
  }
  INVENTORY_SETTINGS_DB.low_stock_threshold = num;
  return num;
};

const syncInMemoryProductVariantStock = (product) => {
  if (!product) return {};
  const weights = Array.isArray(product.weights) && product.weights.length > 0
    ? product.weights
    : ['250g', '500g', '1kg'];

  // Honor direct mutations to product.stock by external tests
  if (
    product.variantStock &&
    product._synced500Stock !== undefined &&
    Number(product.stock) !== Number(product._synced500Stock)
  ) {
    const newBase = Number(product.stock ?? 0);
    if (product.variantStock['500g'] !== undefined) {
      product.variantStock['500g'] = newBase;
    } else if (weights[0]) {
      product.variantStock[weights[0]] = newBase;
    }
    product._synced500Stock = newBase;
  }

  const resolvedMap = {};
  for (const w of weights) {
    resolvedMap[w] = Number(product.variantStock?.[w] ?? product.stock ?? 0);
  }
  return resolvedMap;
};

const adjustInMemoryProductVariantStock = (product, weightName, delta) => {
  if (!product) return;
  const weights = Array.isArray(product.weights) && product.weights.length > 0
    ? product.weights
    : ['250g', '500g', '1kg'];
  const currentMap = syncInMemoryProductVariantStock(product);
  product.variantStock = { ...currentMap };
  const targetWeight = product.variantStock[weightName] !== undefined ? weightName : weights[0];
  product.variantStock[targetWeight] = Math.max(0, Number(product.variantStock[targetWeight] ?? 0) + Number(delta));

  const primaryWeight = product.variantStock['500g'] !== undefined ? '500g' : weights[0];
  if (primaryWeight) {
    product.stock = Number(product.variantStock[primaryWeight] ?? 0);
    product._synced500Stock = product.stock;
  }
};

const enrichVariantStockView = (variant, threshold, includeStockNumbers = false) => {
  const qty = Number(variant.stock_quantity ?? 0);
  const stockStatus = computeStockStatus(qty, threshold);
  const baseVariant = {
    id: variant.id,
    product_id: variant.product_id,
    variant_name: variant.variant_name,
    price: Number(variant.price),
    ...(variant.sku !== undefined ? { sku: variant.sku } : {}),
    is_active: variant.is_active !== undefined ? Boolean(Number(variant.is_active)) : true,
    stockStatus,
    stockLabel: formatStockLabel(stockStatus),
    inStock: stockStatus !== 'OUT_OF_STOCK'
  };
  if (includeStockNumbers) {
    baseVariant.stock_quantity = qty;
  }
  return baseVariant;
};

const summarizeProductStockStatus = (variants = [], productIsActive = true) => {
  if (!productIsActive) return 'OUT_OF_STOCK';
  const activeVariants = variants.filter(v => v.is_active !== false);
  if (activeVariants.length === 0) return 'OUT_OF_STOCK';
  const availableVariants = activeVariants.filter(v => v.stockStatus !== 'OUT_OF_STOCK');
  if (availableVariants.length === 0) return 'OUT_OF_STOCK';
  const defaultVariant =
    availableVariants.find(v => String(v.variant_name).toLowerCase() === '500g') ||
    availableVariants[0];
  return defaultVariant.stockStatus;
};

const mapDbProductWithVariants = (dbRow, base, variants = [], threshold = 5, includeStockNumbers = false) => {
  const weightPrices = { ...(base?.weightPrices || {}) };
  for (const v of variants) {
    weightPrices[v.variant_name] = Number(v.price);
  }
  const enrichedVariants = variants.map(v => enrichVariantStockView(v, threshold, includeStockNumbers));
  const default500 = variants.find(v => String(v.variant_name).toLowerCase() === '500g') || variants[0];
  const isActive = dbRow.is_active !== undefined ? Boolean(Number(dbRow.is_active)) : (base?.is_active !== false);
  const productStockStatus = enrichedVariants.length > 0
    ? summarizeProductStockStatus(enrichedVariants, isActive)
    : computeStockStatus(Number(dbRow.stock ?? base?.stock ?? 0), threshold);

  const mapped = {
    ...(base || {}),
    id: dbRow.id,
    name: dbRow.name || base?.name,
    category: dbRow.category || base?.category || 'veg-pickles',
    categoryName: base?.categoryName || (dbRow.category === 'non-veg-pickles' ? 'Non-Veg Pickles' : 'Veg Pickles'),
    subcategory: base?.subcategory || 'traditional-pickles',
    price: default500 ? Number(default500.price) : Number(dbRow.base_price ?? base?.price ?? 0),
    oldPrice: dbRow.old_price !== null && dbRow.old_price !== undefined ? Number(dbRow.old_price) : (base?.oldPrice ?? null),
    discount: dbRow.discount !== undefined ? dbRow.discount : (base?.discount ?? null),
    rating: dbRow.rating !== undefined && dbRow.rating !== null ? Number(dbRow.rating) : (base?.rating ?? 5.0),
    reviewsCount: dbRow.reviews_count !== undefined && dbRow.reviews_count !== null ? Number(dbRow.reviews_count) : (base?.reviewsCount ?? 0),
    image: dbRow.image_url || base?.image || '/images/mango_pickle.png',
    weights: enrichedVariants.length > 0 ? enrichedVariants.map(v => v.variant_name) : (base?.weights || ['250g', '500g', '1kg']),
    weightPrices,
    isVeg: dbRow.is_veg !== undefined ? Boolean(Number(dbRow.is_veg)) : (base?.isVeg ?? true),
    isBestSeller: dbRow.is_bestseller !== undefined ? Boolean(Number(dbRow.is_bestseller)) : (base?.isBestSeller ?? false),
    is_active: isActive,
    stockStatus: productStockStatus,
    stockLabel: formatStockLabel(productStockStatus),
    inStock: productStockStatus !== 'OUT_OF_STOCK',
    shortDescription: dbRow.short_description ?? base?.shortDescription ?? '',
    description: dbRow.description ?? base?.description ?? '',
    ingredients: dbRow.ingredients ?? base?.ingredients ?? '',
    storageInstructions: dbRow.storage_info ?? base?.storageInstructions ?? '',
    shippingInfo: dbRow.shipping_info ?? base?.shippingInfo ?? '',
    variants: enrichedVariants
  };

  if (includeStockNumbers) {
    mapped.stock = default500 ? Number(default500.stock_quantity) : Number(base?.stock ?? 0);
  } else {
    delete mapped.stock;
    delete mapped.variantStock;
    delete mapped._synced500Stock;
  }
  return mapped;
};

export const getAllProductsFromDb = async ({ includeInactive = false, includeStockNumbers = false } = {}) => {
  const threshold = await getLowStockThresholdFromDb();

  if (await ensureDb()) {
    try {
      const productQuery = includeInactive
        ? `SELECT * FROM products ORDER BY created_at DESC, id ASC`
        : `SELECT * FROM products WHERE is_active = TRUE`;
      const variantQuery = includeInactive
        ? `SELECT id, product_id, variant_name, price, stock_quantity, sku, is_active FROM product_variants ORDER BY id ASC`
        : `SELECT id, product_id, variant_name, price, stock_quantity, sku, is_active FROM product_variants WHERE is_active = TRUE ORDER BY id ASC`;

      const [dbProducts] = await dbPool.execute(productQuery);
      const [dbVariants] = await dbPool.execute(variantQuery);
      let approvedReviewStats = new Map();
      try {
        const [revStats] = await dbPool.execute(
          `SELECT product_id, ROUND(AVG(rating), 1) AS avg_rating, COUNT(*) AS review_count
           FROM reviews
           WHERE is_approved = TRUE
           GROUP BY product_id`
        );
        approvedReviewStats = new Map(
          revStats.map(r => [
            r.product_id,
            { rating: Number(r.avg_rating || 0), reviewsCount: Number(r.review_count || 0) }
          ])
        );
      } catch {
        // Ignore if reviews table is unavailable during early startup
      }

      const variantsByProduct = new Map();
      for (const v of dbVariants) {
        const list = variantsByProduct.get(v.product_id) || [];
        list.push({
          id: Number(v.id),
          product_id: v.product_id,
          variant_name: v.variant_name,
          price: Number(v.price),
          stock_quantity: Number(v.stock_quantity ?? 0),
          sku: v.sku || null,
          is_active: Boolean(Number(v.is_active))
        });
        variantsByProduct.set(v.product_id, list);
      }

      const baseMap = new Map(PRODUCTS_DB.map(p => [p.id, p]));
      const dbProductMap = new Map(dbProducts.map(p => [p.id, p]));
      const merged = [];
      const seenIds = new Set();

      // Keep canonical catalog order first, then append newly created admin products
      for (const base of PRODUCTS_DB) {
        const dbRow = dbProductMap.get(base.id);
        if (!dbRow) continue;
        seenIds.add(base.id);
        merged.push(
          mapDbProductWithVariants(dbRow, base, variantsByProduct.get(base.id) || [], threshold, includeStockNumbers)
        );
      }

      for (const dbRow of dbProducts) {
        if (seenIds.has(dbRow.id)) continue;
        merged.push(
          mapDbProductWithVariants(
            dbRow,
            baseMap.get(dbRow.id),
            variantsByProduct.get(dbRow.id) || [],
            threshold,
            includeStockNumbers
          )
        );
      }

      if (merged.length > 0 || includeInactive) {
        return merged.map(item => {
          const revStat = approvedReviewStats.get(item.id);
          return revStat
            ? { ...item, rating: revStat.rating, reviewsCount: revStat.reviewsCount }
            : item;
        });
      }
    } catch (err) {
      console.warn('MySQL getAllProducts error:', err.message);
    }
  }

  return PRODUCTS_DB
    .filter(p => includeInactive || p.is_active !== false)
    .map(p => {
      const isActive = p.is_active !== false;
      const rawVariants = getInMemoryVariantsForProduct(p, { includeInactive });
      const enrichedVariants = rawVariants.map(v => enrichVariantStockView(v, threshold, includeStockNumbers));
      const productStockStatus = summarizeProductStockStatus(enrichedVariants, isActive);
      const approvedReviews = REVIEWS_DB.filter(r => r.product_id === p.id && Boolean(r.is_approved));
      const hasLiveReviews = approvedReviews.length > 0;
      const liveAvg = hasLiveReviews
        ? Number((approvedReviews.reduce((sum, r) => sum + Number(r.rating), 0) / approvedReviews.length).toFixed(1))
        : p.rating;
      const liveCount = hasLiveReviews ? approvedReviews.length : p.reviewsCount;
      const item = {
        ...p,
        rating: liveAvg,
        reviewsCount: liveCount,
        is_active: isActive,
        stockStatus: productStockStatus,
        stockLabel: formatStockLabel(productStockStatus),
        inStock: productStockStatus !== 'OUT_OF_STOCK',
        variants: enrichedVariants
      };
      if (!includeStockNumbers) {
        delete item.stock;
        delete item.variantStock;
        delete item._synced500Stock;
      }
      return item;
    });
};

export const getProductByIdFromDb = async (id, options = {}) => {
  const products = await getAllProductsFromDb(options);
  return products.find(p => p.id === id) || null;
};

// =======================================================
// 3. Persistent Carts Repository & Server-Side Validation
// =======================================================
export class CartValidationError extends Error {
  constructor(message, status = 400, code = 'CART_VALIDATION_ERROR', extra = {}) {
    super(message);
    this.name = 'CartValidationError';
    this.status = status;
    this.code = code;
    Object.assign(this, extra);
  }
}

let nextInMemoryCartItemId = 1;

export const getInMemoryVariantsForProduct = (product, { includeInactive = true } = {}) => {
  if (!product) return [];
  const productIndex = Math.max(0, PRODUCTS_DB.findIndex(p => p.id === product.id));
  const weights = Array.isArray(product.weights) && product.weights.length > 0
    ? product.weights
    : ['250g', '500g', '1kg'];
  const stockMap = syncInMemoryProductVariantStock(product);

  const mapped = weights.map((weight, weightIndex) => ({
    id: (productIndex + 1) * 100 + (weightIndex + 1),
    product_id: product.id,
    variant_name: weight,
    price: Number(product.weightPrices?.[weight] ?? product.price ?? 0),
    stock_quantity: Number(stockMap[weight] ?? product.stock ?? 0),
    is_active: product.disabledVariants?.includes(weight) ? false : (product.is_active !== false)
  }));

  return includeInactive ? mapped : mapped.filter(v => v.is_active !== false);
};

const parseStrictQuantity = (rawQuantity) => {
  const num = typeof rawQuantity === 'string' && rawQuantity.trim() !== ''
    ? Number(rawQuantity)
    : rawQuantity;
  if (typeof num !== 'number' || !Number.isFinite(num) || !Number.isInteger(num) || num < 1) {
    throw new CartValidationError('Quantity must be a positive integer.', 400, 'INVALID_QUANTITY');
  }
  if (num > 99) {
    throw new CartValidationError('Maximum quantity per item is 99.', 400, 'MAX_QUANTITY_EXCEEDED');
  }
  return num;
};

export const resolveProductAndVariant = async ({ productId, variantId = null, selectedWeight = null }) => {
  const normalizedProductId = typeof productId === 'string' ? productId.trim() : '';
  if (!normalizedProductId) {
    throw new CartValidationError('Product ID is required.', 400, 'INVALID_PRODUCT_ID');
  }

  const hasVariantId = variantId !== undefined && variantId !== null && variantId !== '';
  const numericVariantId = hasVariantId ? Number(variantId) : null;
  if (hasVariantId && (!Number.isInteger(numericVariantId) || numericVariantId <= 0)) {
    throw new CartValidationError('Invalid variant ID.', 400, 'INVALID_VARIANT_ID');
  }

  const normalizedWeight = typeof selectedWeight === 'string' && selectedWeight.trim()
    ? selectedWeight.trim()
    : null;

  if (await ensureDb()) {
    try {
      const [products] = await dbPool.execute(`SELECT * FROM products WHERE id = ?`, [normalizedProductId]);
      const product = products[0];
      if (!product) {
        throw new CartValidationError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
      }
      if (!Boolean(Number(product.is_active))) {
        throw new CartValidationError('This product is currently unavailable.', 400, 'PRODUCT_INACTIVE');
      }

      let variant = null;
      if (numericVariantId !== null) {
        const [variants] = await dbPool.execute(`SELECT * FROM product_variants WHERE id = ?`, [numericVariantId]);
        variant = variants[0];
        if (!variant) {
          throw new CartValidationError('Product variant not found.', 404, 'VARIANT_NOT_FOUND');
        }
        if (variant.product_id !== product.id) {
          throw new CartValidationError('Selected variant does not belong to this product.', 400, 'VARIANT_MISMATCH');
        }
      } else {
        const [productVariants] = await dbPool.execute(
          `SELECT * FROM product_variants WHERE product_id = ? ORDER BY id ASC`,
          [product.id]
        );
        if (productVariants.length === 0) {
          throw new CartValidationError('No variants found for this product.', 404, 'VARIANT_NOT_FOUND');
        }
        const targetWeight = normalizedWeight || '500g';
        variant = productVariants.find(
          v => String(v.variant_name).toLowerCase() === targetWeight.toLowerCase()
        );
        if (!variant && normalizedWeight) {
          throw new CartValidationError(
            `Weight variant "${normalizedWeight}" does not exist for this product.`,
            400,
            'VARIANT_NOT_FOUND'
          );
        }
        if (!variant) {
          variant = productVariants[0];
        }
      }

      if (!Boolean(Number(variant.is_active))) {
        throw new CartValidationError('Selected weight variant is currently unavailable.', 400, 'VARIANT_INACTIVE');
      }

      const unitPrice = Number(variant.price);
      const stockQuantity = Number(variant.stock_quantity ?? 0);
      if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
        throw new CartValidationError('Product price configuration is invalid.', 500, 'INVALID_PRICE');
      }

      return {
        product: {
          id: product.id,
          name: product.name,
          image: product.image_url,
          category: product.category
        },
        variant: {
          id: Number(variant.id),
          product_id: variant.product_id,
          variant_name: variant.variant_name,
          price: unitPrice,
          stock_quantity: stockQuantity
        },
        unitPrice,
        stockQuantity,
        selectedWeight: variant.variant_name
      };
    } catch (err) {
      if (err instanceof CartValidationError) throw err;
      console.warn('MySQL resolveProductAndVariant error:', err.message);
    }
  }

  // In-memory catalog resolution
  const product = PRODUCTS_DB.find(p => p.id === normalizedProductId);
  if (!product) {
    throw new CartValidationError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
  }
  if (product.is_active === false || product.isActive === false) {
    throw new CartValidationError('This product is currently unavailable.', 400, 'PRODUCT_INACTIVE');
  }

  let variant = null;
  if (numericVariantId !== null) {
    for (const p of PRODUCTS_DB) {
      const match = getInMemoryVariantsForProduct(p).find(v => v.id === numericVariantId);
      if (match) {
        variant = match;
        break;
      }
    }
    if (!variant) {
      throw new CartValidationError('Product variant not found.', 404, 'VARIANT_NOT_FOUND');
    }
    if (variant.product_id !== product.id) {
      throw new CartValidationError('Selected variant does not belong to this product.', 400, 'VARIANT_MISMATCH');
    }
  } else {
    const variants = getInMemoryVariantsForProduct(product);
    const targetWeight = normalizedWeight || '500g';
    variant = variants.find(v => String(v.variant_name).toLowerCase() === targetWeight.toLowerCase());
    if (!variant && normalizedWeight) {
      throw new CartValidationError(
        `Weight variant "${normalizedWeight}" does not exist for this product.`,
        400,
        'VARIANT_NOT_FOUND'
      );
    }
    if (!variant) {
      variant = variants[0];
    }
  }

  if (!variant.is_active) {
    throw new CartValidationError('Selected weight variant is currently unavailable.', 400, 'VARIANT_INACTIVE');
  }

  const unitPrice = Number(variant.price);
  const stockQuantity = Number(variant.stock_quantity ?? 0);
  if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
    throw new CartValidationError('Product price configuration is invalid.', 500, 'INVALID_PRICE');
  }

  return {
    product: {
      id: product.id,
      name: product.name,
      image: product.image,
      category: product.category
    },
    variant,
    unitPrice,
    stockQuantity,
    selectedWeight: variant.variant_name
  };
};

const formatCartItemRecord = (record, threshold = 5) => {
  const unitPrice = Number(record.unit_price ?? record.unitPrice ?? 0);
  const quantity = Number(record.quantity || 1);
  const stockQty = Number(record.stock_quantity ?? record.stock ?? 0);
  const stockStatus = computeStockStatus(stockQty, threshold);
  return {
    itemId: Number(record.item_id ?? record.itemId ?? record.id),
    id: record.product_id || record.id,
    productId: record.product_id || record.id,
    variantId: record.variant_id !== undefined && record.variant_id !== null ? Number(record.variant_id) : (record.variantId ?? null),
    name: record.product_name || record.name || 'Pickle Item',
    selectedWeight: record.selected_weight || record.selectedWeight || '500g',
    unitPrice,
    lineTotal: Number((unitPrice * quantity).toFixed(2)),
    quantity,
    stockStatus,
    stockLabel: formatStockLabel(stockStatus),
    inStock: stockStatus !== 'OUT_OF_STOCK',
    image: record.image_url || record.image || '/images/mango_pickle.png',
    category: record.category || 'veg-pickles'
  };
};

const getOrCreateActiveMySqlCart = async (numericUserId) => {
  const [carts] = await dbPool.execute(
    `SELECT * FROM carts WHERE user_id = ? AND status = 'ACTIVE'`,
    [numericUserId]
  );
  if (carts[0]) return carts[0];
  try {
    const [res] = await dbPool.execute(
      `INSERT INTO carts (user_id, status) VALUES (?, 'ACTIVE')`,
      [numericUserId]
    );
    return { id: res.insertId, user_id: numericUserId, status: 'ACTIVE' };
  } catch (err) {
    // Handle concurrent creation race via unique_active_cart
    const [retry] = await dbPool.execute(
      `SELECT * FROM carts WHERE user_id = ? AND status = 'ACTIVE'`,
      [numericUserId]
    );
    if (retry[0]) return retry[0];
    throw err;
  }
};

const getOrCreateInMemoryCart = (numericUserId) => {
  let cart = CARTS_DB.find(c => Number(c.user_id) === numericUserId && c.status === 'ACTIVE');
  if (!cart) {
    cart = { id: CARTS_DB.length + 1, user_id: numericUserId, status: 'ACTIVE', items: [] };
    CARTS_DB.push(cart);
  }
  return cart;
};

const formatInMemoryCartItems = (rawItems, threshold = 5) => {
  const formatted = [];
  for (const raw of rawItems) {
    const product = PRODUCTS_DB.find(p => p.id === (raw.product_id || raw.id));
    if (!product || product.is_active === false || product.isActive === false) continue;
    const variants = getInMemoryVariantsForProduct(product);
    const variant = raw.variant_id
      ? variants.find(v => v.id === Number(raw.variant_id))
      : variants.find(v => v.variant_name === (raw.selected_weight || raw.selectedWeight || '500g'));
    if (!variant || !variant.is_active) continue;

    formatted.push(formatCartItemRecord({
      item_id: raw.item_id ?? raw.itemId,
      product_id: product.id,
      variant_id: variant.id,
      product_name: product.name,
      selected_weight: variant.variant_name,
      unit_price: variant.price,
      quantity: raw.quantity,
      stock_quantity: variant.stock_quantity,
      image_url: product.image,
      category: product.category
    }, threshold));
  }
  return formatted;
};

export const getUserActiveCartFromDb = async (userId) => {
  const numericUserId = Number(userId);
  if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
    throw new CartValidationError('Authenticated user is invalid.', 401, 'UNAUTHORIZED');
  }

  const threshold = await getLowStockThresholdFromDb();

  if (await ensureDb()) {
    try {
      const cart = await getOrCreateActiveMySqlCart(numericUserId);
      const [items] = await dbPool.execute(
        `SELECT ci.id AS item_id, ci.cart_id, ci.product_id, ci.variant_id,
                COALESCE(pv.variant_name, ci.selected_weight, '500g') AS selected_weight,
                ci.quantity,
                COALESCE(pv.price, p.base_price, ci.unit_price) AS unit_price,
                COALESCE(pv.stock_quantity, 0) AS stock_quantity,
                p.name AS product_name, p.image_url, p.category
         FROM cart_items ci
         INNER JOIN products p ON ci.product_id = p.id AND p.is_active = TRUE
         LEFT JOIN product_variants pv ON ci.variant_id = pv.id
         WHERE ci.cart_id = ? AND (pv.id IS NULL OR pv.is_active = TRUE)
         ORDER BY ci.created_at ASC, ci.id ASC`,
        [cart.id]
      );
      return items.map(row => formatCartItemRecord(row, threshold));
    } catch (err) {
      console.warn('MySQL getActiveCart error:', err.message);
    }
  }

  const cart = getOrCreateInMemoryCart(numericUserId);
  return formatInMemoryCartItems(cart.items || [], threshold);
};

export const addCartItemInDb = async (userId, { productId, variantId = null, selectedWeight = null, quantity = 1 }) => {
  const numericUserId = Number(userId);
  const qty = parseStrictQuantity(quantity);
  const resolved = await resolveProductAndVariant({ productId, variantId, selectedWeight });

  if (resolved.stockQuantity <= 0) {
    throw new CartValidationError(
      `${resolved.product.name} (${resolved.selectedWeight}) is currently out of stock.`,
      400,
      'INSUFFICIENT_STOCK'
    );
  }

  if (await ensureDb()) {
    try {
      const cart = await getOrCreateActiveMySqlCart(numericUserId);
      const [existingRows] = await dbPool.execute(
        `SELECT * FROM cart_items WHERE cart_id = ? AND product_id = ? AND variant_id = ?`,
        [cart.id, resolved.product.id, resolved.variant.id]
      );

      const existing = existingRows[0];
      const newQuantity = existing ? Number(existing.quantity) + qty : qty;

      if (newQuantity > resolved.stockQuantity) {
        throw new CartValidationError(
          `Insufficient stock for ${resolved.product.name} (${resolved.selectedWeight}). Please reduce quantity.`,
          400,
          'INSUFFICIENT_STOCK'
        );
      }

      if (existing) {
        await dbPool.execute(
          `UPDATE cart_items SET quantity = ?, unit_price = ?, selected_weight = ? WHERE id = ?`,
          [newQuantity, resolved.unitPrice, resolved.selectedWeight, existing.id]
        );
      } else {
        await dbPool.execute(
          `INSERT INTO cart_items (cart_id, product_id, variant_id, selected_weight, quantity, unit_price)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [cart.id, resolved.product.id, resolved.variant.id, resolved.selectedWeight, newQuantity, resolved.unitPrice]
        );
      }

      return await getUserActiveCartFromDb(numericUserId);
    } catch (err) {
      if (err instanceof CartValidationError) throw err;
      console.warn('MySQL addCartItem error:', err.message);
    }
  }

  const cart = getOrCreateInMemoryCart(numericUserId);
  const existing = cart.items.find(
    i => i.product_id === resolved.product.id && Number(i.variant_id) === Number(resolved.variant.id)
  );
  const newQuantity = existing ? Number(existing.quantity) + qty : qty;

  if (newQuantity > resolved.stockQuantity) {
    throw new CartValidationError(
      `Insufficient stock for ${resolved.product.name} (${resolved.selectedWeight}). Please reduce quantity.`,
      400,
      'INSUFFICIENT_STOCK'
    );
  }

  if (existing) {
    existing.quantity = newQuantity;
    existing.unit_price = resolved.unitPrice;
    existing.selected_weight = resolved.selectedWeight;
  } else {
    cart.items.push({
      item_id: nextInMemoryCartItemId++,
      cart_id: cart.id,
      product_id: resolved.product.id,
      variant_id: resolved.variant.id,
      selected_weight: resolved.selectedWeight,
      quantity: newQuantity,
      unit_price: resolved.unitPrice
    });
  }

  return await getUserActiveCartFromDb(numericUserId);
};

export const updateCartItemQuantityInDb = async (userId, itemId, quantity) => {
  const numericUserId = Number(userId);
  const numericItemId = Number(itemId);
  if (!Number.isInteger(numericItemId) || numericItemId <= 0) {
    throw new CartValidationError('Invalid cart item ID.', 400, 'INVALID_CART_ITEM_ID');
  }
  const qty = parseStrictQuantity(quantity);

  if (await ensureDb()) {
    try {
      const cart = await getOrCreateActiveMySqlCart(numericUserId);
      const [rows] = await dbPool.execute(
        `SELECT * FROM cart_items WHERE id = ? AND cart_id = ?`,
        [numericItemId, cart.id]
      );
      const cartItem = rows[0];
      if (!cartItem) {
        throw new CartValidationError('Cart item not found.', 404, 'CART_ITEM_NOT_FOUND');
      }

      const resolved = await resolveProductAndVariant({
        productId: cartItem.product_id,
        variantId: cartItem.variant_id,
        selectedWeight: cartItem.selected_weight
      });

      if (qty > resolved.stockQuantity) {
        throw new CartValidationError(
          `Insufficient stock for ${resolved.product.name} (${resolved.selectedWeight}). Please reduce quantity.`,
          400,
          'INSUFFICIENT_STOCK'
        );
      }

      await dbPool.execute(
        `UPDATE cart_items SET quantity = ?, unit_price = ?, variant_id = ?, selected_weight = ? WHERE id = ? AND cart_id = ?`,
        [qty, resolved.unitPrice, resolved.variant.id, resolved.selectedWeight, numericItemId, cart.id]
      );

      return await getUserActiveCartFromDb(numericUserId);
    } catch (err) {
      if (err instanceof CartValidationError) throw err;
      console.warn('MySQL updateCartItem error:', err.message);
    }
  }

  const cart = getOrCreateInMemoryCart(numericUserId);
  const cartItem = cart.items.find(i => Number(i.item_id) === numericItemId);
  if (!cartItem) {
    throw new CartValidationError('Cart item not found.', 404, 'CART_ITEM_NOT_FOUND');
  }

  const resolved = await resolveProductAndVariant({
    productId: cartItem.product_id,
    variantId: cartItem.variant_id,
    selectedWeight: cartItem.selected_weight
  });

  if (qty > resolved.stockQuantity) {
    throw new CartValidationError(
      `Insufficient stock for ${resolved.product.name} (${resolved.selectedWeight}). Please reduce quantity.`,
      400,
      'INSUFFICIENT_STOCK'
    );
  }

  cartItem.quantity = qty;
  cartItem.unit_price = resolved.unitPrice;
  cartItem.variant_id = resolved.variant.id;
  cartItem.selected_weight = resolved.selectedWeight;

  return await getUserActiveCartFromDb(numericUserId);
};

export const removeCartItemInDb = async (userId, itemId) => {
  const numericUserId = Number(userId);
  const numericItemId = Number(itemId);
  if (!Number.isInteger(numericItemId) || numericItemId <= 0) {
    throw new CartValidationError('Invalid cart item ID.', 400, 'INVALID_CART_ITEM_ID');
  }

  if (await ensureDb()) {
    try {
      const cart = await getOrCreateActiveMySqlCart(numericUserId);
      const [result] = await dbPool.execute(
        `DELETE FROM cart_items WHERE id = ? AND cart_id = ?`,
        [numericItemId, cart.id]
      );
      if (result.affectedRows === 0) {
        throw new CartValidationError('Cart item not found.', 404, 'CART_ITEM_NOT_FOUND');
      }
      return await getUserActiveCartFromDb(numericUserId);
    } catch (err) {
      if (err instanceof CartValidationError) throw err;
      console.warn('MySQL removeCartItem error:', err.message);
    }
  }

  const cart = getOrCreateInMemoryCart(numericUserId);
  const idx = cart.items.findIndex(i => Number(i.item_id) === numericItemId);
  if (idx === -1) {
    throw new CartValidationError('Cart item not found.', 404, 'CART_ITEM_NOT_FOUND');
  }
  cart.items.splice(idx, 1);
  return await getUserActiveCartFromDb(numericUserId);
};

export const saveUserCartToDb = async (userId, items = []) => {
  const numericUserId = Number(userId);
  if (!Array.isArray(items)) {
    throw new CartValidationError('Items must be an array.', 400, 'INVALID_PAYLOAD');
  }

  // Always resolve & merge server-side prices/stock; ignore any client-provided price
  const validatedMap = new Map();
  for (const raw of items) {
    const qty = parseStrictQuantity(raw.quantity ?? 1);
    const resolved = await resolveProductAndVariant({
      productId: raw.productId || raw.product_id || raw.id,
      variantId: raw.variantId || raw.variant_id,
      selectedWeight: raw.selectedWeight || raw.selected_weight
    });
    const key = `${resolved.product.id}__${resolved.variant.id}`;
    const combinedQty = (validatedMap.get(key)?.quantity || 0) + qty;
    if (combinedQty > resolved.stockQuantity) {
      throw new CartValidationError(
        `Insufficient stock for ${resolved.product.name} (${resolved.selectedWeight}). Please reduce quantity.`,
        400,
        'INSUFFICIENT_STOCK'
      );
    }
    validatedMap.set(key, {
      product_id: resolved.product.id,
      variant_id: resolved.variant.id,
      selected_weight: resolved.selectedWeight,
      quantity: combinedQty,
      unit_price: resolved.unitPrice
    });
  }

  const sanitizedItems = Array.from(validatedMap.values());

  if (await ensureDb()) {
    try {
      const cart = await getOrCreateActiveMySqlCart(numericUserId);
      await dbPool.execute(`DELETE FROM cart_items WHERE cart_id = ?`, [cart.id]);
      for (const item of sanitizedItems) {
        await dbPool.execute(
          `INSERT INTO cart_items (cart_id, product_id, variant_id, selected_weight, quantity, unit_price)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [cart.id, item.product_id, item.variant_id, item.selected_weight, item.quantity, item.unit_price]
        );
      }
      return await getUserActiveCartFromDb(numericUserId);
    } catch (err) {
      console.warn('MySQL saveUserCart error:', err.message);
    }
  }

  const cart = getOrCreateInMemoryCart(numericUserId);
  cart.items = sanitizedItems.map(item => ({
    item_id: nextInMemoryCartItemId++,
    cart_id: cart.id,
    ...item
  }));
  return await getUserActiveCartFromDb(numericUserId);
};

export const mergeUserCartInDb = async (userId, guestItems = []) => {
  const numericUserId = Number(userId);
  if (!Array.isArray(guestItems) || guestItems.length === 0) {
    return { items: await getUserActiveCartFromDb(numericUserId), warnings: [] };
  }

  const existingItems = await getUserActiveCartFromDb(numericUserId);
  const warnings = [];
  const existingMap = new Map();
  for (const item of existingItems) {
    const key = `${item.productId}__${item.variantId || item.selectedWeight}`;
    existingMap.set(key, { ...item });
  }

  for (const rawGuest of guestItems) {
    const productId = rawGuest?.productId || rawGuest?.product_id || rawGuest?.id;
    const variantId = rawGuest?.variantId || rawGuest?.variant_id || null;
    const selectedWeight = rawGuest?.selectedWeight || rawGuest?.selected_weight || '500g';

    let requestedQty = Number(rawGuest?.quantity ?? 1);
    if (!Number.isFinite(requestedQty) || !Number.isInteger(requestedQty) || requestedQty < 1) {
      requestedQty = 1;
    }

    try {
      const resolved = await resolveProductAndVariant({ productId, variantId, selectedWeight });
      if (resolved.stockQuantity <= 0) {
        warnings.push(`${resolved.product.name} (${resolved.selectedWeight}) is out of stock and was skipped.`);
        continue;
      }

      const key = `${resolved.product.id}__${resolved.variant.id}`;
      const current = existingMap.get(key);
      const currentQty = current ? Number(current.quantity) : 0;
      const desiredQty = currentQty + requestedQty;
      const clampedQty = Math.min(desiredQty, resolved.stockQuantity, 99);

      if (clampedQty < desiredQty) {
        warnings.push(
          `Adjusted ${resolved.product.name} (${resolved.selectedWeight}) quantity to available stock (${clampedQty}).`
        );
      }

      if (current) {
        await updateCartItemQuantityInDb(numericUserId, current.itemId, clampedQty);
        current.quantity = clampedQty;
      } else {
        const updatedCart = await addCartItemInDb(numericUserId, {
          productId: resolved.product.id,
          variantId: resolved.variant.id,
          selectedWeight: resolved.selectedWeight,
          quantity: clampedQty
        });
        const created = updatedCart.find(
          i => i.productId === resolved.product.id && Number(i.variantId) === Number(resolved.variant.id)
        );
        if (created) existingMap.set(key, { ...created });
      }
    } catch (err) {
      warnings.push(err.message || `Skipped unavailable cart item (${productId || 'unknown'}).`);
    }
  }

  return {
    items: await getUserActiveCartFromDb(numericUserId),
    warnings
  };
};

export const clearUserCartInDb = async (userId) => {
  const numericUserId = Number(userId);
  if (await ensureDb()) {
    try {
      const [carts] = await dbPool.execute(`SELECT * FROM carts WHERE user_id = ? AND status = 'ACTIVE'`, [numericUserId]);
      if (carts.length > 0) {
        await dbPool.execute(`DELETE FROM cart_items WHERE cart_id = ?`, [carts[0].id]);
      }
      return [];
    } catch (err) {
      console.warn('MySQL clearUserCart error:', err.message);
    }
  }

  const cart = CARTS_DB.find(c => Number(c.user_id) === numericUserId && c.status === 'ACTIVE');
  if (cart) {
    cart.items = [];
  }
  return [];
};

export const validateOrderItemsStockAndPrice = async (items = []) => {
  if (!Array.isArray(items) || items.length === 0) {
    throw new CartValidationError('Order must contain at least one item.', 400, 'EMPTY_ORDER_ITEMS');
  }

  const combinedQtyByKey = new Map();
  const resolvedItems = [];

  for (const item of items) {
    const qty = parseStrictQuantity(item.quantity ?? 1);
    const resolved = await resolveProductAndVariant({
      productId: item.productId || item.product_id || item.id,
      variantId: item.variantId || item.variant_id || null,
      selectedWeight: item.selectedWeight || item.selected_weight || '500g'
    });

    const key = `${resolved.product.id}__${resolved.variant.id}`;
    const totalQtyForVariant = (combinedQtyByKey.get(key) || 0) + qty;
    if (totalQtyForVariant > resolved.stockQuantity) {
      throw new CartValidationError(
        `Insufficient stock for ${resolved.product.name} (${resolved.selectedWeight}). Please reduce quantity.`,
        400,
        'INSUFFICIENT_STOCK'
      );
    }
    combinedQtyByKey.set(key, totalQtyForVariant);

    resolvedItems.push({
      productId: resolved.product.id,
      variantId: resolved.variant.id,
      name: resolved.product.name,
      selectedWeight: resolved.selectedWeight,
      quantity: qty,
      unitPrice: resolved.unitPrice,
      lineTotal: Number((resolved.unitPrice * qty).toFixed(2))
    });
  }

  const subtotal = resolvedItems.reduce((sum, i) => sum + i.lineTotal, 0);
  return { items: resolvedItems, subtotal: Number(subtotal.toFixed(2)) };
};

// =======================================================
// 4. Persistent Wishlist Repository
// =======================================================
export class WishlistValidationError extends Error {
  constructor(message, status = 400, code = 'WISHLIST_VALIDATION_ERROR') {
    super(message);
    this.name = 'WishlistValidationError';
    this.status = status;
    this.code = code;
  }
}

let nextInMemoryWishlistId = 1;

const validateWishlistProduct = async (productId) => {
  const normalizedProductId = typeof productId === 'string' ? productId.trim() : '';
  if (!normalizedProductId) {
    throw new WishlistValidationError('Product ID is required.', 400, 'INVALID_PRODUCT_ID');
  }

  if (await ensureDb()) {
    try {
      const [products] = await dbPool.execute(`SELECT * FROM products WHERE id = ?`, [normalizedProductId]);
      const product = products[0];
      if (!product) {
        throw new WishlistValidationError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
      }
      if (!Boolean(Number(product.is_active))) {
        throw new WishlistValidationError('This product is currently inactive or unavailable.', 400, 'PRODUCT_INACTIVE');
      }
      return { id: product.id, name: product.name };
    } catch (err) {
      if (err instanceof WishlistValidationError) throw err;
      console.warn('MySQL validateWishlistProduct error:', err.message);
    }
  }

  const product = PRODUCTS_DB.find(p => p.id === normalizedProductId);
  if (!product) {
    throw new WishlistValidationError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
  }
  if (product.is_active === false || product.isActive === false) {
    throw new WishlistValidationError('This product is currently inactive or unavailable.', 400, 'PRODUCT_INACTIVE');
  }
  return { id: product.id, name: product.name };
};

export const getUserWishlistFromDb = async (userId) => {
  const numericUserId = Number(userId);
  if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
    throw new WishlistValidationError('Authenticated user is invalid.', 401, 'UNAUTHORIZED');
  }

  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(
        `SELECT w.id AS wishlist_id, w.product_id, w.created_at,
                p.name, p.category, p.base_price, p.old_price, p.rating,
                p.reviews_count, p.is_veg, p.is_bestseller, p.discount,
                p.image_url, p.short_description
         FROM wishlist w
         INNER JOIN products p ON w.product_id = p.id
         WHERE w.user_id = ? AND p.is_active = TRUE
         ORDER BY w.created_at DESC, w.id DESC`,
        [numericUserId]
      );

      const allCatalog = await getAllProductsFromDb();
      const catalogMap = new Map(allCatalog.map(p => [p.id, p]));

      return rows.map(row => {
        const enriched = catalogMap.get(row.product_id);
        return {
          ...(enriched || {}),
          wishlistId: Number(row.wishlist_id),
          id: row.product_id,
          productId: row.product_id,
          name: enriched?.name || row.name,
          category: enriched?.category || row.category,
          price: enriched?.price ?? Number(row.base_price),
          oldPrice: enriched?.oldPrice ?? (row.old_price !== null ? Number(row.old_price) : null),
          rating: enriched?.rating ?? Number(row.rating || 5),
          reviewsCount: enriched?.reviewsCount ?? Number(row.reviews_count || 0),
          isVeg: enriched?.isVeg ?? Boolean(Number(row.is_veg)),
          isBestSeller: enriched?.isBestSeller ?? Boolean(Number(row.is_bestseller)),
          discount: enriched?.discount ?? row.discount,
          image: enriched?.image || row.image_url,
          shortDescription: enriched?.shortDescription || row.short_description,
          addedAt: row.created_at
        };
      });
    } catch (err) {
      console.warn('MySQL getWishlist error:', err.message);
    }
  }

  const threshold = await getLowStockThresholdFromDb();
  const results = [];
  for (const w of WISHLIST_DB) {
    if (Number(w.user_id) !== numericUserId) continue;
    const product = PRODUCTS_DB.find(p => p.id === w.product_id);
    if (!product || product.is_active === false || product.isActive === false) continue;
    const rawVariants = getInMemoryVariantsForProduct(product, { includeInactive: false });
    const enrichedVariants = rawVariants.map(v => enrichVariantStockView(v, threshold, false));
    const stockStatus = summarizeProductStockStatus(enrichedVariants, true);
    const sanitized = {
      ...product,
      variants: enrichedVariants,
      stockStatus,
      stockLabel: formatStockLabel(stockStatus),
      inStock: stockStatus !== 'OUT_OF_STOCK',
      wishlistId: w.id,
      productId: product.id,
      addedAt: w.created_at
    };
    delete sanitized.stock;
    delete sanitized.variantStock;
    delete sanitized._synced500Stock;
    results.push(sanitized);
  }
  return results;
};

export const addWishlistItemToDb = async (userId, productId) => {
  const numericUserId = Number(userId);
  if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
    throw new WishlistValidationError('Authenticated user is invalid.', 401, 'UNAUTHORIZED');
  }

  const product = await validateWishlistProduct(productId);

  if (await ensureDb()) {
    try {
      let duplicate = false;
      try {
        await dbPool.execute(
          `INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)`,
          [numericUserId, product.id]
        );
      } catch (insertErr) {
        if (insertErr?.code === 'ER_DUP_ENTRY' || insertErr?.errno === 1062) {
          duplicate = true;
        } else {
          throw insertErr;
        }
      }
      const items = await getUserWishlistFromDb(numericUserId);
      return { duplicate, items };
    } catch (err) {
      if (err instanceof WishlistValidationError) throw err;
      console.warn('MySQL addWishlistItem error:', err.message);
    }
  }

  const existing = WISHLIST_DB.find(
    w => Number(w.user_id) === numericUserId && w.product_id === product.id
  );
  if (existing) {
    return { duplicate: true, items: await getUserWishlistFromDb(numericUserId) };
  }

  WISHLIST_DB.push({
    id: nextInMemoryWishlistId++,
    user_id: numericUserId,
    product_id: product.id,
    created_at: new Date().toISOString()
  });
  return { duplicate: false, items: await getUserWishlistFromDb(numericUserId) };
};

export const removeWishlistItemFromDb = async (userId, productId) => {
  const numericUserId = Number(userId);
  if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
    throw new WishlistValidationError('Authenticated user is invalid.', 401, 'UNAUTHORIZED');
  }

  const normalizedProductId = typeof productId === 'string' ? productId.trim() : '';
  if (!normalizedProductId) {
    throw new WishlistValidationError('Product ID is required.', 400, 'INVALID_PRODUCT_ID');
  }

  if (await ensureDb()) {
    try {
      const [result] = await dbPool.execute(
        `DELETE FROM wishlist WHERE user_id = ? AND product_id = ?`,
        [numericUserId, normalizedProductId]
      );
      if (result.affectedRows === 0) {
        throw new WishlistValidationError('Product is not in your wishlist.', 404, 'WISHLIST_ITEM_NOT_FOUND');
      }
      return await getUserWishlistFromDb(numericUserId);
    } catch (err) {
      if (err instanceof WishlistValidationError) throw err;
      console.warn('MySQL removeWishlistItem error:', err.message);
    }
  }

  const index = WISHLIST_DB.findIndex(
    w => Number(w.user_id) === numericUserId && w.product_id === normalizedProductId
  );
  if (index === -1) {
    throw new WishlistValidationError('Product is not in your wishlist.', 404, 'WISHLIST_ITEM_NOT_FOUND');
  }
  WISHLIST_DB.splice(index, 1);
  return await getUserWishlistFromDb(numericUserId);
};

export const toggleWishlistItemInDb = async (userId, productId) => {
  const numericUserId = Number(userId);
  const current = await getUserWishlistFromDb(numericUserId);
  const exists = current.some(item => item.id === productId);
  if (exists) {
    await removeWishlistItemFromDb(numericUserId, productId);
    return { action: 'REMOVED', productId };
  }
  await addWishlistItemToDb(numericUserId, productId);
  return { action: 'ADDED', productId };
};

// =======================================================
// 5. Orders & Order Items Transactional Repository
// =======================================================
export const ALLOWED_ORDER_STATUSES = [
  'PENDING_APPROVAL',
  'ACCEPTED',
  'PREPARING',
  'OUT_FOR_DELIVERY',
  'DELIVERED',
  'CANCELLED'
];

export const ALLOWED_PAYMENT_STATUSES = [
  'PENDING',
  'PROCESSING',
  'SUCCESS',
  'FAILED',
  'REFUNDED'
];

export const CANCELLABLE_ORDER_STATUSES = ['PENDING_APPROVAL', 'ACCEPTED'];

export class OrderValidationError extends Error {
  constructor(message, status = 400, code = 'ORDER_VALIDATION_ERROR', extra = {}) {
    super(message);
    this.name = 'OrderValidationError';
    this.status = status;
    this.code = code;
    Object.assign(this, extra);
  }
}

const formatOrderItemSnapshot = (item) => {
  const unitPrice = Number(item.unit_price ?? item.unitPrice ?? 0);
  const quantity = Number(item.quantity ?? 1);
  const totalPrice = Number(Number(item.total_price ?? item.totalPrice ?? unitPrice * quantity).toFixed(2));
  return {
    id: item.id || null,
    order_id: item.order_id || item.orderId,
    product_id: item.product_id || item.productId,
    variant_id: item.variant_id !== undefined && item.variant_id !== null ? Number(item.variant_id) : (item.variantId ?? null),
    product_name: item.product_name || item.name,
    variant_name: item.variant_name || item.weight || item.selectedWeight || '500g',
    weight: item.weight || item.variant_name || item.selectedWeight || '500g',
    quantity,
    unit_price: unitPrice,
    unitPrice,
    total_price: totalPrice,
    totalPrice
  };
};

const formatOrderRecord = (order, items = []) => {
  const mappedItems = items.map(formatOrderItemSnapshot);
  const orderId = order.order_id || order.orderId;
  return {
    id: order.id || null,
    order_id: orderId,
    orderId,
    user_id: Number(order.user_id),
    customer_name: order.customer_name,
    customer_email: order.customer_email,
    customer_phone: order.customer_phone,
    delivery_address: order.delivery_address,
    subtotal: Number(order.subtotal ?? 0),
    shipping_fee: Number(order.shipping_fee ?? 0),
    discount_amount: Number(order.discount_amount ?? 0),
    total_amount: Number(order.total_amount ?? 0),
    payment_method: order.payment_method || 'COD',
    payment_status: order.payment_status || 'PENDING',
    order_status: order.order_status || 'PENDING_APPROVAL',
    delivery_zone: order.delivery_zone || null,
    delivery_pincode: order.delivery_pincode || null,
    estimated_delivery_hours: order.estimated_delivery_hours !== undefined && order.estimated_delivery_hours !== null
      ? Number(order.estimated_delivery_hours)
      : null,
    estimated_delivery: order.estimated_delivery || null,
    idempotency_key: order.idempotency_key || null,
    items: mappedItems,
    created_at: order.created_at || order.createdAt || new Date().toISOString(),
    updated_at: order.updated_at || order.updatedAt || order.created_at || new Date().toISOString()
  };
};

const computeServerDiscountAndShipping = ({ subtotal, couponCode, zone }) => {
  const cleanCoupon = typeof couponCode === 'string' ? couponCode.trim().toUpperCase() : '';
  let discountAmount = 0;
  let forceFreeShipping = false;

  if (cleanCoupon === 'ANU10' || cleanCoupon === 'PICKLE10') {
    discountAmount = Math.round(subtotal * 0.1);
  } else if (cleanCoupon === 'FREESHIP') {
    discountAmount = Math.round(subtotal * 0.05);
    forceFreeShipping = true;
  }

  const afterDiscount = Math.max(0, Number((subtotal - discountAmount).toFixed(2)));
  // Do not hard-code threshold or delivery fee: read directly from configured delivery_zones record
  const threshold = Number(zone.bulk_free_delivery_threshold);
  const baseFee = Number(zone.delivery_fee);
  const qualifiesBulkFree = Number.isFinite(threshold) && subtotal >= threshold;
  const shippingFee = forceFreeShipping || subtotal === 0 || qualifiesBulkFree ? 0 : baseFee;
  const totalAmount = Number((afterDiscount + shippingFee).toFixed(2));

  return {
    coupon: cleanCoupon || null,
    discountAmount: Number(discountAmount.toFixed(2)),
    shippingFee: Number(shippingFee.toFixed(2)),
    bulkFreeApplied: qualifiesBulkFree && baseFee > 0,
    totalAmount
  };
};

const buildValidatedAddressPayload = (customer = {}) => {
  const fullName = String(customer.fullName || customer.customer_name || customer.name || '').trim();
  const phone = String(customer.phone || customer.customer_phone || '').trim();
  const email = String(customer.email || customer.customer_email || '').trim();
  const address = String(customer.address || customer.delivery_address || '').trim();
  const city = String(customer.city || '').trim();
  const state = String(customer.state || '').trim();
  const pincode = String(customer.pincode || '').trim();

  if (fullName.length < 2) {
    throw new OrderValidationError('Customer full name is required.', 400, 'INVALID_ADDRESS');
  }
  const digitsOnlyPhone = phone.replace(/\D/g, '');
  if (digitsOnlyPhone.length < 10) {
    throw new OrderValidationError('Valid 10-digit phone number is required.', 400, 'INVALID_ADDRESS');
  }
  if (!address || !city || !state) {
    throw new OrderValidationError('Complete delivery address, city, and state are required.', 400, 'INVALID_ADDRESS');
  }
  if (!/^\d{6}$/.test(pincode) || pincode === '000000') {
    throw new OrderValidationError('Valid 6-digit delivery pincode is required.', 400, 'INVALID_PINCODE');
  }

  return {
    fullName,
    phone,
    email,
    pincode,
    formattedAddress: `${address}, ${city}, ${state} - ${pincode}`
  };
};

export const getActiveDeliveryZonesFromDb = async () => {
  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(
        `SELECT id, zone_name, pincode, delivery_fee, estimated_hours, bulk_free_delivery_threshold FROM delivery_zones WHERE is_active = TRUE ORDER BY zone_name ASC`
      );
      return rows.map(z => ({
        id: Number(z.id),
        zone_name: z.zone_name,
        pincode: z.pincode,
        delivery_fee: Number(z.delivery_fee),
        estimated_hours: Number(z.estimated_hours),
        bulk_free_delivery_threshold: Number(z.bulk_free_delivery_threshold)
      }));
    } catch (err) {
      console.warn('MySQL getActiveDeliveryZones error:', err.message);
    }
  }
  return DELIVERY_ZONES_DB
    .filter(z => z.is_active)
    .map(z => ({
      id: z.id,
      zone_name: z.zone_name,
      pincode: z.pincode,
      delivery_fee: Number(z.delivery_fee),
      estimated_hours: Number(z.estimated_hours),
      bulk_free_delivery_threshold: Number(z.bulk_free_delivery_threshold)
    }));
};

export const checkDeliveryEligibilityByPincode = async (rawPincode) => {
  const pincode = String(rawPincode || '').trim();
  if (!/^\d{6}$/.test(pincode) || pincode === '000000') {
    throw new OrderValidationError('Enter a valid 6-digit pincode to check delivery.', 400, 'INVALID_PINCODE');
  }

  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(`SELECT * FROM delivery_zones WHERE pincode = ?`, [pincode]);
      if (rows.length === 0 || !Boolean(Number(rows[0].is_active))) {
        throw new OrderValidationError(
          `Delivery is currently unavailable for pincode ${pincode}.`,
          400,
          'DELIVERY_UNAVAILABLE'
        );
      }
      const zone = rows[0];
      return {
        eligible: true,
        zone_name: zone.zone_name,
        pincode: zone.pincode,
        delivery_fee: Number(zone.delivery_fee),
        estimated_hours: Number(zone.estimated_hours),
        bulk_free_delivery_threshold: Number(zone.bulk_free_delivery_threshold)
      };
    } catch (err) {
      if (err instanceof OrderValidationError) throw err;
      console.warn('MySQL getDeliveryZone error:', err.message);
    }
  }

  const memZone = DELIVERY_ZONES_DB.find(z => z.pincode === pincode);
  if (!memZone || !memZone.is_active) {
    throw new OrderValidationError(
      `Delivery is currently unavailable for pincode ${pincode}.`,
      400,
      'DELIVERY_UNAVAILABLE'
    );
  }
  return {
    eligible: true,
    zone_name: memZone.zone_name,
    pincode: memZone.pincode,
    delivery_fee: Number(memZone.delivery_fee),
    estimated_hours: Number(memZone.estimated_hours),
    bulk_free_delivery_threshold: Number(memZone.bulk_free_delivery_threshold)
  };
};

export const getDeliveryZoneByPincode = checkDeliveryEligibilityByPincode;

export const createOrderFromUserCartInDb = async (userId, {
  customer = {},
  paymentMethod = 'COD',
  couponCode = null,
  idempotencyKey = null
} = {}) => {
  const numericUserId = Number(userId);
  if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
    throw new OrderValidationError('Authenticated user is invalid.', 401, 'UNAUTHORIZED');
  }

  const normalizedPaymentMethod = String(paymentMethod || 'COD').trim().toUpperCase();
  if (normalizedPaymentMethod !== 'COD' && normalizedPaymentMethod !== 'ONLINE') {
    throw new OrderValidationError('Payment method must be COD or ONLINE.', 400, 'INVALID_PAYMENT_METHOD');
  }

  const cleanIdempotencyKey = typeof idempotencyKey === 'string' && idempotencyKey.trim()
    ? idempotencyKey.trim().slice(0, 120)
    : null;

  const addr = buildValidatedAddressPayload(customer);
  const zone = await checkDeliveryEligibilityByPincode(addr.pincode);
  const estimatedDelivery = `Within ${zone.estimated_hours} hours (${zone.zone_name})`;

  if (await ensureDb()) {
    const conn = await dbPool.getConnection();
    let committed = false;
    let createdOrderId = null;
    try {
      await conn.beginTransaction();

      // Idempotency check (duplicate submit guard)
      if (cleanIdempotencyKey) {
        const [dupOrders] = await conn.execute(
          `SELECT * FROM orders WHERE user_id = ? AND idempotency_key = ? LIMIT 1`,
          [numericUserId, cleanIdempotencyKey]
        );
        if (dupOrders.length > 0) {
          const existing = dupOrders[0];
          const [dupItems] = await conn.execute(
            `SELECT * FROM order_items WHERE order_id = ?`,
            [existing.order_id]
          );
          await conn.commit();
          return { duplicate: true, order: formatOrderRecord(existing, dupItems) };
        }
      }

      // 1. Lock & fetch user's active cart from database
      const [carts] = await conn.execute(
        `SELECT * FROM carts WHERE user_id = ? AND status = 'ACTIVE' FOR UPDATE`,
        [numericUserId]
      );
      const cart = carts[0];
      if (!cart) {
        throw new OrderValidationError('Your cart is empty.', 400, 'EMPTY_CART');
      }

      const [cartRows] = await conn.execute(
        `SELECT * FROM cart_items WHERE cart_id = ? ORDER BY id ASC FOR UPDATE`,
        [cart.id]
      );
      if (cartRows.length === 0) {
        throw new OrderValidationError('Your cart is empty.', 400, 'EMPTY_CART');
      }

      // 2. Fetch authoritative products, variants, prices & lock stock inside transaction
      const snapshotItems = [];
      let subtotal = 0;

      for (const ci of cartRows) {
        const qty = Number(ci.quantity);
        if (!Number.isInteger(qty) || qty < 1) {
          throw new OrderValidationError('Invalid cart item quantity.', 400, 'INVALID_QUANTITY');
        }

        const [products] = await conn.execute(`SELECT * FROM products WHERE id = ?`, [ci.product_id]);
        const product = products[0];
        if (!product) {
          throw new OrderValidationError(`Product "${ci.product_id}" no longer exists.`, 404, 'PRODUCT_NOT_FOUND');
        }
        if (!Boolean(Number(product.is_active))) {
          throw new OrderValidationError(`"${product.name}" is currently unavailable.`, 400, 'PRODUCT_INACTIVE');
        }

        let variant = null;
        if (ci.variant_id) {
          const [variants] = await conn.execute(
            `SELECT * FROM product_variants WHERE id = ? FOR UPDATE`,
            [ci.variant_id]
          );
          variant = variants[0];
        } else {
          const [variants] = await conn.execute(
            `SELECT * FROM product_variants WHERE product_id = ? AND LOWER(variant_name) = LOWER(?) FOR UPDATE`,
            [product.id, ci.selected_weight || '500g']
          );
          variant = variants[0];
        }

        if (!variant || variant.product_id !== product.id) {
          throw new OrderValidationError(`Variant for "${product.name}" is unavailable.`, 400, 'VARIANT_NOT_FOUND');
        }
        if (!Boolean(Number(variant.is_active))) {
          throw new OrderValidationError(
            `Selected pack size (${variant.variant_name}) for "${product.name}" is unavailable.`,
            400,
            'VARIANT_INACTIVE'
          );
        }

        const availableStock = Number(variant.stock_quantity ?? 0);
        if (availableStock < qty) {
          throw new OrderValidationError(
            `Insufficient stock for ${product.name} (${variant.variant_name}). Please update your cart quantity.`,
            400,
            'INSUFFICIENT_STOCK'
          );
        }

        const [stockUpdate] = await conn.execute(
          `UPDATE product_variants SET stock_quantity = stock_quantity - ? WHERE id = ? AND stock_quantity >= ?`,
          [qty, variant.id, qty]
        );
        if (stockUpdate.affectedRows !== 1) {
          throw new OrderValidationError(
            `Insufficient stock for ${product.name} (${variant.variant_name}).`,
            400,
            'INSUFFICIENT_STOCK'
          );
        }

        const currentPrice = Number(variant.price);
        const lineTotal = Number((currentPrice * qty).toFixed(2));
        subtotal = Number((subtotal + lineTotal).toFixed(2));

        snapshotItems.push({
          product_id: product.id,
          variant_id: Number(variant.id),
          product_name: product.name,
          variant_name: variant.variant_name,
          weight: variant.variant_name,
          quantity: qty,
          unit_price: currentPrice,
          total_price: lineTotal
        });
      }

      // 3. Server-side totals calculation
      const totals = computeServerDiscountAndShipping({ subtotal, couponCode, zone });
      const [userRows] = await conn.execute(`SELECT email FROM users WHERE id = ?`, [numericUserId]);
      const customerEmail = addr.email || userRows[0]?.email || 'customer@anuhomefoods.com';
      const orderId = `AHF-${Date.now().toString().slice(-6)}${Math.floor(10 + Math.random() * 90)}`;
      const paymentStatus = normalizedPaymentMethod === 'ONLINE' ? 'PROCESSING' : 'PENDING';
      const orderStatus = 'PENDING_APPROVAL';

      await conn.execute(
        `INSERT INTO orders
          (order_id, user_id, customer_name, customer_email, customer_phone, delivery_address,
           subtotal, discount_amount, shipping_fee, total_amount, payment_method, payment_status,
           order_status, delivery_zone, delivery_pincode, estimated_delivery_hours, estimated_delivery, idempotency_key)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          numericUserId,
          addr.fullName,
          customerEmail,
          addr.phone,
          addr.formattedAddress,
          subtotal,
          totals.discountAmount,
          totals.shippingFee,
          totals.totalAmount,
          normalizedPaymentMethod,
          paymentStatus,
          orderStatus,
          zone.zone_name,
          zone.pincode,
          zone.estimated_hours,
          estimatedDelivery,
          cleanIdempotencyKey
        ]
      );

      for (const item of snapshotItems) {
        if (orderFailureSimulator) {
          orderFailureSimulator('BEFORE_ORDER_ITEM_INSERT');
        }
        await conn.execute(
          `INSERT INTO order_items
            (order_id, product_id, variant_id, product_name, variant_name, weight, quantity, unit_price, total_price)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            orderId,
            item.product_id,
            item.variant_id,
            item.product_name,
            item.variant_name,
            item.weight,
            item.quantity,
            item.unit_price,
            item.total_price
          ]
        );
      }

      // 4. Seed initial COD payment ledger row when Cash on Delivery is chosen
      if (normalizedPaymentMethod === 'COD') {
        await conn.execute(
          `INSERT INTO payments (order_id, user_id, gateway, amount, currency, payment_method, status, signature_verified)
           VALUES (?, ?, 'COD', ?, 'INR', 'COD', 'PENDING', FALSE)`,
          [orderId, numericUserId, totals.totalAmount]
        );
      }

      // 5. Clear active DB cart items inside transaction
      await conn.execute(`DELETE FROM cart_items WHERE cart_id = ?`, [cart.id]);

      if (orderFailureSimulator) {
        orderFailureSimulator('BEFORE_COMMIT');
      }

      await conn.commit();
      committed = true;
      createdOrderId = orderId;
    } catch (err) {
      if (!committed) {
        await conn.rollback().catch(() => {});
      }
      if (err instanceof OrderValidationError) throw err;
      // Handle concurrent duplicate insert via unique_user_idempotency
      if (cleanIdempotencyKey && (err?.code === 'ER_DUP_ENTRY' || err?.errno === 1062)) {
        const [dupOrders] = await dbPool.execute(
          `SELECT * FROM orders WHERE user_id = ? AND idempotency_key = ? LIMIT 1`,
          [numericUserId, cleanIdempotencyKey]
        );
        if (dupOrders.length > 0) {
          const [dupItems] = await dbPool.execute(`SELECT * FROM order_items WHERE order_id = ?`, [dupOrders[0].order_id]);
          return { duplicate: true, order: formatOrderRecord(dupOrders[0], dupItems) };
        }
      }
      throw new OrderValidationError(
        `Order creation failed and was rolled back: ${err.message}`,
        500,
        'ORDER_TRANSACTION_FAILED'
      );
    } finally {
      conn.release();
    }

    const [savedOrders] = await dbPool.execute(`SELECT * FROM orders WHERE order_id = ?`, [createdOrderId]);
    const [savedItems] = await dbPool.execute(`SELECT * FROM order_items WHERE order_id = ?`, [createdOrderId]);
    const formattedOrder = formatOrderRecord(savedOrders[0], savedItems);
    await notifyOrderStatusEvent(formattedOrder, 'PENDING_APPROVAL');
    return { duplicate: false, order: formattedOrder };
  }

  // In-memory transactional fallback with atomic rollback snapshot
  if (cleanIdempotencyKey) {
    const existing = ORDERS_DB.find(
      o => Number(o.user_id) === numericUserId && o.idempotency_key === cleanIdempotencyKey
    );
    if (existing) {
      return { duplicate: true, order: formatOrderRecord(existing, existing.items) };
    }
  }

  const cart = CARTS_DB.find(c => Number(c.user_id) === numericUserId && c.status === 'ACTIVE');
  if (!cart || !Array.isArray(cart.items) || cart.items.length === 0) {
    throw new OrderValidationError('Your cart is empty.', 400, 'EMPTY_CART');
  }

  // Snapshot state for atomic rollback in memory
  const cartItemsBackup = cart.items.map(i => ({ ...i }));
  const stockBackup = PRODUCTS_DB.map(p => ({
    id: p.id,
    stock: p.stock,
    _synced500Stock: p._synced500Stock,
    variantStock: p.variantStock ? { ...p.variantStock } : null
  }));
  const ordersLenBackup = ORDERS_DB.length;

  try {
    const snapshotItems = [];
    let subtotal = 0;

    for (const ci of cart.items) {
      const resolved = await resolveProductAndVariant({
        productId: ci.product_id || ci.id,
        variantId: ci.variant_id || ci.variantId || null,
        selectedWeight: ci.selected_weight || ci.selectedWeight || '500g'
      });

      const qty = Number(ci.quantity);
      if (!Number.isInteger(qty) || qty < 1) {
        throw new OrderValidationError('Invalid cart item quantity.', 400, 'INVALID_QUANTITY');
      }

      if (resolved.stockQuantity < qty) {
        throw new OrderValidationError(
          `Insufficient stock for ${resolved.product.name} (${resolved.selectedWeight}). Please update your cart quantity.`,
          400,
          'INSUFFICIENT_STOCK'
        );
      }

      // Deduct stock in-memory independently per variant
      const productObj = PRODUCTS_DB.find(p => p.id === resolved.product.id);
      adjustInMemoryProductVariantStock(productObj, resolved.selectedWeight, -qty);

      const lineTotal = Number((resolved.unitPrice * qty).toFixed(2));
      subtotal = Number((subtotal + lineTotal).toFixed(2));

      snapshotItems.push({
        product_id: resolved.product.id,
        variant_id: resolved.variant.id,
        product_name: resolved.product.name,
        variant_name: resolved.selectedWeight,
        weight: resolved.selectedWeight,
        quantity: qty,
        unit_price: resolved.unitPrice,
        total_price: lineTotal
      });
    }

    const totals = computeServerDiscountAndShipping({ subtotal, couponCode, zone });
    const userRecord = USERS_DB.find(u => Number(u.id) === numericUserId);
    const customerEmail = addr.email || userRecord?.email || 'customer@anuhomefoods.com';
    const orderId = `AHF-${Date.now().toString().slice(-6)}${Math.floor(10 + Math.random() * 90)}`;
    const now = new Date().toISOString();

    const newOrder = formatOrderRecord({
      id: ORDERS_DB.length + 1,
      order_id: orderId,
      user_id: numericUserId,
      customer_name: addr.fullName,
      customer_email: customerEmail,
      customer_phone: addr.phone,
      delivery_address: addr.formattedAddress,
      subtotal,
      discount_amount: totals.discountAmount,
      shipping_fee: totals.shippingFee,
      total_amount: totals.totalAmount,
      payment_method: normalizedPaymentMethod,
      payment_status: normalizedPaymentMethod === 'ONLINE' ? 'PROCESSING' : 'PENDING',
      order_status: 'PENDING_APPROVAL',
      delivery_zone: zone.zone_name,
      delivery_pincode: zone.pincode,
      estimated_delivery_hours: zone.estimated_hours,
      estimated_delivery: estimatedDelivery,
      idempotency_key: cleanIdempotencyKey,
      created_at: now,
      updated_at: now
    }, snapshotItems);

    if (orderFailureSimulator) {
      orderFailureSimulator('BEFORE_ORDER_PUSH');
    }

    ORDERS_DB.push(newOrder);
    if (normalizedPaymentMethod === 'COD') {
      PAYMENTS_DB.push({
        id: PAYMENTS_DB.length + 1,
        order_id: orderId,
        user_id: numericUserId,
        gateway: 'COD',
        gateway_order_id: null,
        gateway_payment_id: null,
        gateway_signature: null,
        amount: totals.totalAmount,
        currency: 'INR',
        payment_method: 'COD',
        status: 'PENDING',
        signature_verified: false,
        failure_reason: null,
        last_webhook_event_id: null,
        created_at: now,
        updated_at: now
      });
    }

    if (orderFailureSimulator) {
      orderFailureSimulator('BEFORE_CART_CLEAR');
    }

    cart.items = [];
    await notifyOrderStatusEvent(newOrder, 'PENDING_APPROVAL');
    return { duplicate: false, order: newOrder };
  } catch (err) {
    // Rollback in-memory mutations
    cart.items = cartItemsBackup;
    for (const snap of stockBackup) {
      const p = PRODUCTS_DB.find(prod => prod.id === snap.id);
      if (p) {
        p.stock = snap.stock;
        p._synced500Stock = snap._synced500Stock;
        if (snap.variantStock) p.variantStock = snap.variantStock;
        else delete p.variantStock;
      }
    }
    ORDERS_DB.length = ordersLenBackup;

    if (err instanceof CartValidationError) {
      throw new OrderValidationError(err.message, err.status, err.code, { availableStock: err.availableStock });
    }
    if (err instanceof OrderValidationError) throw err;
    throw new OrderValidationError(
      `Order creation failed and was rolled back: ${err.message}`,
      500,
      'ORDER_TRANSACTION_FAILED'
    );
  }
};

export const getUserOrdersFromDb = async (userId) => {
  const numericUserId = Number(userId);
  if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
    throw new OrderValidationError('Authenticated user is invalid.', 401, 'UNAUTHORIZED');
  }

  if (await ensureDb()) {
    try {
      const [orders] = await dbPool.execute(
        `SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, id DESC`,
        [numericUserId]
      );
      const formatted = [];
      for (const order of orders) {
        const [items] = await dbPool.execute(
          `SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC`,
          [order.order_id]
        );
        formatted.push(formatOrderRecord(order, items));
      }
      return formatted;
    } catch (err) {
      console.warn('MySQL getUserOrders error:', err.message);
    }
  }

  return ORDERS_DB
    .filter(o => Number(o.user_id) === numericUserId)
    .slice()
    .reverse()
    .map(o => formatOrderRecord(o, o.items));
};

export const getUserOrderByIdFromDb = async (userId, orderId, role = 'CUSTOMER') => {
  const numericUserId = Number(userId);
  const normalizedOrderId = String(orderId || '').trim();
  if (!normalizedOrderId) {
    throw new OrderValidationError('Order ID is required.', 400, 'INVALID_ORDER_ID');
  }

  if (await ensureDb()) {
    try {
      const [orders] = await dbPool.execute(`SELECT * FROM orders WHERE order_id = ?`, [normalizedOrderId]);
      const order = orders[0];
      if (!order) {
        throw new OrderValidationError('Order not found.', 404, 'ORDER_NOT_FOUND');
      }
      if (role !== 'ADMIN' && Number(order.user_id) !== numericUserId) {
        throw new OrderValidationError('You are not authorized to access this order.', 403, 'ORDER_FORBIDDEN');
      }
      const [items] = await dbPool.execute(
        `SELECT * FROM order_items WHERE order_id = ? ORDER BY id ASC`,
        [order.order_id]
      );
      return formatOrderRecord(order, items);
    } catch (err) {
      if (err instanceof OrderValidationError) throw err;
      console.warn('MySQL getUserOrderById error:', err.message);
    }
  }

  const order = ORDERS_DB.find(o => (o.order_id || o.orderId) === normalizedOrderId);
  if (!order) {
    throw new OrderValidationError('Order not found.', 404, 'ORDER_NOT_FOUND');
  }
  if (role !== 'ADMIN' && Number(order.user_id) !== numericUserId) {
    throw new OrderValidationError('You are not authorized to access this order.', 403, 'ORDER_FORBIDDEN');
  }
  return formatOrderRecord(order, order.items);
};

export const cancelUserOrderInDb = async (userId, orderId, role = 'CUSTOMER') => {
  const numericUserId = Number(userId);
  const normalizedOrderId = String(orderId || '').trim();
  if (!normalizedOrderId) {
    throw new OrderValidationError('Order ID is required.', 400, 'INVALID_ORDER_ID');
  }

  if (await ensureDb()) {
    const conn = await dbPool.getConnection();
    let committed = false;
    let createdOrderId = null;
    try {
      await conn.beginTransaction();
      const [orders] = await conn.execute(
        `SELECT * FROM orders WHERE order_id = ? FOR UPDATE`,
        [normalizedOrderId]
      );
      const order = orders[0];
      if (!order) {
        throw new OrderValidationError('Order not found.', 404, 'ORDER_NOT_FOUND');
      }
      if (role !== 'ADMIN' && Number(order.user_id) !== numericUserId) {
        throw new OrderValidationError('You are not authorized to cancel this order.', 403, 'ORDER_FORBIDDEN');
      }
      if (order.order_status === 'CANCELLED') {
        throw new OrderValidationError('Order is already cancelled.', 400, 'ALREADY_CANCELLED');
      }
      if (!CANCELLABLE_ORDER_STATUSES.includes(order.order_status)) {
        throw new OrderValidationError(
          `Order cannot be cancelled once it is ${order.order_status}.`,
          400,
          'CANNOT_CANCEL_ORDER'
        );
      }

      const [items] = await conn.execute(`SELECT * FROM order_items WHERE order_id = ?`, [order.order_id]);
      for (const item of items) {
        if (item.variant_id) {
          await conn.execute(
            `UPDATE product_variants SET stock_quantity = stock_quantity + ? WHERE id = ?`,
            [Number(item.quantity), Number(item.variant_id)]
          );
        }
      }

      const nextPaymentStatus = order.payment_status === 'SUCCESS' ? 'REFUNDED' : order.payment_status;
      await conn.execute(
        `UPDATE orders SET order_status = 'CANCELLED', payment_status = ? WHERE order_id = ?`,
        [nextPaymentStatus, order.order_id]
      );
      if (order.payment_status === 'SUCCESS') {
        await conn.execute(`UPDATE payments SET status = 'REFUNDED' WHERE order_id = ? AND status = 'SUCCESS'`, [order.order_id]);
      }

      await conn.commit();

      const [updatedOrders] = await dbPool.execute(`SELECT * FROM orders WHERE order_id = ?`, [order.order_id]);
      const formatted = formatOrderRecord(updatedOrders[0], items);
      await notifyOrderStatusEvent(formatted, 'CANCELLED');
      return formatted;
    } catch (err) {
      await conn.rollback().catch(() => {});
      if (err instanceof OrderValidationError) throw err;
      throw new OrderValidationError(`Failed to cancel order: ${err.message}`, 500, 'ORDER_CANCEL_FAILED');
    } finally {
      conn.release();
    }
  }

  const order = ORDERS_DB.find(o => (o.order_id || o.orderId) === normalizedOrderId);
  if (!order) {
    throw new OrderValidationError('Order not found.', 404, 'ORDER_NOT_FOUND');
  }
  if (role !== 'ADMIN' && Number(order.user_id) !== numericUserId) {
    throw new OrderValidationError('You are not authorized to cancel this order.', 403, 'ORDER_FORBIDDEN');
  }
  if (order.order_status === 'CANCELLED') {
    throw new OrderValidationError('Order is already cancelled.', 400, 'ALREADY_CANCELLED');
  }
  if (!CANCELLABLE_ORDER_STATUSES.includes(order.order_status)) {
    throw new OrderValidationError(
      `Order cannot be cancelled once it is ${order.order_status}.`,
      400,
      'CANNOT_CANCEL_ORDER'
    );
  }

  // Restore stock in memory
  for (const item of order.items || []) {
    const p = PRODUCTS_DB.find(prod => prod.id === (item.product_id || item.productId));
    if (p) {
      adjustInMemoryProductVariantStock(p, item.weight || item.variant_name || '500g', Number(item.quantity));
    }
  }

  order.order_status = 'CANCELLED';
  if (order.payment_status === 'SUCCESS') {
    order.payment_status = 'REFUNDED';
    for (const p of PAYMENTS_DB) {
      if (p.order_id === order.order_id && p.status === 'SUCCESS') {
        p.status = 'REFUNDED';
        p.updated_at = new Date().toISOString();
      }
    }
  }
  order.updated_at = new Date().toISOString();
  const formattedCancelled = formatOrderRecord(order, order.items);
  await notifyOrderStatusEvent(formattedCancelled, 'CANCELLED');
  return formattedCancelled;
};

export const adminUpdateOrderStatusInDb = async (orderId, { orderStatus = null, paymentStatus = null, estimatedDelivery = null } = {}) => {
  const normalizedOrderId = String(orderId || '').trim();
  if (!normalizedOrderId) {
    throw new OrderValidationError('Order ID is required.', 400, 'INVALID_ORDER_ID');
  }
  if (orderStatus && !ALLOWED_ORDER_STATUSES.includes(orderStatus)) {
    throw new OrderValidationError(`Invalid order status: ${orderStatus}`, 400, 'INVALID_ORDER_STATUS');
  }
  if (paymentStatus && !ALLOWED_PAYMENT_STATUSES.includes(paymentStatus)) {
    throw new OrderValidationError(`Invalid payment status: ${paymentStatus}`, 400, 'INVALID_PAYMENT_STATUS');
  }
  if (!orderStatus && !paymentStatus && !estimatedDelivery) {
    throw new OrderValidationError('No valid status fields provided to update.', 400, 'EMPTY_UPDATE');
  }

  if (await ensureDb()) {
    const conn = await dbPool.getConnection();
    try {
      await conn.beginTransaction();
      const [existingRows] = await conn.execute(`SELECT * FROM orders WHERE order_id = ? FOR UPDATE`, [normalizedOrderId]);
      if (existingRows.length === 0) {
        throw new OrderValidationError('Order not found.', 404, 'ORDER_NOT_FOUND');
      }
      const current = existingRows[0];
      const nextOrderStatus = orderStatus || current.order_status;
      let nextPaymentStatus = paymentStatus || current.payment_status;
      const nextEstimated = estimatedDelivery || current.estimated_delivery;

      const [items] = await conn.execute(`SELECT * FROM order_items WHERE order_id = ?`, [normalizedOrderId]);

      // Restore variant stock if admin transitions a non-cancelled order to CANCELLED
      if (current.order_status !== 'CANCELLED' && nextOrderStatus === 'CANCELLED') {
        for (const item of items) {
          if (item.variant_id) {
            await conn.execute(
              `UPDATE product_variants SET stock_quantity = stock_quantity + ? WHERE id = ?`,
              [Number(item.quantity), Number(item.variant_id)]
            );
          }
        }
        if (!paymentStatus && nextPaymentStatus === 'SUCCESS') {
          nextPaymentStatus = 'REFUNDED';
        }
      }

      await conn.execute(
        `UPDATE orders SET order_status = ?, payment_status = ?, estimated_delivery = ? WHERE order_id = ?`,
        [nextOrderStatus, nextPaymentStatus, nextEstimated, normalizedOrderId]
      );
      if (paymentStatus || nextPaymentStatus !== current.payment_status) {
        await conn.execute(
          `UPDATE payments SET status = ? WHERE order_id = ?`,
          [nextPaymentStatus, normalizedOrderId]
        );
      }
      await conn.commit();

      const [updatedRows] = await dbPool.execute(`SELECT * FROM orders WHERE order_id = ?`, [normalizedOrderId]);
      const formatted = formatOrderRecord(updatedRows[0], items);
      if (orderStatus) {
        await notifyOrderStatusEvent(formatted, nextOrderStatus);
      }
      return formatted;
    } catch (err) {
      await conn.rollback().catch(() => {});
      if (err instanceof OrderValidationError) throw err;
      console.warn('MySQL adminUpdateOrderStatus error:', err.message);
    } finally {
      conn.release();
    }
  }

  const order = ORDERS_DB.find(o => (o.order_id || o.orderId) === normalizedOrderId);
  if (!order) {
    throw new OrderValidationError('Order not found.', 404, 'ORDER_NOT_FOUND');
  }
  const prevStatus = order.order_status;
  if (prevStatus !== 'CANCELLED' && orderStatus === 'CANCELLED') {
    for (const item of order.items || []) {
      const p = PRODUCTS_DB.find(prod => prod.id === (item.product_id || item.productId));
      if (p) {
        adjustInMemoryProductVariantStock(p, item.weight || item.variant_name || '500g', Number(item.quantity));
      }
    }
    if (!paymentStatus && order.payment_status === 'SUCCESS') {
      order.payment_status = 'REFUNDED';
    }
  }
  if (orderStatus) order.order_status = orderStatus;
  if (paymentStatus) order.payment_status = paymentStatus;
  if (estimatedDelivery) order.estimated_delivery = estimatedDelivery;
  order.updated_at = new Date().toISOString();
  if (order.payment_status) {
    for (const p of PAYMENTS_DB) {
      if (p.order_id === order.order_id) {
        if (order.payment_status === 'REFUNDED' && p.status === 'SUCCESS') {
          p.status = 'REFUNDED';
          p.updated_at = order.updated_at;
        } else if (paymentStatus) {
          p.status = paymentStatus;
          p.updated_at = order.updated_at;
        }
      }
    }
  }
  const formattedAdminUpdated = formatOrderRecord(order, order.items);
  if (orderStatus) {
    await notifyOrderStatusEvent(formattedAdminUpdated, orderStatus);
  }
  return formattedAdminUpdated;
};

export const saveOrder = async (orderData) => {
  if (await ensureDb()) {
    try {
      await dbPool.execute(
        `INSERT INTO orders 
        (order_id, user_id, customer_name, customer_email, customer_phone, delivery_address, subtotal, discount_amount, shipping_fee, total_amount, payment_method, payment_status, order_status) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          orderData.order_id,
          orderData.user_id || null,
          orderData.customer_name,
          orderData.customer_email,
          orderData.customer_phone,
          orderData.delivery_address,
          orderData.subtotal,
          orderData.discount_amount,
          orderData.shipping_fee,
          orderData.total_amount,
          orderData.payment_method,
          orderData.payment_status,
          orderData.order_status
        ]
      );

      if (orderData.items && orderData.items.length > 0) {
        for (const item of orderData.items) {
          await dbPool.execute(
            `INSERT INTO order_items (order_id, product_id, variant_id, product_name, variant_name, weight, quantity, unit_price, total_price) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
            [
              orderData.order_id,
              item.product_id || item.id,
              item.variant_id || null,
              item.product_name || item.name,
              item.variant_name || item.weight || item.selectedWeight || '500g',
              item.weight || item.selectedWeight || '500g',
              item.quantity,
              item.unit_price || item.unitPrice,
              item.subtotal || item.total_price || ((item.unit_price || item.unitPrice) * item.quantity)
            ]
          );
        }
      }
      return orderData;
    } catch (err) {
      console.warn('MySQL saveOrder error, falling back to memory store:', err.message);
    }
  }

  ORDERS_DB.push(orderData);
  return orderData;
};

export const getOrderByIdFromDb = async (orderId) => {
  if (await ensureDb()) {
    try {
      const [orders] = await dbPool.execute(`SELECT * FROM orders WHERE order_id = ?`, [orderId]);
      if (orders.length > 0) {
        const order = orders[0];
        const [items] = await dbPool.execute(`SELECT * FROM order_items WHERE order_id = ?`, [orderId]);
        order.items = items;
        return order;
      }
    } catch (err) {
      console.warn('MySQL getOrderById error:', err.message);
    }
  }
  return ORDERS_DB.find(o => o.order_id === orderId || o.orderId === orderId);
};

export const updateOrderPaymentStatusInDb = async (orderId, paymentStatus, orderStatus = null) => {
  if (await ensureDb()) {
    try {
      if (orderStatus) {
        await dbPool.execute(
          `UPDATE orders SET payment_status = ?, order_status = ? WHERE order_id = ?`,
          [paymentStatus, orderStatus, orderId]
        );
      } else {
        await dbPool.execute(
          `UPDATE orders SET payment_status = ? WHERE order_id = ?`,
          [paymentStatus, orderId]
        );
      }
    } catch (err) {
      console.warn('MySQL updateOrder error:', err.message);
    }
  }

  const order = ORDERS_DB.find(o => o.order_id === orderId || o.orderId === orderId);
  if (order) {
    order.payment_status = paymentStatus;
    if (orderStatus) order.order_status = orderStatus;
  }
};

export const updateOrderStatusInDb = async (orderId, orderStatus, estimatedDelivery = null) => {
  if (await ensureDb()) {
    try {
      if (estimatedDelivery) {
        await dbPool.execute(
          `UPDATE orders SET order_status = ?, estimated_delivery = ? WHERE order_id = ?`,
          [orderStatus, estimatedDelivery, orderId]
        );
      } else {
        await dbPool.execute(
          `UPDATE orders SET order_status = ? WHERE order_id = ?`,
          [orderStatus, orderId]
        );
      }
    } catch (err) {
      console.warn('MySQL updateOrderStatus error:', err.message);
    }
  }

  const order = ORDERS_DB.find(o => o.order_id === orderId || o.orderId === orderId);
  if (order) {
    order.order_status = orderStatus;
    if (estimatedDelivery) order.estimated_delivery = estimatedDelivery;
  }
};

export const getAllOrdersFromDb = async () => {
  if (await ensureDb()) {
    try {
      const [orders] = await dbPool.execute(`SELECT * FROM orders ORDER BY created_at DESC, id DESC`);
      const [allItems] = await dbPool.execute(`SELECT * FROM order_items ORDER BY id ASC`);
      const [allPayments] = await dbPool.execute(
        `SELECT id, order_id, user_id, gateway, gateway_order_id, gateway_payment_id, amount, currency, payment_method, status, signature_verified, failure_reason, created_at
         FROM payments ORDER BY id DESC`
      );

      const itemsByOrder = new Map();
      for (const item of allItems) {
        const list = itemsByOrder.get(item.order_id) || [];
        list.push(item);
        itemsByOrder.set(item.order_id, list);
      }

      const paymentByOrder = new Map();
      for (const p of allPayments) {
        if (!paymentByOrder.has(p.order_id)) {
          paymentByOrder.set(p.order_id, {
            id: p.id,
            gateway: p.gateway,
            gateway_order_id: p.gateway_order_id,
            gateway_payment_id: p.gateway_payment_id,
            amount: Number(p.amount),
            currency: p.currency,
            status: p.status,
            signature_verified: Boolean(Number(p.signature_verified)),
            created_at: p.created_at
          });
        }
      }

      return orders.map(order => ({
        ...formatOrderRecord(order, itemsByOrder.get(order.order_id) || []),
        payment: paymentByOrder.get(order.order_id) || null
      }));
    } catch (err) {
      console.warn('MySQL getAllOrders error:', err.message);
    }
  }
  return ORDERS_DB.slice().reverse().map(o => {
    const rawPay = PAYMENTS_DB.slice().reverse().find(p => p.order_id === (o.order_id || o.orderId));
    const safePayment = rawPay ? {
      id: rawPay.id || null,
      gateway: rawPay.gateway || 'PAYU',
      gateway_order_id: rawPay.gateway_order_id || null,
      gateway_payment_id: rawPay.gateway_payment_id || null,
      amount: Number(rawPay.amount ?? o.total_amount ?? 0),
      currency: rawPay.currency || 'INR',
      payment_method: rawPay.payment_method || o.payment_method || 'COD',
      status: rawPay.status || o.payment_status,
      signature_verified: Boolean(rawPay.signature_verified),
      failure_reason: rawPay.failure_reason || null,
      created_at: rawPay.created_at || o.created_at,
      updated_at: rawPay.updated_at || o.updated_at || o.created_at
    } : null;
    return {
      ...formatOrderRecord(o, o.items),
      payment: safePayment
    };
  });
};

// =======================================================
// 6. Payments Reconciliation Repository
// =======================================================
export class PaymentValidationError extends Error {
  constructor(message, status = 400, code = 'PAYMENT_ERROR', extra = {}) {
    super(message);
    this.name = 'PaymentValidationError';
    this.status = status;
    this.code = code;
    Object.assign(this, extra);
  }
}

export const savePaymentRecord = async (paymentData) => {
  const now = new Date().toISOString();
  if (await ensureDb()) {
    try {
      if (paymentData.gateway_payment_id) {
        await dbPool.execute(
          `INSERT INTO payments
           (order_id, user_id, gateway, gateway_order_id, gateway_payment_id, gateway_signature, amount, currency, payment_method, status, signature_verified, failure_reason, last_webhook_event_id)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
           status = VALUES(status),
           payment_method = COALESCE(VALUES(payment_method), payment_method),
           gateway_order_id = COALESCE(VALUES(gateway_order_id), gateway_order_id),
           gateway_signature = COALESCE(VALUES(gateway_signature), gateway_signature),
           signature_verified = GREATEST(signature_verified, VALUES(signature_verified)),
           failure_reason = VALUES(failure_reason),
           last_webhook_event_id = COALESCE(VALUES(last_webhook_event_id), last_webhook_event_id)`,
          [
            paymentData.order_id,
            paymentData.user_id || null,
            paymentData.gateway || 'PAYU',
            paymentData.gateway_order_id || null,
            paymentData.gateway_payment_id,
            paymentData.gateway_signature || null,
            paymentData.amount,
            paymentData.currency || 'INR',
            paymentData.payment_method || null,
            paymentData.status || 'PROCESSING',
            paymentData.signature_verified ? 1 : 0,
            paymentData.failure_reason || null,
            paymentData.last_webhook_event_id || null
          ]
        );
      } else if (paymentData.gateway_order_id) {
        const [existing] = await dbPool.execute(
          `SELECT id FROM payments WHERE gateway_order_id = ? LIMIT 1`,
          [paymentData.gateway_order_id]
        );
        if (existing[0]) {
          await dbPool.execute(
            `UPDATE payments SET status = ?, payment_method = COALESCE(?, payment_method), failure_reason = ?, signature_verified = GREATEST(signature_verified, ?) WHERE id = ?`,
            [
              paymentData.status || 'PROCESSING',
              paymentData.payment_method || null,
              paymentData.failure_reason || null,
              paymentData.signature_verified ? 1 : 0,
              existing[0].id
            ]
          );
        } else {
          await dbPool.execute(
            `INSERT INTO payments
             (order_id, user_id, gateway, gateway_order_id, gateway_payment_id, gateway_signature, amount, currency, payment_method, status, signature_verified, failure_reason)
             VALUES (?, ?, ?, ?, NULL, NULL, ?, ?, ?, ?, ?, ?)`,
            [
              paymentData.order_id,
              paymentData.user_id || null,
              paymentData.gateway || 'PAYU',
              paymentData.gateway_order_id,
              paymentData.amount,
              paymentData.currency || 'INR',
              paymentData.payment_method || 'ONLINE',
              paymentData.status || 'PROCESSING',
              paymentData.signature_verified ? 1 : 0,
              paymentData.failure_reason || null
            ]
          );
        }
      } else {
        await dbPool.execute(
          `INSERT INTO payments
           (order_id, user_id, gateway, gateway_order_id, gateway_payment_id, gateway_signature, amount, currency, payment_method, status, signature_verified, failure_reason)
           VALUES (?, ?, ?, NULL, NULL, NULL, ?, ?, ?, ?, ?, ?)`,
          [
            paymentData.order_id,
            paymentData.user_id || null,
            paymentData.gateway || 'COD',
            paymentData.amount,
            paymentData.currency || 'INR',
            paymentData.payment_method || 'COD',
            paymentData.status || 'PENDING',
            paymentData.signature_verified ? 1 : 0,
            paymentData.failure_reason || null
          ]
        );
      }
      return paymentData;
    } catch (err) {
      console.warn('MySQL savePayment error:', err.message);
    }
  }

  const existingIdx = PAYMENTS_DB.findIndex(p =>
    (paymentData.gateway_payment_id && p.gateway_payment_id === paymentData.gateway_payment_id) ||
    (paymentData.gateway_order_id && p.gateway_order_id === paymentData.gateway_order_id) ||
    (!paymentData.gateway_order_id && !paymentData.gateway_payment_id && p.order_id === paymentData.order_id && p.gateway === (paymentData.gateway || 'COD'))
  );
  if (existingIdx >= 0) {
    PAYMENTS_DB[existingIdx] = {
      ...PAYMENTS_DB[existingIdx],
      ...paymentData,
      updated_at: now
    };
    return PAYMENTS_DB[existingIdx];
  }

  const record = {
    id: PAYMENTS_DB.length + 1,
    currency: 'INR',
    signature_verified: false,
    failure_reason: null,
    last_webhook_event_id: null,
    created_at: now,
    updated_at: now,
    ...paymentData
  };
  PAYMENTS_DB.push(record);
  return record;
};

export const getPaymentByGatewayOrderId = async (gatewayOrderId) => {
  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(`SELECT * FROM payments WHERE gateway_order_id = ?`, [gatewayOrderId]);
      if (rows.length > 0) return rows[0];
    } catch (err) {
      console.warn('MySQL getPayment error:', err.message);
    }
  }
  return PAYMENTS_DB.find(p => p.gateway_order_id === gatewayOrderId);
};

export const getPaymentByOrderId = async (orderId) => {
  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(`SELECT * FROM payments WHERE order_id = ? ORDER BY id DESC`, [orderId]);
      if (rows.length > 0) return rows[0];
    } catch (err) {
      console.warn('MySQL getPaymentByOrderId error:', err.message);
    }
  }
  return PAYMENTS_DB.slice().reverse().find(p => p.order_id === orderId);
};

// Delivery zone lookup helper is defined in checkDeliveryEligibilityByPincode above.

// =======================================================
// 8. Notifications Repository (Idempotent + Ownership-Protected)
// =======================================================
export class NotificationValidationError extends Error {
  constructor(message, status = 400, code = 'NOTIFICATION_ERROR') {
    super(message);
    this.name = 'NotificationValidationError';
    this.status = status;
    this.code = code;
  }
}

let nextInMemoryNotificationId = 1;

const formatNotificationRecord = (row) => ({
  id: Number(row.id),
  user_id: Number(row.user_id),
  order_id: row.order_id || null,
  type: row.type,
  title: row.title,
  message: row.message,
  is_read: Boolean(Number(row.is_read)),
  event_key: row.event_key || null,
  created_at: row.created_at || new Date().toISOString()
});

export const getUserNotificationsFromDb = async (userId) => {
  const numericUserId = Number(userId);
  if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
    throw new NotificationValidationError('Authenticated user is invalid.', 401, 'UNAUTHORIZED');
  }

  let items = [];
  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(
        `SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC, id DESC`,
        [numericUserId]
      );
      items = rows.map(formatNotificationRecord);
      const unreadCount = items.filter(n => !n.is_read).length;
      return { notifications: items, unreadCount };
    } catch (err) {
      console.warn('MySQL getNotifications error:', err.message);
    }
  }

  items = NOTIFICATIONS_DB
    .filter(n => Number(n.user_id) === numericUserId)
    .slice()
    .reverse()
    .map(formatNotificationRecord);
  const unreadCount = items.filter(n => !n.is_read).length;
  return { notifications: items, unreadCount };
};

export const createNotificationInDb = async (notificationData) => {
  const numericUserId = Number(notificationData.user_id);
  if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
    return { duplicate: false, skipped: true };
  }

  const eventKey = notificationData.event_key || null;

  if (await ensureDb()) {
    try {
      const [res] = await dbPool.execute(
        `INSERT INTO notifications (user_id, order_id, type, title, message, event_key, is_read)
         VALUES (?, ?, ?, ?, ?, ?, FALSE)`,
        [
          numericUserId,
          notificationData.order_id || null,
          notificationData.type,
          notificationData.title,
          notificationData.message,
          eventKey
        ]
      );
      const [rows] = await dbPool.execute(`SELECT * FROM notifications WHERE id = ?`, [res.insertId]);
      return {
        duplicate: false,
        notification: formatNotificationRecord(rows[0] || { id: res.insertId, ...notificationData, is_read: false })
      };
    } catch (err) {
      if (err?.code === 'ER_DUP_ENTRY' || err?.errno === 1062) {
        return { duplicate: true };
      }
      console.warn('MySQL createNotification error:', err.message);
    }
  }

  // In-memory idempotent check
  if (eventKey) {
    const existing = NOTIFICATIONS_DB.find(n => n.event_key === eventKey);
    if (existing) {
      return { duplicate: true, notification: formatNotificationRecord(existing) };
    }
  }

  const created = {
    id: nextInMemoryNotificationId++,
    user_id: numericUserId,
    order_id: notificationData.order_id || null,
    type: notificationData.type,
    title: notificationData.title,
    message: notificationData.message,
    event_key: eventKey,
    is_read: false,
    created_at: new Date().toISOString()
  };
  NOTIFICATIONS_DB.push(created);
  return { duplicate: false, notification: formatNotificationRecord(created) };
};

export const notifyOrderStatusEvent = async (order, orderStatus) => {
  if (!order?.user_id || !order?.order_id) return { skipped: true };
  const payload = buildOrderStatusNotification({
    userId: order.user_id,
    orderId: order.order_id,
    orderStatus
  });
  if (!payload) return { skipped: true };

  const created = await createNotificationInDb(payload);
  if (created.duplicate || created.skipped) {
    return { duplicate: Boolean(created.duplicate), dispatched: false };
  }

  await dispatchExternalNotificationChannels({
    toEmail: order.customer_email,
    customerName: order.customer_name,
    orderId: order.order_id,
    title: payload.title,
    message: payload.message,
    orderStatus
  });

  return { duplicate: false, dispatched: true, notification: created.notification };
};

export const markNotificationAsReadInDb = async (userId, notificationId) => {
  const numericUserId = Number(userId);
  const numericId = Number(notificationId);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new NotificationValidationError('Invalid notification ID.', 400, 'INVALID_NOTIFICATION_ID');
  }

  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(`SELECT * FROM notifications WHERE id = ?`, [numericId]);
      const row = rows[0];
      if (!row) {
        throw new NotificationValidationError('Notification not found.', 404, 'NOTIFICATION_NOT_FOUND');
      }
      if (Number(row.user_id) !== numericUserId) {
        throw new NotificationValidationError('You are not authorized to access this notification.', 403, 'NOTIFICATION_FORBIDDEN');
      }
      await dbPool.execute(`UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?`, [numericId, numericUserId]);
      const [updatedRows] = await dbPool.execute(`SELECT * FROM notifications WHERE id = ?`, [numericId]);
      const listState = await getUserNotificationsFromDb(numericUserId);
      return {
        notification: formatNotificationRecord(updatedRows[0]),
        unreadCount: listState.unreadCount
      };
    } catch (err) {
      if (err instanceof NotificationValidationError) throw err;
      console.warn('MySQL markNotificationAsRead error:', err.message);
    }
  }

  const item = NOTIFICATIONS_DB.find(n => Number(n.id) === numericId);
  if (!item) {
    throw new NotificationValidationError('Notification not found.', 404, 'NOTIFICATION_NOT_FOUND');
  }
  if (Number(item.user_id) !== numericUserId) {
    throw new NotificationValidationError('You are not authorized to access this notification.', 403, 'NOTIFICATION_FORBIDDEN');
  }
  item.is_read = true;
  const listState = await getUserNotificationsFromDb(numericUserId);
  return {
    notification: formatNotificationRecord(item),
    unreadCount: listState.unreadCount
  };
};

export const markAllNotificationsAsReadInDb = async (userId) => {
  const numericUserId = Number(userId);
  if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
    throw new NotificationValidationError('Authenticated user is invalid.', 401, 'UNAUTHORIZED');
  }

  if (await ensureDb()) {
    try {
      await dbPool.execute(`UPDATE notifications SET is_read = TRUE WHERE user_id = ? AND is_read = FALSE`, [numericUserId]);
      return await getUserNotificationsFromDb(numericUserId);
    } catch (err) {
      console.warn('MySQL markAllNotificationsAsRead error:', err.message);
    }
  }

  for (const n of NOTIFICATIONS_DB) {
    if (Number(n.user_id) === numericUserId) {
      n.is_read = true;
    }
  }
  return await getUserNotificationsFromDb(numericUserId);
};

// =======================================================
// 9. Admin Dashboard & Store Management Repository
// =======================================================
export class AdminValidationError extends Error {
  constructor(message, status = 400, code = 'ADMIN_VALIDATION_ERROR') {
    super(message);
    this.name = 'AdminValidationError';
    this.status = status;
    this.code = code;
  }
}

const slugifyProductId = (name) => {
  const base = String(name || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 42);
  return base || `pickle-${Date.now()}`;
};

export const getAdminDashboardStatsFromDb = async () => {
  const [products, orders, users, threshold] = await Promise.all([
    getAllProductsFromDb({ includeInactive: true, includeStockNumbers: true }),
    getAllOrdersFromDb(),
    getAllUsersFromDb(),
    getLowStockThresholdFromDb()
  ]);

  const customers = users.filter(u => (u.role || 'CUSTOMER') === 'CUSTOMER');
  const statusCounts = {
    PENDING_APPROVAL: 0,
    ACCEPTED: 0,
    PREPARING: 0,
    OUT_FOR_DELIVERY: 0,
    DELIVERED: 0,
    CANCELLED: 0
  };

  let revenue = 0;
  let paidRevenue = 0;
  let pendingPaymentsCount = 0;
  let pendingPaymentsAmount = 0;

  for (const order of orders) {
    const st = order.order_status || 'PENDING_APPROVAL';
    if (statusCounts[st] !== undefined) {
      statusCounts[st] += 1;
    }
    const amt = Number(order.total_amount ?? 0);
    if (st !== 'CANCELLED') {
      revenue += amt;
      if (order.payment_status === 'SUCCESS') {
        paidRevenue += amt;
      } else if (['PENDING', 'CREATED', 'PROCESSING'].includes(order.payment_status)) {
        pendingPaymentsCount += 1;
        pendingPaymentsAmount += amt;
      }
    }
  }

  let totalStock = 0;
  let inStockCount = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;
  const lowStockProducts = [];
  const outOfStockProducts = [];

  for (const prod of products) {
    for (const v of prod.variants || []) {
      const qty = Math.max(0, Number(v.stock_quantity ?? 0));
      const status = computeStockStatus(qty, threshold);
      totalStock += qty;

      const entry = {
        productId: prod.id,
        productName: prod.name,
        variantId: v.id,
        variantName: v.variant_name,
        stock_quantity: qty,
        stockStatus: status,
        stockLabel: formatStockLabel(status),
        is_active: Boolean(prod.is_active) && Boolean(v.is_active),
        variant_active: Boolean(v.is_active),
        product_active: Boolean(prod.is_active)
      };

      if (status === 'OUT_OF_STOCK') {
        outOfStockCount += 1;
        outOfStockProducts.push(entry);
        lowStockProducts.push(entry);
      } else if (status === 'LOW_STOCK') {
        lowStockCount += 1;
        lowStockProducts.push(entry);
      } else {
        inStockCount += 1;
      }
    }
  }

  lowStockProducts.sort((a, b) => a.stock_quantity - b.stock_quantity);

  return {
    productsCount: products.length,
    activeProductsCount: products.filter(p => p.is_active !== false).length,
    ordersCount: orders.length,
    totalOrders: orders.length,
    pendingOrders: statusCounts.PENDING_APPROVAL,
    acceptedOrders: statusCounts.ACCEPTED,
    preparingOrders: statusCounts.PREPARING,
    outForDeliveryOrders: statusCounts.OUT_OF_DELIVERY,
    deliveredOrders: statusCounts.DELIVERED,
    cancelledOrders: statusCounts.CANCELLED,
    usersCount: users.length,
    totalCustomers: customers.length,
    revenue: Number(revenue.toFixed(2)),
    paidRevenue: Number(paidRevenue.toFixed(2)),
    pendingPaymentsCount,
    pendingPaymentsAmount: Number(pendingPaymentsAmount.toFixed(2)),
    totalStock,
    lowStockThreshold: threshold,
    inStockCount,
    lowStockCount,
    outOfStockCount,
    lowStockProducts,
    outOfStockProducts,
    recentOrders: orders.slice(0, 6)
  };
};

export const getAdminProductsFromDb = async () => {
  return await getAllProductsFromDb({ includeInactive: true, includeStockNumbers: true });
};

export const adminCreateProductInDb = async (payload = {}) => {
  const name = String(payload.name || '').trim();
  const basePrice = Number(payload.price ?? payload.base_price);
  if (!name) {
    throw new AdminValidationError('Product name is required.', 400, 'INVALID_PRODUCT_NAME');
  }
  if (!Number.isFinite(basePrice) || basePrice <= 0) {
    throw new AdminValidationError('Product price must be greater than 0.', 400, 'INVALID_PRODUCT_PRICE');
  }

  let productId = payload.id ? slugifyProductId(payload.id) : slugifyProductId(name);
  const category = String(payload.category || 'veg-pickles').trim();
  const oldPrice = payload.oldPrice !== undefined && payload.oldPrice !== '' && payload.oldPrice !== null
    ? Number(payload.oldPrice)
    : null;
  const discount = payload.discount ? String(payload.discount).trim() : null;
  const image = String(payload.image || payload.image_url || '/images/mango_pickle.png').trim();
  const isVeg = payload.isVeg !== undefined ? Boolean(payload.isVeg) : category !== 'non-veg-pickles';
  const isBestSeller = Boolean(payload.isBestSeller);
  const isActive = payload.is_active !== undefined ? Boolean(payload.is_active) : true;
  const shortDescription = String(payload.shortDescription || payload.short_description || `${name} crafted in small homemade batches.`).trim();
  const description = String(payload.description || shortDescription).trim();
  const ingredients = String(payload.ingredients || 'Fresh ingredients, cold-pressed oil, homemade spices & salt.').trim();
  const storageInstructions = String(payload.storageInstructions || 'Store in a cool dry place. Always use a clean dry spoon.').trim();
  const shippingInfo = String(payload.shippingInfo || 'Dispatched in leakproof food-grade sealed jars within 24 hours.').trim();

  const rawVariants = Array.isArray(payload.variants) && payload.variants.length > 0
    ? payload.variants
    : [
        { variant_name: '250g', price: Math.max(50, Math.round(basePrice * 0.55)), stock_quantity: 50, is_active: true },
        { variant_name: '500g', price: basePrice, stock_quantity: Number(payload.stock ?? 50), is_active: true },
        { variant_name: '1kg', price: Math.round(basePrice * 1.9), stock_quantity: 40, is_active: true }
      ];

  const normalizedVariants = rawVariants.map(v => {
    const vName = String(v.variant_name || v.weight || '500g').trim();
    const vPrice = Number(v.price);
    const vStock = Number(v.stock_quantity ?? 0);
    if (!vName || !Number.isFinite(vPrice) || vPrice <= 0) {
      throw new AdminValidationError(`Invalid price for variant ${vName || 'unknown'}.`, 400, 'INVALID_VARIANT');
    }
    if (!Number.isInteger(vStock) || vStock < 0) {
      throw new AdminValidationError(`Invalid stock quantity for variant ${vName}.`, 400, 'INVALID_STOCK');
    }
    return {
      variant_name: vName,
      price: vPrice,
      stock_quantity: vStock,
      is_active: v.is_active !== undefined ? Boolean(v.is_active) : true
    };
  });

  if (await ensureDb()) {
    const conn = await dbPool.getConnection();
    try {
      await conn.beginTransaction();
      const [existing] = await conn.execute(`SELECT id FROM products WHERE id = ?`, [productId]);
      if (existing.length > 0) {
        productId = `${productId}-${Date.now().toString().slice(-4)}`;
      }

      await conn.execute(
        `INSERT INTO products
          (id, name, category, base_price, old_price, rating, reviews_count, is_veg, is_bestseller, is_active, discount, image_url, short_description, description, ingredients, storage_info, shipping_info)
         VALUES (?, ?, ?, ?, ?, 5.0, 0, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          productId, name, category, basePrice, oldPrice,
          isVeg ? 1 : 0, isBestSeller ? 1 : 0, isActive ? 1 : 0, discount,
          image, shortDescription, description, ingredients, storageInstructions, shippingInfo
        ]
      );

      for (const v of normalizedVariants) {
        const sku = `AHF-${productId.toUpperCase()}-${v.variant_name.toUpperCase()}-${Date.now().toString().slice(-3)}`;
        await conn.execute(
          `INSERT INTO product_variants (product_id, variant_name, price, stock_quantity, sku, is_active)
           VALUES (?, ?, ?, ?, ?, ?)`,
          [productId, v.variant_name, v.price, v.stock_quantity, sku, v.is_active ? 1 : 0]
        );
      }
      await conn.commit();
      return await getProductByIdFromDb(productId) || (await getAdminProductsFromDb()).find(p => p.id === productId);
    } catch (err) {
      await conn.rollback().catch(() => {});
      if (err instanceof AdminValidationError) throw err;
      throw new AdminValidationError(`Failed to create product: ${err.message}`, 500, 'CREATE_PRODUCT_FAILED');
    } finally {
      conn.release();
    }
  }

  if (PRODUCTS_DB.some(p => p.id === productId)) {
    productId = `${productId}-${Date.now().toString().slice(-4)}`;
  }

  const weightPrices = {};
  const variantStock = {};
  const disabledVariants = [];
  for (const v of normalizedVariants) {
    weightPrices[v.variant_name] = v.price;
    variantStock[v.variant_name] = v.stock_quantity;
    if (!v.is_active) disabledVariants.push(v.variant_name);
  }

  const newProduct = {
    id: productId,
    name,
    category,
    categoryName: category === 'non-veg-pickles' ? 'Non-Veg Pickles' : 'Veg Pickles',
    subcategory: 'traditional-pickles',
    price: basePrice,
    oldPrice,
    discount,
    rating: 5.0,
    reviewsCount: 0,
    image,
    weights: normalizedVariants.map(v => v.variant_name),
    weightPrices,
    variantStock,
    disabledVariants,
    isVeg,
    isBestSeller,
    is_active: isActive,
    stock: variantStock['500g'] ?? normalizedVariants[0].stock_quantity,
    shortDescription,
    description,
    ingredients,
    storageInstructions,
    shippingInfo,
    reviews: []
  };

  PRODUCTS_DB.push(newProduct);
  return {
    ...newProduct,
    variants: getInMemoryVariantsForProduct(newProduct)
  };
};

export const adminUpdateProductInDb = async (productId, payload = {}) => {
  const normalizedId = String(productId || '').trim();
  if (!normalizedId) {
    throw new AdminValidationError('Product ID is required.', 400, 'INVALID_PRODUCT_ID');
  }

  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(`SELECT * FROM products WHERE id = ?`, [normalizedId]);
      const current = rows[0];
      if (!current) {
        throw new AdminValidationError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
      }

      const name = payload.name !== undefined ? String(payload.name).trim() : current.name;
      const category = payload.category !== undefined ? String(payload.category).trim() : current.category;
      const basePrice = payload.price !== undefined || payload.base_price !== undefined
        ? Number(payload.price ?? payload.base_price)
        : Number(current.base_price);
      if (!name || !Number.isFinite(basePrice) || basePrice <= 0) {
        throw new AdminValidationError('Valid product name and positive price are required.', 400, 'INVALID_PRODUCT_DATA');
      }

      const oldPrice = payload.oldPrice !== undefined
        ? (payload.oldPrice === null || payload.oldPrice === '' ? null : Number(payload.oldPrice))
        : current.old_price;
      const discount = payload.discount !== undefined ? (payload.discount || null) : current.discount;
      const imageUrl = payload.image !== undefined || payload.image_url !== undefined
        ? String(payload.image ?? payload.image_url).trim()
        : current.image_url;
      const isVeg = payload.isVeg !== undefined ? (payload.isVeg ? 1 : 0) : current.is_veg;
      const isBestSeller = payload.isBestSeller !== undefined ? (payload.isBestSeller ? 1 : 0) : current.is_bestseller;
      const isActive = payload.is_active !== undefined ? (payload.is_active ? 1 : 0) : current.is_active;
      const shortDescription = payload.shortDescription !== undefined ? String(payload.shortDescription) : current.short_description;
      const description = payload.description !== undefined ? String(payload.description) : current.description;
      const ingredients = payload.ingredients !== undefined ? String(payload.ingredients) : current.ingredients;
      const storageInfo = payload.storageInstructions !== undefined ? String(payload.storageInstructions) : current.storage_info;
      const shippingInfo = payload.shippingInfo !== undefined ? String(payload.shippingInfo) : current.shipping_info;

      await dbPool.execute(
        `UPDATE products
         SET name = ?, category = ?, base_price = ?, old_price = ?, is_veg = ?, is_bestseller = ?,
             is_active = ?, discount = ?, image_url = ?, short_description = ?, description = ?,
             ingredients = ?, storage_info = ?, shipping_info = ?
         WHERE id = ?`,
        [
          name, category, basePrice, oldPrice, isVeg, isBestSeller,
          isActive, discount, imageUrl, shortDescription, description,
          ingredients, storageInfo, shippingInfo, normalizedId
        ]
      );

      if (Array.isArray(payload.variants)) {
        for (const v of payload.variants) {
          if (v.id) {
            await adminUpdateVariantInDb(normalizedId, v.id, v);
          } else if (v.variant_name) {
            await adminAddVariantInDb(normalizedId, v);
          }
        }
      }

      const all = await getAdminProductsFromDb();
      return all.find(p => p.id === normalizedId);
    } catch (err) {
      if (err instanceof AdminValidationError) throw err;
      throw new AdminValidationError(`Failed to update product: ${err.message}`, 500, 'UPDATE_PRODUCT_FAILED');
    }
  }

  const product = PRODUCTS_DB.find(p => p.id === normalizedId);
  if (!product) {
    throw new AdminValidationError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
  }

  if (payload.name !== undefined) {
    const trimmed = String(payload.name).trim();
    if (!trimmed) throw new AdminValidationError('Product name cannot be empty.', 400, 'INVALID_PRODUCT_NAME');
    product.name = trimmed;
  }
  if (payload.category !== undefined) {
    product.category = String(payload.category).trim();
    product.categoryName = product.category === 'non-veg-pickles' ? 'Non-Veg Pickles' : 'Veg Pickles';
  }
  if (payload.price !== undefined || payload.base_price !== undefined) {
    const numPrice = Number(payload.price ?? payload.base_price);
    if (!Number.isFinite(numPrice) || numPrice <= 0) {
      throw new AdminValidationError('Product price must be greater than 0.', 400, 'INVALID_PRODUCT_PRICE');
    }
    product.price = numPrice;
    if (product.weightPrices?.['500g'] !== undefined) {
      product.weightPrices['500g'] = numPrice;
    }
  }
  if (payload.oldPrice !== undefined) product.oldPrice = payload.oldPrice === '' || payload.oldPrice === null ? null : Number(payload.oldPrice);
  if (payload.discount !== undefined) product.discount = payload.discount || null;
  if (payload.image !== undefined || payload.image_url !== undefined) product.image = String(payload.image ?? payload.image_url).trim();
  if (payload.isVeg !== undefined) product.isVeg = Boolean(payload.isVeg);
  if (payload.isBestSeller !== undefined) product.isBestSeller = Boolean(payload.isBestSeller);
  if (payload.is_active !== undefined) product.is_active = Boolean(payload.is_active);
  if (payload.shortDescription !== undefined) product.shortDescription = String(payload.shortDescription);
  if (payload.description !== undefined) product.description = String(payload.description);
  if (payload.ingredients !== undefined) product.ingredients = String(payload.ingredients);
  if (payload.storageInstructions !== undefined) product.storageInstructions = String(payload.storageInstructions);
  if (payload.shippingInfo !== undefined) product.shippingInfo = String(payload.shippingInfo);

  if (Array.isArray(payload.variants)) {
    for (const v of payload.variants) {
      if (v.id) {
        await adminUpdateVariantInDb(normalizedId, v.id, v);
      } else if (v.variant_name) {
        await adminAddVariantInDb(normalizedId, v);
      }
    }
  }

  return (await getAdminProductsFromDb()).find(p => p.id === normalizedId);
};

export const adminToggleProductStatusInDb = async (productId, isActive) => {
  return await adminUpdateProductInDb(productId, { is_active: Boolean(isActive) });
};

export const adminAddVariantInDb = async (productId, payload = {}) => {
  const normalizedProductId = String(productId || '').trim();
  const variantName = String(payload.variant_name || payload.weight || '').trim();
  const price = Number(payload.price);
  const stockQuantity = Number(payload.stock_quantity ?? 0);
  const isActive = payload.is_active !== undefined ? Boolean(payload.is_active) : true;

  if (!normalizedProductId || !variantName) {
    throw new AdminValidationError('Product ID and variant name are required.', 400, 'INVALID_VARIANT');
  }
  if (!Number.isFinite(price) || price <= 0) {
    throw new AdminValidationError('Variant price must be greater than 0.', 400, 'INVALID_VARIANT_PRICE');
  }
  if (!Number.isInteger(stockQuantity) || stockQuantity < 0) {
    throw new AdminValidationError('Variant stock must be a non-negative integer.', 400, 'INVALID_VARIANT_STOCK');
  }

  if (await ensureDb()) {
    try {
      const [prods] = await dbPool.execute(`SELECT id FROM products WHERE id = ?`, [normalizedProductId]);
      if (prods.length === 0) {
        throw new AdminValidationError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
      }
      const sku = `AHF-${normalizedProductId.toUpperCase()}-${variantName.toUpperCase()}-${Date.now().toString().slice(-3)}`;
      await dbPool.execute(
        `INSERT INTO product_variants (product_id, variant_name, price, stock_quantity, sku, is_active)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [normalizedProductId, variantName, price, stockQuantity, sku, isActive ? 1 : 0]
      );
      return (await getAdminProductsFromDb()).find(p => p.id === normalizedProductId);
    } catch (err) {
      if (err instanceof AdminValidationError) throw err;
      throw new AdminValidationError(`Failed to add variant: ${err.message}`, 400, 'ADD_VARIANT_FAILED');
    }
  }

  const product = PRODUCTS_DB.find(p => p.id === normalizedProductId);
  if (!product) {
    throw new AdminValidationError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
  }
  product.weights = Array.isArray(product.weights) ? [...product.weights] : [];
  if (!product.weights.includes(variantName)) {
    product.weights.push(variantName);
  }
  product.weightPrices = { ...(product.weightPrices || {}), [variantName]: price };
  product.variantStock = { ...(product.variantStock || {}), [variantName]: stockQuantity };
  product.disabledVariants = (product.disabledVariants || []).filter(w => w !== variantName);
  if (!isActive) product.disabledVariants.push(variantName);

  return (await getAdminProductsFromDb()).find(p => p.id === normalizedProductId);
};

export const adminUpdateVariantInDb = async (productId, variantId, payload = {}) => {
  const normalizedProductId = String(productId || '').trim();
  const numericVariantId = Number(variantId);
  if (!normalizedProductId || !Number.isInteger(numericVariantId) || numericVariantId <= 0) {
    throw new AdminValidationError('Invalid product or variant ID.', 400, 'INVALID_VARIANT_ID');
  }

  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(
        `SELECT * FROM product_variants WHERE id = ? AND product_id = ?`,
        [numericVariantId, normalizedProductId]
      );
      const current = rows[0];
      if (!current) {
        throw new AdminValidationError('Product variant not found.', 404, 'VARIANT_NOT_FOUND');
      }

      const nextName = payload.variant_name !== undefined ? String(payload.variant_name).trim() : current.variant_name;
      const nextPrice = payload.price !== undefined ? Number(payload.price) : Number(current.price);
      const nextStock = payload.stock_quantity !== undefined ? Number(payload.stock_quantity) : Number(current.stock_quantity);
      const nextActive = payload.is_active !== undefined ? (payload.is_active ? 1 : 0) : current.is_active;

      if (!nextName || !Number.isFinite(nextPrice) || nextPrice <= 0) {
        throw new AdminValidationError('Variant price must be positive.', 400, 'INVALID_VARIANT_PRICE');
      }
      if (!Number.isInteger(nextStock) || nextStock < 0) {
        throw new AdminValidationError('Stock quantity must be a non-negative integer.', 400, 'INVALID_VARIANT_STOCK');
      }

      await dbPool.execute(
        `UPDATE product_variants SET variant_name = ?, price = ?, stock_quantity = ?, is_active = ? WHERE id = ? AND product_id = ?`,
        [nextName, nextPrice, nextStock, nextActive, numericVariantId, normalizedProductId]
      );

      if (String(nextName).toLowerCase() === '500g') {
        await dbPool.execute(`UPDATE products SET base_price = ? WHERE id = ?`, [nextPrice, normalizedProductId]);
      }

      return (await getAdminProductsFromDb()).find(p => p.id === normalizedProductId);
    } catch (err) {
      if (err instanceof AdminValidationError) throw err;
      throw new AdminValidationError(`Failed to update variant: ${err.message}`, 400, 'UPDATE_VARIANT_FAILED');
    }
  }

  const product = PRODUCTS_DB.find(p => p.id === normalizedProductId);
  if (!product) {
    throw new AdminValidationError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
  }
  const variants = getInMemoryVariantsForProduct(product);
  const target = variants.find(v => v.id === numericVariantId);
  if (!target) {
    throw new AdminValidationError('Product variant not found.', 404, 'VARIANT_NOT_FOUND');
  }

  const wName = target.variant_name;
  if (payload.price !== undefined) {
    const pNum = Number(payload.price);
    if (!Number.isFinite(pNum) || pNum <= 0) {
      throw new AdminValidationError('Variant price must be positive.', 400, 'INVALID_VARIANT_PRICE');
    }
    product.weightPrices = { ...(product.weightPrices || {}), [wName]: pNum };
    if (String(wName).toLowerCase() === '500g') {
      product.price = pNum;
    }
  }
  if (payload.stock_quantity !== undefined) {
    const sNum = Number(payload.stock_quantity);
    if (!Number.isInteger(sNum) || sNum < 0) {
      throw new AdminValidationError('Stock quantity must be a non-negative integer.', 400, 'INVALID_VARIANT_STOCK');
    }
    product.variantStock = { ...syncInMemoryProductVariantStock(product) };
    product.variantStock[wName] = sNum;
    if (String(wName).toLowerCase() === '500g') {
      product.stock = sNum;
      product._synced500Stock = sNum;
    }
  }
  if (payload.is_active !== undefined) {
    product.disabledVariants = (product.disabledVariants || []).filter(w => w !== wName);
    if (!payload.is_active) {
      product.disabledVariants.push(wName);
    }
  }

  return (await getAdminProductsFromDb()).find(p => p.id === normalizedProductId);
};

export const getAdminCustomersFromDb = async () => {
  const [users, orders] = await Promise.all([
    getAllUsersFromDb(),
    getAllOrdersFromDb()
  ]);

  const statsByUser = new Map();
  for (const order of orders) {
    const uid = Number(order.user_id);
    if (!uid) continue;
    const prev = statsByUser.get(uid) || { ordersCount: 0, totalSpent: 0 };
    prev.ordersCount += 1;
    if (order.order_status !== 'CANCELLED') {
      prev.totalSpent = Number((prev.totalSpent + Number(order.total_amount ?? 0)).toFixed(2));
    }
    statsByUser.set(uid, prev);
  }

  // Strictly sanitized users only — password/password_hash are never included
  return users.map(u => {
    const s = statsByUser.get(Number(u.id)) || { ordersCount: 0, totalSpent: 0 };
    return {
      ...u,
      ordersCount: s.ordersCount,
      totalSpent: s.totalSpent
    };
  });
};

export const getAdminCustomerOrdersFromDb = async (userId) => {
  const numericUserId = Number(userId);
  if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
    throw new AdminValidationError('Invalid customer ID.', 400, 'INVALID_CUSTOMER_ID');
  }

  const users = await getAllUsersFromDb();
  const customer = users.find(u => Number(u.id) === numericUserId);
  if (!customer) {
    throw new AdminValidationError('Customer not found.', 404, 'CUSTOMER_NOT_FOUND');
  }

  const orders = await getUserOrdersFromDb(numericUserId);
  return { customer, orders };
};

export const adminToggleCustomerStatusInDb = async (targetUserId, isActive, actingAdminId) => {
  const numericTargetId = Number(targetUserId);
  if (!Number.isInteger(numericTargetId) || numericTargetId <= 0) {
    throw new AdminValidationError('Invalid user ID.', 400, 'INVALID_USER_ID');
  }
  if (Number(actingAdminId) === numericTargetId && !isActive) {
    throw new AdminValidationError('Administrators cannot deactivate their own account.', 400, 'CANNOT_SELF_DEACTIVATE');
  }

  const existing = await findUserById(numericTargetId);
  if (!existing) {
    throw new AdminValidationError('Customer account not found.', 404, 'CUSTOMER_NOT_FOUND');
  }

  const updated = await updateUserStatus(numericTargetId, Boolean(isActive));
  return sanitizeUser(updated);
};

export const getAdminPaymentsFromDb = async () => {
  const orders = await getAllOrdersFromDb();

  // Never include gateway_signature or sensitive credentials
  return orders.map(order => ({
    order_id: order.order_id,
    user_id: order.user_id,
    customer_name: order.customer_name,
    customer_email: order.customer_email,
    amount: Number(order.total_amount ?? 0),
    currency: order.payment?.currency || 'INR',
    payment_method: order.payment?.payment_method || order.payment_method || 'COD',
    payment_status: order.payment_status || 'PENDING',
    order_status: order.order_status,
    gateway: order.payment?.gateway || (order.payment_method === 'COD' ? 'COD' : 'PAYU'),
    gateway_order_id: order.payment?.gateway_order_id || null,
    gateway_payment_id: order.payment?.gateway_payment_id || null,
    gateway_reference:
      order.payment?.gateway_payment_id ||
      order.payment?.gateway_order_id ||
      (order.payment_method === 'COD' ? `COD-${order.order_id}` : 'PENDING_INIT'),
    failure_reason: order.payment?.failure_reason || null,
    signature_verified: Boolean(order.payment?.signature_verified),
    date: order.payment?.updated_at || order.payment?.created_at || order.created_at,
    created_at: order.payment?.created_at || order.created_at,
    updated_at: order.payment?.updated_at || order.updated_at || order.created_at
  }));
};

export const getAdminDeliveryZonesFromDb = async () => {
  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(`SELECT * FROM delivery_zones ORDER BY id ASC`);
      return rows.map(z => ({
        id: Number(z.id),
        zone_name: z.zone_name,
        pincode: z.pincode,
        delivery_fee: Number(z.delivery_fee),
        estimated_hours: Number(z.estimated_hours),
        bulk_free_delivery_threshold: Number(z.bulk_free_delivery_threshold ?? 500),
        is_active: Boolean(Number(z.is_active))
      }));
    } catch (err) {
      console.warn('MySQL getAdminDeliveryZones error:', err.message);
    }
  }
  return DELIVERY_ZONES_DB.map(z => ({ ...z }));
};

export const adminCreateDeliveryZoneInDb = async (payload = {}) => {
  const zoneName = String(payload.zone_name || '').trim();
  const pincode = String(payload.pincode || '').trim();
  const deliveryFee = Number(payload.delivery_fee ?? 0);
  const estimatedHours = Number(payload.estimated_hours ?? 48);
  const threshold = Number(payload.bulk_free_delivery_threshold ?? 500);
  const isActive = payload.is_active !== undefined ? Boolean(payload.is_active) : true;

  if (!zoneName) throw new AdminValidationError('Zone name is required.', 400, 'INVALID_ZONE_NAME');
  if (!/^\d{6}$/.test(pincode) || pincode === '000000') {
    throw new AdminValidationError('Valid 6-digit pincode is required.', 400, 'INVALID_PINCODE');
  }
  if (!Number.isFinite(deliveryFee) || deliveryFee < 0) {
    throw new AdminValidationError('Delivery fee must be non-negative.', 400, 'INVALID_FEE');
  }

  if (await ensureDb()) {
    try {
      const [res] = await dbPool.execute(
        `INSERT INTO delivery_zones (zone_name, pincode, delivery_fee, estimated_hours, bulk_free_delivery_threshold, is_active)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [zoneName, pincode, deliveryFee, estimatedHours, threshold, isActive ? 1 : 0]
      );
      const all = await getAdminDeliveryZonesFromDb();
      return all.find(z => z.id === res.insertId) || all.find(z => z.pincode === pincode);
    } catch (err) {
      if (err?.code === 'ER_DUP_ENTRY' || err?.errno === 1062) {
        throw new AdminValidationError(`Pincode ${pincode} already exists in delivery zones.`, 409, 'DUPLICATE_PINCODE');
      }
      throw new AdminValidationError(`Failed to create delivery zone: ${err.message}`, 400, 'CREATE_ZONE_FAILED');
    }
  }

  if (DELIVERY_ZONES_DB.some(z => z.pincode === pincode)) {
    throw new AdminValidationError(`Pincode ${pincode} already exists in delivery zones.`, 409, 'DUPLICATE_PINCODE');
  }
  const newZone = {
    id: DELIVERY_ZONES_DB.reduce((max, z) => Math.max(max, Number(z.id || 0)), 0) + 1,
    zone_name: zoneName,
    pincode,
    delivery_fee: deliveryFee,
    estimated_hours: estimatedHours,
    bulk_free_delivery_threshold: threshold,
    is_active: isActive
  };
  DELIVERY_ZONES_DB.push(newZone);
  return { ...newZone };
};

export const adminUpdateDeliveryZoneInDb = async (zoneId, payload = {}) => {
  const numericZoneId = Number(zoneId);
  if (!Number.isInteger(numericZoneId) || numericZoneId <= 0) {
    throw new AdminValidationError('Invalid delivery zone ID.', 400, 'INVALID_ZONE_ID');
  }

  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(`SELECT * FROM delivery_zones WHERE id = ?`, [numericZoneId]);
      const current = rows[0];
      if (!current) {
        throw new AdminValidationError('Delivery zone not found.', 404, 'ZONE_NOT_FOUND');
      }
      const nextName = payload.zone_name !== undefined ? String(payload.zone_name).trim() : current.zone_name;
      const nextFee = payload.delivery_fee !== undefined ? Number(payload.delivery_fee) : Number(current.delivery_fee);
      const nextHours = payload.estimated_hours !== undefined ? Number(payload.estimated_hours) : Number(current.estimated_hours);
      const nextThreshold = payload.bulk_free_delivery_threshold !== undefined
        ? Number(payload.bulk_free_delivery_threshold)
        : Number(current.bulk_free_delivery_threshold);
      const nextActive = payload.is_active !== undefined ? (payload.is_active ? 1 : 0) : current.is_active;

      await dbPool.execute(
        `UPDATE delivery_zones
         SET zone_name = ?, delivery_fee = ?, estimated_hours = ?, bulk_free_delivery_threshold = ?, is_active = ?
         WHERE id = ?`,
        [nextName, nextFee, nextHours, nextThreshold, nextActive, numericZoneId]
      );
      const all = await getAdminDeliveryZonesFromDb();
      return all.find(z => z.id === numericZoneId);
    } catch (err) {
      if (err instanceof AdminValidationError) throw err;
      throw new AdminValidationError(`Failed to update delivery zone: ${err.message}`, 400, 'UPDATE_ZONE_FAILED');
    }
  }

  const zone = DELIVERY_ZONES_DB.find(z => Number(z.id) === numericZoneId);
  if (!zone) {
    throw new AdminValidationError('Delivery zone not found.', 404, 'ZONE_NOT_FOUND');
  }
  if (payload.zone_name !== undefined) zone.zone_name = String(payload.zone_name).trim();
  if (payload.delivery_fee !== undefined) zone.delivery_fee = Number(payload.delivery_fee);
  if (payload.estimated_hours !== undefined) zone.estimated_hours = Number(payload.estimated_hours);
  if (payload.bulk_free_delivery_threshold !== undefined) zone.bulk_free_delivery_threshold = Number(payload.bulk_free_delivery_threshold);
  if (payload.is_active !== undefined) zone.is_active = Boolean(payload.is_active);
  return { ...zone };
};

// =======================================================
// 8. Admin Inventory Management Repository
// =======================================================
export const getAdminInventoryOverviewFromDb = async () => {
  const [products, threshold] = await Promise.all([
    getAdminProductsFromDb(),
    getLowStockThresholdFromDb()
  ]);

  let totalStock = 0;
  let inStockCount = 0;
  let lowStockCount = 0;
  let outOfStockCount = 0;
  const items = [];

  for (const prod of products) {
    for (const v of prod.variants || []) {
      const qty = Math.max(0, Number(v.stock_quantity ?? 0));
      const status = computeStockStatus(qty, threshold);
      totalStock += qty;
      if (status === 'OUT_OF_STOCK') outOfStockCount += 1;
      else if (status === 'LOW_STOCK') lowStockCount += 1;
      else inStockCount += 1;

      items.push({
        productId: prod.id,
        productName: prod.name,
        category: prod.category,
        image: prod.image,
        product_active: Boolean(prod.is_active !== false),
        variantId: v.id,
        variantName: v.variant_name,
        price: Number(v.price),
        stock_quantity: qty,
        stockStatus: status,
        stockLabel: formatStockLabel(status),
        is_active: Boolean(v.is_active),
        sku: v.sku || null
      });
    }
  }

  return {
    low_stock_threshold: threshold,
    summary: {
      totalStock,
      totalVariants: items.length,
      inStockCount,
      lowStockCount,
      outOfStockCount
    },
    items
  };
};

export const adminAdjustVariantStockInDb = async (variantId, payload = {}) => {
  const numericVariantId = Number(variantId);
  if (!Number.isInteger(numericVariantId) || numericVariantId <= 0) {
    throw new AdminValidationError('Invalid variant ID.', 400, 'INVALID_VARIANT_ID');
  }

  const mode = String(payload.mode || 'SET').toUpperCase();
  if (!['SET', 'INCREASE', 'DECREASE'].includes(mode)) {
    throw new AdminValidationError('Stock adjustment mode must be SET, INCREASE, or DECREASE.', 400, 'INVALID_STOCK_MODE');
  }

  const hasQtyChange = payload.quantity !== undefined || payload.delta !== undefined;
  const rawValue = payload.quantity !== undefined ? Number(payload.quantity) : Number(payload.delta);
  if (hasQtyChange) {
    if (!Number.isInteger(rawValue) || rawValue < 0 || (mode !== 'SET' && rawValue <= 0)) {
      throw new AdminValidationError(
        mode === 'SET'
          ? 'Stock quantity must be a non-negative integer.'
          : 'Stock adjustment amount must be a positive integer.',
        400,
        'INVALID_VARIANT_STOCK'
      );
    }
  } else if (payload.is_active === undefined) {
    throw new AdminValidationError('Either quantity/delta or is_active must be provided.', 400, 'INVALID_INVENTORY_PAYLOAD');
  }

  if (await ensureDb()) {
    const conn = await dbPool.getConnection();
    try {
      await conn.beginTransaction();
      const [rows] = await conn.execute(
        `SELECT * FROM product_variants WHERE id = ? FOR UPDATE`,
        [numericVariantId]
      );
      const current = rows[0];
      if (!current) {
        throw new AdminValidationError('Product variant not found.', 404, 'VARIANT_NOT_FOUND');
      }

      let nextStock = Number(current.stock_quantity ?? 0);
      if (hasQtyChange) {
        if (mode === 'SET') nextStock = rawValue;
        else if (mode === 'INCREASE') nextStock += rawValue;
        else if (mode === 'DECREASE') nextStock -= rawValue;
      }

      if (nextStock < 0) {
        throw new AdminValidationError('Cannot decrease stock below 0.', 400, 'INSUFFICIENT_STOCK');
      }

      const nextActive = payload.is_active !== undefined ? (payload.is_active ? 1 : 0) : current.is_active;
      await conn.execute(
        `UPDATE product_variants SET stock_quantity = ?, is_active = ? WHERE id = ?`,
        [nextStock, nextActive, numericVariantId]
      );
      await conn.commit();

      const overview = await getAdminInventoryOverviewFromDb();
      return {
        updatedItem: overview.items.find(i => i.variantId === numericVariantId) || null,
        overview
      };
    } catch (err) {
      await conn.rollback().catch(() => {});
      if (err instanceof AdminValidationError) throw err;
      throw new AdminValidationError(`Failed to adjust stock: ${err.message}`, 400, 'INVENTORY_UPDATE_FAILED');
    } finally {
      conn.release();
    }
  }

  // In-memory fallback
  let matchedProduct = null;
  let matchedVariant = null;
  for (const prod of PRODUCTS_DB) {
    const variants = getInMemoryVariantsForProduct(prod, { includeInactive: true });
    const found = variants.find(v => Number(v.id) === numericVariantId);
    if (found) {
      matchedProduct = prod;
      matchedVariant = found;
      break;
    }
  }

  if (!matchedProduct || !matchedVariant) {
    throw new AdminValidationError('Product variant not found.', 404, 'VARIANT_NOT_FOUND');
  }

  let nextStock = Number(matchedVariant.stock_quantity ?? 0);
  if (hasQtyChange) {
    if (mode === 'SET') nextStock = rawValue;
    else if (mode === 'INCREASE') nextStock += rawValue;
    else if (mode === 'DECREASE') nextStock -= rawValue;
  }

  if (nextStock < 0) {
    throw new AdminValidationError('Cannot decrease stock below 0.', 400, 'INSUFFICIENT_STOCK');
  }

  matchedProduct.variantStock = { ...syncInMemoryProductVariantStock(matchedProduct) };
  matchedProduct.variantStock[matchedVariant.variant_name] = nextStock;
  if (String(matchedVariant.variant_name).toLowerCase() === '500g') {
    matchedProduct.stock = nextStock;
    matchedProduct._synced500Stock = nextStock;
  }

  if (payload.is_active !== undefined) {
    matchedProduct.disabledVariants = (matchedProduct.disabledVariants || []).filter(
      w => w !== matchedVariant.variant_name
    );
    if (!payload.is_active) {
      matchedProduct.disabledVariants.push(matchedVariant.variant_name);
    }
  }

  const overview = await getAdminInventoryOverviewFromDb();
  return {
    updatedItem: overview.items.find(i => i.variantId === numericVariantId) || null,
    overview
  };
};

export const adminDeactivateOutOfStockVariantsInDb = async (productId = null) => {
  const normalizedProductId = productId ? String(productId).trim() : null;
  let deactivatedCount = 0;

  if (await ensureDb()) {
    try {
      const [res] = normalizedProductId
        ? await dbPool.execute(
            `UPDATE product_variants SET is_active = FALSE WHERE stock_quantity <= 0 AND is_active = TRUE AND product_id = ?`,
            [normalizedProductId]
          )
        : await dbPool.execute(
            `UPDATE product_variants SET is_active = FALSE WHERE stock_quantity <= 0 AND is_active = TRUE`
          );
      deactivatedCount = Number(res.affectedRows || 0);
      return {
        deactivatedCount,
        overview: await getAdminInventoryOverviewFromDb()
      };
    } catch (err) {
      throw new AdminValidationError(`Failed to deactivate out-of-stock variants: ${err.message}`, 500, 'DEACTIVATE_FAILED');
    }
  }

  for (const prod of PRODUCTS_DB) {
    if (normalizedProductId && prod.id !== normalizedProductId) continue;
    const variants = getInMemoryVariantsForProduct(prod, { includeInactive: true });
    for (const v of variants) {
      if (Number(v.stock_quantity ?? 0) <= 0 && v.is_active) {
        prod.disabledVariants = prod.disabledVariants || [];
        if (!prod.disabledVariants.includes(v.variant_name)) {
          prod.disabledVariants.push(v.variant_name);
          deactivatedCount += 1;
        }
      }
    }
  }

  return {
    deactivatedCount,
    overview: await getAdminInventoryOverviewFromDb()
  };
};

// =======================================================
// 9. Secure PayU Payment Lifecycle & Webhook Idempotency
// =======================================================
export const createPayuCheckoutSessionInDb = async (
  userId,
  orderId,
  { surl, furl, frontendOrigin = '', buildRequestFn }
) => {
  const numericUserId = Number(userId);
  const normalizedOrderId = String(orderId || '').trim();
  if (!normalizedOrderId) {
    throw new PaymentValidationError('Order ID is required.', 400, 'INVALID_ORDER_ID');
  }

  const order = await getUserOrderByIdFromDb(numericUserId, normalizedOrderId, 'CUSTOMER');
  if (order.order_status === 'CANCELLED') {
    throw new PaymentValidationError('Cannot initiate payment for a cancelled order.', 400, 'ORDER_CANCELLED');
  }
  if (order.payment_status === 'SUCCESS') {
    throw new PaymentValidationError('Payment has already been completed for this order.', 409, 'ALREADY_PAID');
  }
  if (order.payment_method === 'COD') {
    throw new PaymentValidationError(
      'This order uses Cash on Delivery and does not require online gateway initiation.',
      400,
      'COD_ORDER'
    );
  }

  const expectedAmountRupees = Number(Number(order.total_amount || 0).toFixed(2));
  if (!Number.isFinite(expectedAmountRupees) || expectedAmountRupees <= 0) {
    throw new PaymentValidationError('Invalid order payable amount.', 400, 'INVALID_ORDER_AMOUNT');
  }

  const compactOrder = order.order_id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 12);
  const txnid = `${compactOrder}${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`.slice(0, 25);

  const checkoutRequest = buildRequestFn({
    order,
    txnid,
    surl,
    furl,
    frontendOrigin
  });

  await savePaymentRecord({
    order_id: order.order_id,
    user_id: numericUserId,
    gateway: 'PAYU',
    gateway_order_id: txnid,
    gateway_payment_id: null,
    gateway_signature: null,
    amount: expectedAmountRupees,
    currency: 'INR',
    payment_method: 'ONLINE',
    status: 'PROCESSING',
    signature_verified: false,
    failure_reason: null
  });

  if (await ensureDb()) {
    try {
      await dbPool.execute(
        `UPDATE orders SET payment_status = 'PROCESSING' WHERE order_id = ? AND payment_status != 'SUCCESS'`,
        [order.order_id]
      );
    } catch (err) {
      console.warn('MySQL update order PROCESSING error:', err.message);
    }
  } else {
    const rawOrder = ORDERS_DB.find(o => o.order_id === order.order_id);
    if (rawOrder && rawOrder.payment_status !== 'SUCCESS') {
      rawOrder.payment_status = 'PROCESSING';
      rawOrder.updated_at = new Date().toISOString();
    }
  }

  return {
    provider: 'PAYU',
    orderId: order.order_id,
    txnid,
    gatewayOrderId: txnid,
    amount: expectedAmountRupees,
    currency: 'INR',
    actionUrl: checkoutRequest.actionUrl,
    payuParams: checkoutRequest.payuParams,
    env: checkoutRequest.env,
    isTestMode: checkoutRequest.isTestMode,
    order: await getUserOrderByIdFromDb(numericUserId, order.order_id, 'CUSTOMER')
  };
};

const checkDuplicateGatewayPaymentId = async (gatewayPaymentId, expectedOrderId) => {
  if (!gatewayPaymentId) return;
  let existingByPaymentId = null;
  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(
        `SELECT * FROM payments WHERE gateway_payment_id = ? LIMIT 1`,
        [gatewayPaymentId]
      );
      existingByPaymentId = rows[0] || null;
    } catch (err) {
      console.warn('MySQL lookup payment_id error:', err.message);
    }
  } else {
    existingByPaymentId = PAYMENTS_DB.find(p => p.gateway_payment_id === gatewayPaymentId) || null;
  }

  if (existingByPaymentId) {
    if (existingByPaymentId.order_id !== expectedOrderId) {
      throw new PaymentValidationError('Duplicate payment reference detected across orders.', 409, 'DUPLICATE_PAYMENT');
    }
    if (existingByPaymentId.status === 'SUCCESS') {
      throw new PaymentValidationError('Payment was already verified.', 409, 'ALREADY_PAID');
    }
  }
};

export const handlePayuCallbackInDb = async (
  body = {},
  { verifyReverseHashFn, verifyWithPayuApiFn, enforceStrictPaidGuard = false }
) => {
  const txnid = String(body.txnid || '').trim();
  const status = String(body.status || '').trim().toLowerCase();
  const mihpayid = body.mihpayid ? String(body.mihpayid).trim() : null;
  const hash = String(body.hash || '').trim();
  const mode = body.mode ? String(body.mode).trim().toUpperCase() : 'ONLINE';
  const currency = String(body.currency || 'INR').trim().toUpperCase();

  if (!txnid || !status || !hash) {
    throw new PaymentValidationError('Missing required PayU callback fields (txnid, status, hash).', 400, 'MISSING_PAYMENT_FIELDS');
  }

  const gatewayRecord = await getPaymentByGatewayOrderId(txnid);
  if (!gatewayRecord) {
    throw new PaymentValidationError('PayU transaction reference does not match any order.', 400, 'ORDER_ID_MISMATCH');
  }

  const orderId = gatewayRecord.order_id;
  if (body.udf1 && String(body.udf1).trim() !== orderId) {
    throw new PaymentValidationError('Order ID mismatch in PayU response.', 400, 'ORDER_ID_MISMATCH');
  }

  const order = await getUserOrderByIdFromDb(gatewayRecord.user_id || 0, orderId, 'ADMIN');
  if (order.order_status === 'CANCELLED') {
    throw new PaymentValidationError('Cannot verify payment for a cancelled order.', 400, 'ORDER_CANCELLED');
  }
  if (order.payment_status === 'SUCCESS') {
    if (enforceStrictPaidGuard) {
      throw new PaymentValidationError('This order has already been paid.', 409, 'ALREADY_PAID');
    }
    return { verified: true, alreadyPaid: true, orderId: order.order_id, order };
  }

  if (mihpayid) {
    await checkDuplicateGatewayPaymentId(mihpayid, order.order_id);
  }

  if (currency !== 'INR') {
    throw new PaymentValidationError('Invalid payment currency. Expected INR.', 400, 'CURRENCY_MISMATCH');
  }

  const expectedAmount = Number(Number(order.total_amount).toFixed(2));
  const receivedAmount = Number(body.amount);
  if (!Number.isFinite(receivedAmount) || Math.abs(receivedAmount - expectedAmount) > 0.01) {
    throw new PaymentValidationError('Payment amount mismatch detected.', 400, 'AMOUNT_MISMATCH');
  }

  // Server-side SHA-512 reverse hash verification
  if (!verifyReverseHashFn(body)) {
    await savePaymentRecord({
      order_id: order.order_id,
      user_id: order.user_id,
      gateway: 'PAYU',
      gateway_order_id: txnid,
      gateway_payment_id: mihpayid,
      gateway_signature: null,
      amount: expectedAmount,
      currency: 'INR',
      payment_method: mode,
      status: 'FAILED',
      signature_verified: false,
      failure_reason: 'PayU reverse hash signature verification failed'
    });
    if (await ensureDb()) {
      await dbPool.execute(`UPDATE orders SET payment_status = 'FAILED' WHERE order_id = ? AND payment_status != 'SUCCESS'`, [order.order_id]);
    } else {
      const rawOrder = ORDERS_DB.find(o => o.order_id === order.order_id);
      if (rawOrder && rawOrder.payment_status !== 'SUCCESS') rawOrder.payment_status = 'FAILED';
    }
    throw new PaymentValidationError('Invalid PayU response signature.', 400, 'INVALID_PAYMENT_SIGNATURE');
  }

  if (status !== 'success') {
    const failureReason = String(body.error_Message || body.field9 || body.error || `PayU payment status: ${status}`).slice(0, 400);
    await savePaymentRecord({
      order_id: order.order_id,
      user_id: order.user_id,
      gateway: 'PAYU',
      gateway_order_id: txnid,
      gateway_payment_id: mihpayid,
      gateway_signature: hash,
      amount: expectedAmount,
      currency: 'INR',
      payment_method: mode,
      status: 'FAILED',
      signature_verified: true,
      failure_reason: failureReason
    });
    if (await ensureDb()) {
      await dbPool.execute(`UPDATE orders SET payment_status = 'FAILED' WHERE order_id = ? AND payment_status != 'SUCCESS'`, [order.order_id]);
    } else {
      const rawOrder = ORDERS_DB.find(o => o.order_id === order.order_id);
      if (rawOrder && rawOrder.payment_status !== 'SUCCESS') rawOrder.payment_status = 'FAILED';
    }
    return {
      verified: false,
      status: 'FAILED',
      orderId: order.order_id,
      failureReason,
      order: await getUserOrderByIdFromDb(order.user_id || 0, order.order_id, 'ADMIN')
    };
  }

  // Server-to-server cross-check via PayU verify_payment API when reachable
  let resolvedMihpayid = mihpayid || `payu_${txnid}`;
  let resolvedMode = mode;
  if (typeof verifyWithPayuApiFn === 'function') {
    const apiTxn = await verifyWithPayuApiFn(txnid);
    if (apiTxn) {
      if (String(apiTxn.status || '').toLowerCase() !== 'success') {
        throw new PaymentValidationError(
          `PayU verify_payment did not confirm success (status: ${apiTxn.status}).`,
          400,
          'PAYMENT_NOT_CAPTURED'
        );
      }
      if (Math.abs(Number(apiTxn.amt || expectedAmount) - expectedAmount) > 0.01) {
        throw new PaymentValidationError('PayU gateway amount mismatch.', 400, 'AMOUNT_MISMATCH');
      }
      if (apiTxn.mihpayid) resolvedMihpayid = String(apiTxn.mihpayid).trim();
      if (apiTxn.mode) resolvedMode = String(apiTxn.mode).trim().toUpperCase();
    }
  }

  await checkDuplicateGatewayPaymentId(resolvedMihpayid, order.order_id);

  await savePaymentRecord({
    order_id: order.order_id,
    user_id: order.user_id,
    gateway: 'PAYU',
    gateway_order_id: txnid,
    gateway_payment_id: resolvedMihpayid,
    gateway_signature: hash,
    amount: expectedAmount,
    currency: 'INR',
    payment_method: resolvedMode,
    status: 'SUCCESS',
    signature_verified: true,
    failure_reason: null
  });

  if (await ensureDb()) {
    await dbPool.execute(`UPDATE orders SET payment_status = 'SUCCESS' WHERE order_id = ?`, [order.order_id]);
  } else {
    const rawOrder = ORDERS_DB.find(o => o.order_id === order.order_id);
    if (rawOrder) {
      rawOrder.payment_status = 'SUCCESS';
      rawOrder.updated_at = new Date().toISOString();
    }
  }

  return {
    verified: true,
    status: 'SUCCESS',
    orderId: order.order_id,
    order: await getUserOrderByIdFromDb(order.user_id || 0, order.order_id, 'ADMIN'),
    payment: {
      order_id: order.order_id,
      gateway: 'PAYU',
      gateway_order_id: txnid,
      gateway_payment_id: resolvedMihpayid,
      amount: expectedAmount,
      currency: 'INR',
      payment_method: resolvedMode,
      status: 'SUCCESS',
      signature_verified: true
    }
  };
};

export const verifyPayuOrderByCustomerInDb = async (
  userId,
  body = {},
  { verifyReverseHashFn, verifyWithPayuApiFn }
) => {
  const numericUserId = Number(userId);
  const normalizedOrderId = String(body.orderId || body.udf1 || '').trim();
  const txnid = String(body.txnid || body.gatewayOrderId || '').trim();
  if (!normalizedOrderId) {
    throw new PaymentValidationError('Order ID is required.', 400, 'INVALID_ORDER_ID');
  }

  const order = await getUserOrderByIdFromDb(numericUserId, normalizedOrderId, 'CUSTOMER');
  if (order.payment_status === 'SUCCESS') {
    throw new PaymentValidationError('This order has already been paid.', 409, 'ALREADY_PAID');
  }

  // If full PayU hash callback fields were provided, run full callback verification
  if (body.hash && body.status) {
    return await handlePayuCallbackInDb(
      { ...body, txnid: txnid || order.payment?.gateway_order_id, udf1: order.order_id },
      { verifyReverseHashFn, verifyWithPayuApiFn, enforceStrictPaidGuard: true }
    );
  }

  // Otherwise reconcile directly via PayU verify_payment API
  const activeTxnid = txnid || order.payment?.gateway_order_id;
  if (!activeTxnid) {
    throw new PaymentValidationError('No PayU transaction reference found for this order.', 400, 'MISSING_TXNID');
  }
  const gatewayRecord = await getPaymentByGatewayOrderId(activeTxnid);
  if (!gatewayRecord || gatewayRecord.order_id !== order.order_id) {
    throw new PaymentValidationError('Transaction reference does not match this order.', 400, 'ORDER_ID_MISMATCH');
  }

  const apiTxn = await verifyWithPayuApiFn(activeTxnid);
  if (!apiTxn) {
    throw new PaymentValidationError('PayU verification response unavailable. Check your order after redirect completes.', 400, 'VERIFICATION_UNAVAILABLE');
  }

  const expectedAmount = Number(Number(order.total_amount).toFixed(2));
  if (Math.abs(Number(apiTxn.amt || 0) - expectedAmount) > 0.01) {
    throw new PaymentValidationError('PayU gateway amount mismatch.', 400, 'AMOUNT_MISMATCH');
  }

  const apiStatus = String(apiTxn.status || '').toLowerCase();
  const resolvedMihpayid = apiTxn.mihpayid ? String(apiTxn.mihpayid).trim() : `payu_${activeTxnid}`;
  const resolvedMode = apiTxn.mode ? String(apiTxn.mode).trim().toUpperCase() : 'ONLINE';

  if (apiStatus !== 'success') {
    const reason = String(apiTxn.error_Message || apiTxn.field9 || `PayU status: ${apiStatus}`).slice(0, 400);
    await savePaymentRecord({
      order_id: order.order_id,
      user_id: numericUserId,
      gateway: 'PAYU',
      gateway_order_id: activeTxnid,
      gateway_payment_id: resolvedMihpayid,
      amount: expectedAmount,
      currency: 'INR',
      payment_method: resolvedMode,
      status: 'FAILED',
      signature_verified: true,
      failure_reason: reason
    });
    if (await ensureDb()) {
      await dbPool.execute(`UPDATE orders SET payment_status = 'FAILED' WHERE order_id = ? AND payment_status != 'SUCCESS'`, [order.order_id]);
    } else {
      const rawOrder = ORDERS_DB.find(o => o.order_id === order.order_id);
      if (rawOrder && rawOrder.payment_status !== 'SUCCESS') rawOrder.payment_status = 'FAILED';
    }
    throw new PaymentValidationError(reason, 400, 'PAYMENT_NOT_CAPTURED');
  }

  await checkDuplicateGatewayPaymentId(resolvedMihpayid, order.order_id);
  await savePaymentRecord({
    order_id: order.order_id,
    user_id: numericUserId,
    gateway: 'PAYU',
    gateway_order_id: activeTxnid,
    gateway_payment_id: resolvedMihpayid,
    amount: expectedAmount,
    currency: 'INR',
    payment_method: resolvedMode,
    status: 'SUCCESS',
    signature_verified: true,
    failure_reason: null
  });
  if (await ensureDb()) {
    await dbPool.execute(`UPDATE orders SET payment_status = 'SUCCESS' WHERE order_id = ?`, [order.order_id]);
  } else {
    const rawOrder = ORDERS_DB.find(o => o.order_id === order.order_id);
    if (rawOrder) rawOrder.payment_status = 'SUCCESS';
  }

  return {
    verified: true,
    status: 'SUCCESS',
    orderId: order.order_id,
    order: await getUserOrderByIdFromDb(numericUserId, order.order_id, 'CUSTOMER')
  };
};

export const recordPayuFailureInDb = async (
  userId,
  { orderId, txnid = null, mihpayid = null, reason = 'Payment cancelled or failed by user' }
) => {
  const numericUserId = Number(userId);
  const normalizedOrderId = String(orderId || '').trim();
  if (!normalizedOrderId) {
    throw new PaymentValidationError('Order ID is required.', 400, 'INVALID_ORDER_ID');
  }

  const order = await getUserOrderByIdFromDb(numericUserId, normalizedOrderId, 'CUSTOMER');
  if (order.payment_status === 'SUCCESS') {
    throw new PaymentValidationError('Order is already paid.', 409, 'ALREADY_PAID');
  }

  const safeReason = String(reason || 'Payment failed').slice(0, 400);
  await savePaymentRecord({
    order_id: order.order_id,
    user_id: numericUserId,
    gateway: 'PAYU',
    gateway_order_id: txnid || order.payment?.gateway_order_id || null,
    gateway_payment_id: mihpayid || null,
    gateway_signature: null,
    amount: Number(order.total_amount),
    currency: 'INR',
    payment_method: 'ONLINE',
    status: 'FAILED',
    signature_verified: false,
    failure_reason: safeReason
  });

  if (await ensureDb()) {
    await dbPool.execute(
      `UPDATE orders SET payment_status = 'FAILED' WHERE order_id = ? AND payment_status != 'SUCCESS'`,
      [order.order_id]
    );
  } else {
    const rawOrder = ORDERS_DB.find(o => o.order_id === order.order_id);
    if (rawOrder && rawOrder.payment_status !== 'SUCCESS') {
      rawOrder.payment_status = 'FAILED';
      rawOrder.updated_at = new Date().toISOString();
    }
  }

  return await getUserOrderByIdFromDb(numericUserId, order.order_id, 'CUSTOMER');
};

export const processPayuWebhookInDb = async ({
  eventId = null,
  body = {},
  rawBody = null,
  headerSignature = null,
  verifyWebhookFn
}) => {
  if (!verifyWebhookFn({ body, rawBody, headerSignature })) {
    throw new PaymentValidationError('Invalid PayU webhook signature.', 400, 'INVALID_WEBHOOK_SIGNATURE');
  }

  const txnid = String(body.txnid || body.merchantTransactionId || '').trim();
  const mihpayid = body.mihpayid || body.paymentId ? String(body.mihpayid || body.paymentId).trim() : null;
  const rawStatus = String(body.status || body.event || '').trim().toLowerCase();
  const mode = String(body.mode || body.paymentMode || 'ONLINE').trim().toUpperCase();

  const dedupeKey = String(
    eventId || `${rawStatus}:${txnid || 'none'}:${mihpayid || 'none'}`
  ).trim();

  if (PROCESSED_WEBHOOK_EVENTS_DB.has(dedupeKey)) {
    return { duplicate: true, eventId: dedupeKey, status: rawStatus };
  }

  if (await ensureDb()) {
    try {
      const [dupRows] = await dbPool.execute(
        `SELECT id FROM payments WHERE last_webhook_event_id = ? LIMIT 1`,
        [dedupeKey]
      );
      if (dupRows.length > 0) {
        PROCESSED_WEBHOOK_EVENTS_DB.add(dedupeKey);
        return { duplicate: true, eventId: dedupeKey, status: rawStatus };
      }
    } catch (err) {
      console.warn('MySQL webhook dedupe lookup warning:', err.message);
    }
  }

  let paymentRow = txnid ? await getPaymentByGatewayOrderId(txnid) : null;
  if (!paymentRow && mihpayid) {
    if (await ensureDb()) {
      const [rows] = await dbPool.execute(`SELECT * FROM payments WHERE gateway_payment_id = ? LIMIT 1`, [mihpayid]);
      paymentRow = rows[0] || null;
    } else {
      paymentRow = PAYMENTS_DB.find(p => p.gateway_payment_id === mihpayid) || null;
    }
  }

  if (!paymentRow) {
    PROCESSED_WEBHOOK_EVENTS_DB.add(dedupeKey);
    return { duplicate: false, ignored: true, reason: 'Transaction reference not found', eventId: dedupeKey };
  }

  const order = await getUserOrderByIdFromDb(paymentRow.user_id || 0, paymentRow.order_id, 'ADMIN');
  const expectedAmount = Number(Number(order.total_amount).toFixed(2));
  const webhookAmount = body.amount !== undefined ? Number(body.amount) : expectedAmount;

  if (['success', 'captured', 'payment.captured'].includes(rawStatus)) {
    if (order.order_status === 'CANCELLED') {
      throw new PaymentValidationError('Cannot mark a cancelled order as paid.', 409, 'ORDER_CANCELLED');
    }
    if (!Number.isFinite(webhookAmount) || Math.abs(webhookAmount - expectedAmount) > 0.01) {
      throw new PaymentValidationError('Webhook amount mismatch.', 400, 'AMOUNT_MISMATCH');
    }
    const curr = String(body.currency || 'INR').toUpperCase();
    if (curr !== 'INR') {
      throw new PaymentValidationError('Webhook currency mismatch.', 400, 'CURRENCY_MISMATCH');
    }

    const resolvedGatewayPaymentId = mihpayid || paymentRow.gateway_payment_id;
    if (order.payment_status === 'SUCCESS') {
      if (resolvedGatewayPaymentId) {
        try {
          await checkDuplicateGatewayPaymentId(resolvedGatewayPaymentId, order.order_id);
        } catch (err) {
          if (err?.code === 'ALREADY_PAID') {
            PROCESSED_WEBHOOK_EVENTS_DB.add(dedupeKey);
            return { duplicate: true, alreadyPaid: true, eventId: dedupeKey, status: rawStatus, orderId: order.order_id };
          }
          throw err;
        }
      }
      PROCESSED_WEBHOOK_EVENTS_DB.add(dedupeKey);
      return { duplicate: true, alreadyPaid: true, eventId: dedupeKey, status: rawStatus, orderId: order.order_id };
    }
    if (resolvedGatewayPaymentId) {
      await checkDuplicateGatewayPaymentId(resolvedGatewayPaymentId, order.order_id);
    }

    await savePaymentRecord({
      order_id: order.order_id,
      user_id: order.user_id,
      gateway: 'PAYU',
      gateway_order_id: txnid || paymentRow.gateway_order_id,
      gateway_payment_id: resolvedGatewayPaymentId,
      amount: expectedAmount,
      currency: 'INR',
      payment_method: mode,
      status: 'SUCCESS',
      signature_verified: true,
      failure_reason: null,
      last_webhook_event_id: dedupeKey
    });

    if (await ensureDb()) {
      await dbPool.execute(`UPDATE orders SET payment_status = 'SUCCESS' WHERE order_id = ?`, [order.order_id]);
    } else {
      const rawOrder = ORDERS_DB.find(o => o.order_id === order.order_id);
      if (rawOrder) rawOrder.payment_status = 'SUCCESS';
    }
  } else if (['failure', 'failed', 'payment.failed', 'dropped', 'bounced'].includes(rawStatus)) {
    if (order.payment_status !== 'SUCCESS') {
      const reason = String(body.error_Message || body.field9 || body.error || 'Payment failed at PayU').slice(0, 400);
      await savePaymentRecord({
        order_id: order.order_id,
        user_id: order.user_id,
        gateway: 'PAYU',
        gateway_order_id: txnid || paymentRow.gateway_order_id,
        gateway_payment_id: mihpayid || paymentRow.gateway_payment_id,
        amount: expectedAmount,
        currency: 'INR',
        payment_method: mode,
        status: 'FAILED',
        signature_verified: true,
        failure_reason: reason,
        last_webhook_event_id: dedupeKey
      });
      if (await ensureDb()) {
        await dbPool.execute(`UPDATE orders SET payment_status = 'FAILED' WHERE order_id = ? AND payment_status != 'SUCCESS'`, [order.order_id]);
      } else {
        const rawOrder = ORDERS_DB.find(o => o.order_id === order.order_id);
        if (rawOrder && rawOrder.payment_status !== 'SUCCESS') rawOrder.payment_status = 'FAILED';
      }
    }
  } else if (['refund', 'refunded', 'refund.processed'].includes(rawStatus)) {
    await savePaymentRecord({
      order_id: order.order_id,
      user_id: order.user_id,
      gateway: 'PAYU',
      gateway_order_id: txnid || paymentRow.gateway_order_id,
      gateway_payment_id: mihpayid || paymentRow.gateway_payment_id,
      amount: expectedAmount,
      currency: 'INR',
      payment_method: paymentRow.payment_method || mode,
      status: 'REFUNDED',
      signature_verified: true,
      failure_reason: null,
      last_webhook_event_id: dedupeKey
    });
    if (await ensureDb()) {
      await dbPool.execute(`UPDATE orders SET payment_status = 'REFUNDED' WHERE order_id = ?`, [order.order_id]);
    } else {
      const rawOrder = ORDERS_DB.find(o => o.order_id === order.order_id);
      if (rawOrder) rawOrder.payment_status = 'REFUNDED';
    }
  }

  PROCESSED_WEBHOOK_EVENTS_DB.add(dedupeKey);
  return { duplicate: false, eventId: dedupeKey, status: rawStatus, orderId: order.order_id };
};

export const adminMarkCodCollectedInDb = async (orderId) => {
  const normalizedOrderId = String(orderId || '').trim();
  if (!normalizedOrderId) {
    throw new PaymentValidationError('Order ID is required.', 400, 'INVALID_ORDER_ID');
  }
  const order = await getUserOrderByIdFromDb(0, normalizedOrderId, 'ADMIN');
  if (order.payment_method !== 'COD') {
    throw new PaymentValidationError('Only COD orders can be marked as cash collected.', 400, 'NOT_COD_ORDER');
  }
  if (order.order_status === 'CANCELLED') {
    throw new PaymentValidationError('Cancelled orders cannot be marked as collected.', 400, 'ORDER_CANCELLED');
  }
  if (order.payment_status === 'SUCCESS') {
    throw new PaymentValidationError('COD payment is already marked as collected.', 409, 'ALREADY_PAID');
  }

  return await adminUpdateOrderStatusInDb(normalizedOrderId, { paymentStatus: 'SUCCESS' });
};

// =======================================================
// 11. Verified Customer Reviews & Ratings Repository
// =======================================================
export class ReviewValidationError extends Error {
  constructor(message, status = 400, code = 'REVIEW_VALIDATION_ERROR', extra = {}) {
    super(message);
    this.name = 'ReviewValidationError';
    this.status = status;
    this.code = code;
    Object.assign(this, extra);
  }
}

let nextInMemoryReviewId = 1;

const validateReviewRating = (rawRating) => {
  const num = Number(rawRating);
  if (!Number.isInteger(num) || num < 1 || num > 5) {
    throw new ReviewValidationError('Rating must be a whole number between 1 and 5.', 400, 'INVALID_RATING');
  }
  return num;
};

const validateReviewText = (rawText) => {
  const clean = String(rawText ?? '').trim();
  if (clean.length < 3 || clean.length > 2000) {
    throw new ReviewValidationError(
      'Review comment must be between 3 and 2000 characters.',
      400,
      'INVALID_REVIEW_TEXT'
    );
  }
  return clean;
};

const formatReviewRecord = (row, extra = {}) => ({
  id: Number(row.id),
  user_id: Number(row.user_id),
  customer_name: row.customer_name || extra.customer_name || 'Verified Customer',
  customer_email: row.customer_email || extra.customer_email || undefined,
  product_id: String(row.product_id),
  product_name: row.product_name || extra.product_name || row.product_id,
  order_id: String(row.order_id),
  rating: Number(row.rating),
  review_text: String(row.review_text || ''),
  is_approved: Boolean(Number(row.is_approved)),
  verified_purchase: true,
  created_at: row.created_at,
  updated_at: row.updated_at
});

const syncProductReviewStatsInMysql = async (productId) => {
  if (!(await ensureDb())) return;
  try {
    const [statsRows] = await dbPool.execute(
      `SELECT ROUND(COALESCE(AVG(rating), 0), 1) AS avg_rating, COUNT(*) AS rev_count
       FROM reviews
       WHERE product_id = ? AND is_approved = TRUE`,
      [productId]
    );
    const avg = Number(statsRows[0]?.avg_rating || 0);
    const cnt = Number(statsRows[0]?.rev_count || 0);
    await dbPool.execute(
      `UPDATE products SET rating = ?, reviews_count = ? WHERE id = ?`,
      [avg, cnt, productId]
    );
  } catch {
    // Non-fatal stats sync
  }
};

export const getProductReviewsFromDb = async (productId, requestingUserId = null) => {
  const cleanProductId = String(productId || '').trim();
  if (!cleanProductId) {
    throw new ReviewValidationError('Product ID is required.', 400, 'INVALID_PRODUCT_ID');
  }

  const product = await getProductByIdFromDb(cleanProductId, { includeInactive: true });
  if (!product) {
    throw new ReviewValidationError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
  }

  const numericUserId = requestingUserId ? Number(requestingUserId) : null;

  if (await ensureDb()) {
    const [approvedRows] = await dbPool.execute(
      `SELECT r.*, u.name AS customer_name, p.name AS product_name
       FROM reviews r
       LEFT JOIN users u ON u.id = r.user_id
       LEFT JOIN products p ON p.id = r.product_id
       WHERE r.product_id = ? AND r.is_approved = TRUE
       ORDER BY r.updated_at DESC, r.created_at DESC, r.id DESC`,
      [cleanProductId]
    );

    const reviews = approvedRows.map(r => formatReviewRecord(r));
    const reviewCount = reviews.length;
    const averageRating = reviewCount > 0
      ? Number((reviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviewCount).toFixed(1))
      : 0;

    let myReviews = [];
    let eligibleOrders = [];
    if (numericUserId && Number.isInteger(numericUserId)) {
      const [myRows] = await dbPool.execute(
        `SELECT r.*, u.name AS customer_name, p.name AS product_name
         FROM reviews r
         LEFT JOIN users u ON u.id = r.user_id
         LEFT JOIN products p ON p.id = r.product_id
         WHERE r.product_id = ? AND r.user_id = ?
         ORDER BY r.created_at DESC, r.id DESC`,
        [cleanProductId, numericUserId]
      );
      myReviews = myRows.map(r => formatReviewRecord(r));

      const reviewedOrderIds = new Set(myReviews.map(r => r.order_id));
      const [purchasedRows] = await dbPool.execute(
        `SELECT DISTINCT o.order_id, o.order_status, o.created_at
         FROM orders o
         INNER JOIN order_items oi ON oi.order_id = o.order_id
         WHERE o.user_id = ? AND oi.product_id = ? AND o.order_status != 'CANCELLED'
         ORDER BY o.created_at DESC`,
        [numericUserId, cleanProductId]
      );
      eligibleOrders = purchasedRows
        .filter(o => !reviewedOrderIds.has(o.order_id))
        .map(o => ({
          order_id: o.order_id,
          order_status: o.order_status,
          created_at: o.created_at
        }));
    }

    return {
      productId: cleanProductId,
      averageRating,
      reviewCount,
      reviews,
      myReviews,
      eligibleOrders,
      canReview: eligibleOrders.length > 0,
      hasPurchased: eligibleOrders.length > 0 || myReviews.length > 0
    };
  }

  // In-memory fallback
  const productReviews = REVIEWS_DB.filter(r => r.product_id === cleanProductId);
  const approvedReviews = productReviews
    .filter(r => Boolean(r.is_approved))
    .sort((a, b) => new Date(b.updated_at || b.created_at) - new Date(a.updated_at || a.created_at) || b.id - a.id)
    .map(r => {
      const author = USERS_DB.find(u => Number(u.id) === Number(r.user_id));
      return formatReviewRecord(r, {
        customer_name: author?.name || 'Verified Customer',
        product_name: product.name
      });
    });

  const reviewCount = approvedReviews.length;
  const averageRating = reviewCount > 0
    ? Number((approvedReviews.reduce((sum, r) => sum + Number(r.rating), 0) / reviewCount).toFixed(1))
    : 0;

  let myReviews = [];
  let eligibleOrders = [];
  if (numericUserId && Number.isInteger(numericUserId)) {
    myReviews = productReviews
      .filter(r => Number(r.user_id) === numericUserId)
      .sort((a, b) => b.id - a.id)
      .map(r => {
        const author = USERS_DB.find(u => Number(u.id) === Number(r.user_id));
        return formatReviewRecord(r, {
          customer_name: author?.name || 'Verified Customer',
          product_name: product.name
        });
      });

    const reviewedOrderIds = new Set(myReviews.map(r => r.order_id));
    eligibleOrders = ORDERS_DB
      .filter(o =>
        Number(o.user_id) === numericUserId &&
        o.order_status !== 'CANCELLED' &&
        Array.isArray(o.items) &&
        o.items.some(i => i.product_id === cleanProductId)
      )
      .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
      .filter(o => !reviewedOrderIds.has(o.order_id))
      .map(o => ({
        order_id: o.order_id,
        order_status: o.order_status,
        created_at: o.created_at
      }));
  }

  return {
    productId: cleanProductId,
    averageRating,
    reviewCount,
    reviews: approvedReviews,
    myReviews,
    eligibleOrders,
    canReview: eligibleOrders.length > 0,
    hasPurchased: eligibleOrders.length > 0 || myReviews.length > 0
  };
};

export const createProductReviewInDb = async (userId, payload = {}) => {
  const numericUserId = Number(userId);
  if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
    throw new ReviewValidationError('Authentication required.', 401, 'UNAUTHORIZED');
  }

  const cleanProductId = String(payload.productId || payload.product_id || '').trim();
  if (!cleanProductId) {
    throw new ReviewValidationError('Product ID is required.', 400, 'INVALID_PRODUCT_ID');
  }

  const product = await getProductByIdFromDb(cleanProductId, { includeInactive: true });
  if (!product) {
    throw new ReviewValidationError('Product not found.', 404, 'PRODUCT_NOT_FOUND');
  }

  const rating = validateReviewRating(payload.rating);
  const reviewText = validateReviewText(payload.reviewText ?? payload.review_text);
  const requestedOrderId = String(payload.orderId || payload.order_id || '').trim() || null;

  if (await ensureDb()) {
    const [purchasedOrders] = await dbPool.execute(
      `SELECT DISTINCT o.order_id, o.created_at
       FROM orders o
       INNER JOIN order_items oi ON oi.order_id = o.order_id
       WHERE o.user_id = ? AND oi.product_id = ? AND o.order_status != 'CANCELLED'
       ORDER BY o.created_at DESC`,
      [numericUserId, cleanProductId]
    );

    if (purchasedOrders.length === 0) {
      throw new ReviewValidationError(
        'Only customers who have purchased this product can write a review.',
        403,
        'PURCHASE_REQUIRED'
      );
    }

    const [existingRows] = await dbPool.execute(
      `SELECT order_id FROM reviews WHERE user_id = ? AND product_id = ?`,
      [numericUserId, cleanProductId]
    );
    const reviewedOrders = new Set(existingRows.map(r => r.order_id));

    let chosenOrderId = requestedOrderId;
    if (chosenOrderId) {
      const ownsOrder = purchasedOrders.some(o => o.order_id === chosenOrderId);
      if (!ownsOrder) {
        throw new ReviewValidationError(
          'You can only review products from your own active purchased orders.',
          403,
          'ORDER_NOT_ELIGIBLE'
        );
      }
      if (reviewedOrders.has(chosenOrderId)) {
        throw new ReviewValidationError(
          'You have already submitted a review for this order item. Please edit your existing review instead.',
          409,
          'DUPLICATE_REVIEW'
        );
      }
    } else {
      const nextEligible = purchasedOrders.find(o => !reviewedOrders.has(o.order_id));
      if (!nextEligible) {
        throw new ReviewValidationError(
          'You have already reviewed this product for your purchased order(s). Please edit your existing review instead.',
          409,
          'DUPLICATE_REVIEW'
        );
      }
      chosenOrderId = nextEligible.order_id;
    }

    try {
      const [insertRes] = await dbPool.execute(
        `INSERT INTO reviews (user_id, product_id, order_id, rating, review_text, is_approved)
         VALUES (?, ?, ?, ?, ?, TRUE)`,
        [numericUserId, cleanProductId, chosenOrderId, rating, reviewText]
      );
      await syncProductReviewStatsInMysql(cleanProductId);
      const [rows] = await dbPool.execute(
        `SELECT r.*, u.name AS customer_name, p.name AS product_name
         FROM reviews r
         LEFT JOIN users u ON u.id = r.user_id
         LEFT JOIN products p ON p.id = r.product_id
         WHERE r.id = ? LIMIT 1`,
        [insertRes.insertId]
      );
      const summary = await getProductReviewsFromDb(cleanProductId, numericUserId);
      return { review: formatReviewRecord(rows[0]), summary };
    } catch (err) {
      if (err?.code === 'ER_DUP_ENTRY' || err?.errno === 1062) {
        throw new ReviewValidationError(
          'You have already submitted a review for this order item.',
          409,
          'DUPLICATE_REVIEW'
        );
      }
      throw err;
    }
  }

  // In-memory fallback
  const purchasedOrders = ORDERS_DB
    .filter(o =>
      Number(o.user_id) === numericUserId &&
      o.order_status !== 'CANCELLED' &&
      Array.isArray(o.items) &&
      o.items.some(i => i.product_id === cleanProductId)
    )
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

  if (purchasedOrders.length === 0) {
    throw new ReviewValidationError(
      'Only customers who have purchased this product can write a review.',
      403,
      'PURCHASE_REQUIRED'
    );
  }

  const reviewedOrders = new Set(
    REVIEWS_DB
      .filter(r => Number(r.user_id) === numericUserId && r.product_id === cleanProductId)
      .map(r => r.order_id)
  );

  let chosenOrderId = requestedOrderId;
  if (chosenOrderId) {
    const ownsOrder = purchasedOrders.some(o => o.order_id === chosenOrderId);
    if (!ownsOrder) {
      throw new ReviewValidationError(
        'You can only review products from your own active purchased orders.',
        403,
        'ORDER_NOT_ELIGIBLE'
      );
    }
    if (reviewedOrders.has(chosenOrderId)) {
      throw new ReviewValidationError(
        'You have already submitted a review for this order item. Please edit your existing review instead.',
        409,
        'DUPLICATE_REVIEW'
      );
    }
  } else {
    const nextEligible = purchasedOrders.find(o => !reviewedOrders.has(o.order_id));
    if (!nextEligible) {
      throw new ReviewValidationError(
        'You have already reviewed this product for your purchased order(s). Please edit your existing review instead.',
        409,
        'DUPLICATE_REVIEW'
      );
    }
    chosenOrderId = nextEligible.order_id;
  }

  const now = new Date().toISOString();
  const userObj = USERS_DB.find(u => Number(u.id) === numericUserId);
  const newReview = {
    id: nextInMemoryReviewId++,
    user_id: numericUserId,
    product_id: cleanProductId,
    order_id: chosenOrderId,
    rating,
    review_text: reviewText,
    is_approved: true,
    created_at: now,
    updated_at: now
  };
  REVIEWS_DB.push(newReview);

  const summary = await getProductReviewsFromDb(cleanProductId, numericUserId);
  return {
    review: formatReviewRecord(newReview, {
      customer_name: userObj?.name || 'Verified Customer',
      product_name: product.name
    }),
    summary
  };
};

export const updateOwnReviewInDb = async (userId, reviewId, payload = {}) => {
  const numericUserId = Number(userId);
  if (!Number.isInteger(numericUserId) || numericUserId <= 0) {
    throw new ReviewValidationError('Authentication required.', 401, 'UNAUTHORIZED');
  }
  const numericReviewId = Number(reviewId);
  if (!Number.isInteger(numericReviewId) || numericReviewId <= 0) {
    throw new ReviewValidationError('Invalid review ID.', 400, 'INVALID_REVIEW_ID');
  }

  const hasRating = payload.rating !== undefined;
  const hasText = payload.reviewText !== undefined || payload.review_text !== undefined;
  if (!hasRating && !hasText) {
    throw new ReviewValidationError('Please provide an updated rating or review text.', 400, 'EMPTY_REVIEW_UPDATE');
  }

  if (await ensureDb()) {
    const [existingRows] = await dbPool.execute(`SELECT * FROM reviews WHERE id = ? LIMIT 1`, [numericReviewId]);
    const current = existingRows[0];
    if (!current) {
      throw new ReviewValidationError('Review not found.', 404, 'REVIEW_NOT_FOUND');
    }
    if (Number(current.user_id) !== numericUserId) {
      throw new ReviewValidationError('You can only edit your own reviews.', 403, 'FORBIDDEN_REVIEW_EDIT');
    }

    const nextRating = hasRating ? validateReviewRating(payload.rating) : Number(current.rating);
    const nextText = hasText ? validateReviewText(payload.reviewText ?? payload.review_text) : current.review_text;

    await dbPool.execute(
      `UPDATE reviews SET rating = ?, review_text = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?`,
      [nextRating, nextText, numericReviewId, numericUserId]
    );
    await syncProductReviewStatsInMysql(current.product_id);

    const [rows] = await dbPool.execute(
      `SELECT r.*, u.name AS customer_name, p.name AS product_name
       FROM reviews r
       LEFT JOIN users u ON u.id = r.user_id
       LEFT JOIN products p ON p.id = r.product_id
       WHERE r.id = ? LIMIT 1`,
      [numericReviewId]
    );
    const summary = await getProductReviewsFromDb(current.product_id, numericUserId);
    return { review: formatReviewRecord(rows[0]), summary };
  }

  // In-memory fallback
  const target = REVIEWS_DB.find(r => Number(r.id) === numericReviewId);
  if (!target) {
    throw new ReviewValidationError('Review not found.', 404, 'REVIEW_NOT_FOUND');
  }
  if (Number(target.user_id) !== numericUserId) {
    throw new ReviewValidationError('You can only edit your own reviews.', 403, 'FORBIDDEN_REVIEW_EDIT');
  }

  if (hasRating) target.rating = validateReviewRating(payload.rating);
  if (hasText) target.review_text = validateReviewText(payload.reviewText ?? payload.review_text);
  target.updated_at = new Date().toISOString();

  const userObj = USERS_DB.find(u => Number(u.id) === numericUserId);
  const product = PRODUCTS_DB.find(p => p.id === target.product_id);
  const summary = await getProductReviewsFromDb(target.product_id, numericUserId);
  return {
    review: formatReviewRecord(target, {
      customer_name: userObj?.name || 'Verified Customer',
      product_name: product?.name || target.product_id
    }),
    summary
  };
};

export const adminGetAllReviewsFromDb = async () => {
  if (await ensureDb()) {
    const [rows] = await dbPool.execute(
      `SELECT r.*, u.name AS customer_name, u.email AS customer_email, p.name AS product_name
       FROM reviews r
       LEFT JOIN users u ON u.id = r.user_id
       LEFT JOIN products p ON p.id = r.product_id
       ORDER BY r.created_at DESC, r.id DESC`
    );
    const reviews = rows.map(r => formatReviewRecord(r));
    const approvedCount = reviews.filter(r => r.is_approved).length;
    return {
      stats: {
        totalReviews: reviews.length,
        approvedCount,
        hiddenCount: reviews.length - approvedCount
      },
      reviews
    };
  }

  const reviews = [...REVIEWS_DB]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at) || b.id - a.id)
    .map(r => {
      const userObj = USERS_DB.find(u => Number(u.id) === Number(r.user_id));
      const product = PRODUCTS_DB.find(p => p.id === r.product_id);
      return formatReviewRecord(r, {
        customer_name: userObj?.name || 'Verified Customer',
        customer_email: userObj?.email,
        product_name: product?.name || r.product_id
      });
    });

  const approvedCount = reviews.filter(r => r.is_approved).length;
  return {
    stats: {
      totalReviews: reviews.length,
      approvedCount,
      hiddenCount: reviews.length - approvedCount
    },
    reviews
  };
};

export const adminSetReviewApprovalInDb = async (reviewId, isApproved) => {
  const numericReviewId = Number(reviewId);
  if (!Number.isInteger(numericReviewId) || numericReviewId <= 0) {
    throw new AdminValidationError('Invalid review ID.', 400, 'INVALID_REVIEW_ID');
  }
  const approvedFlag = Boolean(isApproved);

  if (await ensureDb()) {
    const [existingRows] = await dbPool.execute(`SELECT * FROM reviews WHERE id = ? LIMIT 1`, [numericReviewId]);
    const current = existingRows[0];
    if (!current) {
      throw new AdminValidationError('Review not found.', 404, 'REVIEW_NOT_FOUND');
    }

    await dbPool.execute(
      `UPDATE reviews SET is_approved = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [approvedFlag ? 1 : 0, numericReviewId]
    );
    await syncProductReviewStatsInMysql(current.product_id);

    const [rows] = await dbPool.execute(
      `SELECT r.*, u.name AS customer_name, u.email AS customer_email, p.name AS product_name
       FROM reviews r
       LEFT JOIN users u ON u.id = r.user_id
       LEFT JOIN products p ON p.id = r.product_id
       WHERE r.id = ? LIMIT 1`,
      [numericReviewId]
    );
    return formatReviewRecord(rows[0]);
  }

  const target = REVIEWS_DB.find(r => Number(r.id) === numericReviewId);
  if (!target) {
    throw new AdminValidationError('Review not found.', 404, 'REVIEW_NOT_FOUND');
  }
  target.is_approved = approvedFlag;
  target.updated_at = new Date().toISOString();

  const userObj = USERS_DB.find(u => Number(u.id) === Number(target.user_id));
  const product = PRODUCTS_DB.find(p => p.id === target.product_id);
  return formatReviewRecord(target, {
    customer_name: userObj?.name || 'Verified Customer',
    customer_email: userObj?.email,
    product_name: product?.name || target.product_id
  });
};

export const adminDeleteReviewInDb = async (reviewId) => {
  const numericReviewId = Number(reviewId);
  if (!Number.isInteger(numericReviewId) || numericReviewId <= 0) {
    throw new AdminValidationError('Invalid review ID.', 400, 'INVALID_REVIEW_ID');
  }

  if (await ensureDb()) {
    const [existingRows] = await dbPool.execute(`SELECT id, product_id FROM reviews WHERE id = ? LIMIT 1`, [numericReviewId]);
    const current = existingRows[0];
    if (!current) {
      throw new AdminValidationError('Review not found.', 404, 'REVIEW_NOT_FOUND');
    }
    await dbPool.execute(`DELETE FROM reviews WHERE id = ?`, [numericReviewId]);
    await syncProductReviewStatsInMysql(current.product_id);
    return { deletedId: numericReviewId, productId: current.product_id };
  }

  const idx = REVIEWS_DB.findIndex(r => Number(r.id) === numericReviewId);
  if (idx === -1) {
    throw new AdminValidationError('Review not found.', 404, 'REVIEW_NOT_FOUND');
  }
  const [removed] = REVIEWS_DB.splice(idx, 1);
  return { deletedId: numericReviewId, productId: removed.product_id };
};

// =======================================================
// 12. Admin Analytics & Reporting Repository (SQL Aggregations)
// =======================================================
const parseStrictIsoDate = (dateStr) => {
  const clean = String(dateStr || '').trim();
  const match = clean.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const dt = new Date(year, month - 1, day, 0, 0, 0, 0);
  if (dt.getFullYear() !== year || dt.getMonth() !== month - 1 || dt.getDate() !== day) {
    return null;
  }
  return dt;
};

const formatYmd = (date) => {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
};

export const resolveAnalyticsDateWindow = (filters = {}) => {
  const rawRange = String(filters.range || '30d').trim().toLowerCase();
  const allowedRanges = ['today', '7d', '30d', 'this_month', 'custom', 'all'];
  if (!allowedRanges.includes(rawRange)) {
    throw new AdminValidationError(
      'Invalid analytics date filter. Allowed values: today, 7d, 30d, this_month, custom, all.',
      400,
      'INVALID_ANALYTICS_RANGE'
    );
  }

  const now = new Date();
  const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 0, 0, 0, 0);
  const todayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59, 999);
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);

  let start = null;
  let end = null;
  let label = 'All Time';

  if (rawRange === 'today') {
    start = new Date(todayStart);
    end = new Date(todayEnd);
    label = 'Today';
  } else if (rawRange === '7d') {
    start = new Date(todayStart);
    start.setDate(start.getDate() - 6);
    end = new Date(todayEnd);
    label = 'Last 7 Days';
  } else if (rawRange === '30d') {
    start = new Date(todayStart);
    start.setDate(start.getDate() - 29);
    end = new Date(todayEnd);
    label = 'Last 30 Days';
  } else if (rawRange === 'this_month') {
    start = new Date(monthStart);
    end = new Date(todayEnd);
    label = 'This Month';
  } else if (rawRange === 'custom') {
    const parsedStart = parseStrictIsoDate(filters.startDate);
    const parsedEnd = parseStrictIsoDate(filters.endDate);
    if (!parsedStart || !parsedEnd) {
      throw new AdminValidationError(
        'Custom date range requires valid startDate and endDate in YYYY-MM-DD format.',
        400,
        'INVALID_DATE_RANGE'
      );
    }
    parsedEnd.setHours(23, 59, 59, 999);
    if (parsedStart.getTime() > parsedEnd.getTime()) {
      throw new AdminValidationError('startDate cannot be after endDate.', 400, 'INVALID_DATE_RANGE');
    }
    start = parsedStart;
    end = parsedEnd;
    label = `${formatYmd(start)} to ${formatYmd(end)}`;
  }

  return {
    range: rawRange,
    label,
    start,
    end,
    startDate: start ? formatYmd(start) : null,
    endDate: end ? formatYmd(end) : null,
    todayStart,
    todayEnd,
    monthStart
  };
};

export const getAdminAnalyticsFromDb = async (filters = {}) => {
  const windowInfo = resolveAnalyticsDateWindow(filters);
  const threshold = await getLowStockThresholdFromDb();

  if (await ensureDb()) {
    const [
      [globalOrderRows],
      [customerRows]
    ] = await Promise.all([
      dbPool.execute(
        `SELECT
           COUNT(*) AS totalOrders,
           COALESCE(SUM(CASE WHEN order_status != 'CANCELLED' THEN total_amount ELSE 0 END), 0) AS totalRevenue,
           COALESCE(SUM(CASE WHEN order_status != 'CANCELLED' AND payment_status = 'SUCCESS' THEN total_amount ELSE 0 END), 0) AS paidRevenue,
           SUM(CASE WHEN created_at >= ? AND created_at <= ? THEN 1 ELSE 0 END) AS todayOrders,
           SUM(CASE WHEN created_at >= ? AND created_at <= ? THEN 1 ELSE 0 END) AS monthlyOrders,
           SUM(CASE WHEN order_status = 'PENDING_APPROVAL' THEN 1 ELSE 0 END) AS pendingOrders,
           SUM(CASE WHEN order_status = 'DELIVERED' THEN 1 ELSE 0 END) AS deliveredOrders,
           SUM(CASE WHEN order_status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelledOrders,
           SUM(CASE WHEN payment_status = 'SUCCESS' THEN 1 ELSE 0 END) AS successfulPayments,
           SUM(CASE WHEN payment_status = 'FAILED' THEN 1 ELSE 0 END) AS failedPayments,
           SUM(CASE WHEN payment_method = 'COD' THEN 1 ELSE 0 END) AS codOrders,
           SUM(CASE WHEN payment_method = 'ONLINE' THEN 1 ELSE 0 END) AS onlineOrders
         FROM orders`,
        [windowInfo.todayStart, windowInfo.todayEnd, windowInfo.monthStart, windowInfo.todayEnd]
      ),
      dbPool.execute(`SELECT COUNT(*) AS totalCustomers FROM users WHERE role = 'CUSTOMER'`)
    ]);

    const g = globalOrderRows[0] || {};
    const c = customerRows[0] || {};

    const hasDateFilter = Boolean(windowInfo.start && windowInfo.end);
    const dateParams = hasDateFilter ? [windowInfo.start, windowInfo.end] : [];
    const orderWhereClause = hasDateFilter ? 'WHERE created_at >= ? AND created_at <= ?' : '';
    const joinedWhereClause = hasDateFilter
      ? "WHERE o.order_status != 'CANCELLED' AND o.created_at >= ? AND o.created_at <= ?"
      : "WHERE o.order_status != 'CANCELLED'";

    const [
      [periodRows],
      [dailyRows],
      [bestProductRows],
      [bestVariantRows],
      [inventoryRows]
    ] = await Promise.all([
      dbPool.execute(
        `SELECT
           COUNT(*) AS ordersCount,
           SUM(CASE WHEN order_status != 'CANCELLED' THEN 1 ELSE 0 END) AS activeOrdersCount,
           SUM(CASE WHEN order_status = 'PENDING_APPROVAL' THEN 1 ELSE 0 END) AS pendingOrders,
           SUM(CASE WHEN order_status = 'DELIVERED' THEN 1 ELSE 0 END) AS deliveredOrders,
           SUM(CASE WHEN order_status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelledOrders,
           COALESCE(SUM(CASE WHEN order_status != 'CANCELLED' THEN total_amount ELSE 0 END), 0) AS revenue,
           COALESCE(SUM(CASE WHEN order_status != 'CANCELLED' AND payment_status = 'SUCCESS' THEN total_amount ELSE 0 END), 0) AS paidRevenue,
           SUM(CASE WHEN payment_status = 'SUCCESS' THEN 1 ELSE 0 END) AS successfulPayments,
           SUM(CASE WHEN payment_status = 'FAILED' THEN 1 ELSE 0 END) AS failedPayments,
           SUM(CASE WHEN payment_method = 'COD' THEN 1 ELSE 0 END) AS codOrders,
           SUM(CASE WHEN payment_method = 'ONLINE' THEN 1 ELSE 0 END) AS onlineOrders
         FROM orders
         ${orderWhereClause}`,
        dateParams
      ),
      dbPool.execute(
        `SELECT
           DATE_FORMAT(created_at, '%Y-%m-%d') AS date,
           COUNT(*) AS ordersCount,
           COALESCE(SUM(CASE WHEN order_status != 'CANCELLED' THEN total_amount ELSE 0 END), 0) AS revenue,
           SUM(CASE WHEN order_status = 'DELIVERED' THEN 1 ELSE 0 END) AS deliveredOrders,
           SUM(CASE WHEN order_status = 'CANCELLED' THEN 1 ELSE 0 END) AS cancelledOrders
         FROM orders
         ${orderWhereClause}
         GROUP BY DATE_FORMAT(created_at, '%Y-%m-%d')
         ORDER BY date ASC`,
        dateParams
      ),
      dbPool.execute(
        `SELECT
           oi.product_id,
           COALESCE(MAX(p.name), MAX(oi.product_name)) AS productName,
           COALESCE(MAX(p.category), 'pickles') AS category,
           COALESCE(SUM(oi.quantity), 0) AS unitsSold,
           COUNT(DISTINCT oi.order_id) AS orderCount,
           COALESCE(SUM(oi.total_price), 0) AS revenue
         FROM order_items oi
         INNER JOIN orders o ON o.order_id = oi.order_id
         LEFT JOIN products p ON p.id = oi.product_id
         ${joinedWhereClause}
         GROUP BY oi.product_id
         ORDER BY unitsSold DESC, revenue DESC
         LIMIT 10`,
        dateParams
      ),
      dbPool.execute(
        `SELECT
           oi.product_id,
           COALESCE(MAX(p.name), MAX(oi.product_name)) AS productName,
           oi.variant_name AS variantName,
           MAX(oi.variant_id) AS variantId,
           COALESCE(SUM(oi.quantity), 0) AS unitsSold,
           COUNT(DISTINCT oi.order_id) AS orderCount,
           COALESCE(SUM(oi.total_price), 0) AS revenue,
           MAX(pv.stock_quantity) AS stockQuantity,
           MAX(pv.is_active) AS variantActive
         FROM order_items oi
         INNER JOIN orders o ON o.order_id = oi.order_id
         LEFT JOIN products p ON p.id = oi.product_id
         LEFT JOIN product_variants pv ON pv.id = oi.variant_id
         ${joinedWhereClause}
         GROUP BY oi.product_id, oi.variant_name
         ORDER BY unitsSold DESC, revenue DESC
         LIMIT 10`,
        dateParams
      ),
      dbPool.execute(
        `SELECT
           p.id AS productId,
           p.name AS productName,
           p.category,
           p.is_active AS productActive,
           pv.id AS variantId,
           pv.variant_name AS variantName,
           pv.stock_quantity AS stockQuantity,
           pv.is_active AS variantActive
         FROM product_variants pv
         INNER JOIN products p ON p.id = pv.product_id
         WHERE pv.stock_quantity <= ? OR pv.is_active = FALSE OR p.is_active = FALSE
         ORDER BY pv.stock_quantity ASC, p.name ASC`,
        [threshold]
      )
    ]);

    const pSum = periodRows[0] || {};
    const activeOrdersInRange = Number(pSum.activeOrdersCount || 0);
    const periodRevenue = Number(Number(pSum.revenue || 0).toFixed(2));

    const lowStockProducts = [];
    const outOfStockProducts = [];
    for (const row of inventoryRows) {
      const qty = Math.max(0, Number(row.stockQuantity || 0));
      const isProdActive = Boolean(Number(row.productActive));
      const isVarActive = Boolean(Number(row.variantActive));
      const status = qty === 0 || !isProdActive || !isVarActive
        ? 'OUT_OF_STOCK'
        : computeStockStatus(qty, threshold);
      const entry = {
        productId: row.productId,
        productName: row.productName,
        category: row.category,
        variantId: Number(row.variantId),
        variantName: row.variantName,
        stock_quantity: qty,
        stockStatus: status,
        stockLabel: formatStockLabel(status),
        is_active: isProdActive && isVarActive
      };
      if (status === 'OUT_OF_STOCK') {
        outOfStockProducts.push(entry);
      } else if (status === 'LOW_STOCK') {
        lowStockProducts.push(entry);
      }
    }

    return {
      filter: {
        range: windowInfo.range,
        label: windowInfo.label,
        startDate: windowInfo.startDate,
        endDate: windowInfo.endDate
      },
      dashboardMetrics: {
        totalOrders: Number(g.totalOrders || 0),
        totalRevenue: Number(Number(g.totalRevenue || 0).toFixed(2)),
        paidRevenue: Number(Number(g.paidRevenue || 0).toFixed(2)),
        todayOrders: Number(g.todayOrders || 0),
        monthlyOrders: Number(g.monthlyOrders || 0),
        pendingOrders: Number(g.pendingOrders || 0),
        deliveredOrders: Number(g.deliveredOrders || 0),
        cancelledOrders: Number(g.cancelledOrders || 0),
        successfulPayments: Number(g.successfulPayments || 0),
        failedPayments: Number(g.failedPayments || 0),
        codOrders: Number(g.codOrders || 0),
        onlineOrders: Number(g.onlineOrders || 0),
        totalCustomers: Number(c.totalCustomers || 0)
      },
      salesSummary: {
        ordersCount: Number(pSum.ordersCount || 0),
        activeOrdersCount: activeOrdersInRange,
        pendingOrders: Number(pSum.pendingOrders || 0),
        deliveredOrders: Number(pSum.deliveredOrders || 0),
        cancelledOrders: Number(pSum.cancelledOrders || 0),
        revenue: periodRevenue,
        paidRevenue: Number(Number(pSum.paidRevenue || 0).toFixed(2)),
        averageOrderValue: activeOrdersInRange > 0 ? Number((periodRevenue / activeOrdersInRange).toFixed(2)) : 0,
        successfulPayments: Number(pSum.successfulPayments || 0),
        failedPayments: Number(pSum.failedPayments || 0),
        codOrders: Number(pSum.codOrders || 0),
        onlineOrders: Number(pSum.onlineOrders || 0)
      },
      dailySales: dailyRows.map(d => ({
        date: String(d.date),
        ordersCount: Number(d.ordersCount || 0),
        revenue: Number(Number(d.revenue || 0).toFixed(2)),
        deliveredOrders: Number(d.deliveredOrders || 0),
        cancelledOrders: Number(d.cancelledOrders || 0)
      })),
      productAnalytics: {
        lowStockThreshold: threshold,
        bestSellingProducts: bestProductRows.map(r => ({
          productId: r.product_id,
          productName: r.productName,
          category: r.category,
          unitsSold: Number(r.unitsSold || 0),
          orderCount: Number(r.orderCount || 0),
          revenue: Number(Number(r.revenue || 0).toFixed(2))
        })),
        bestSellingVariants: bestVariantRows.map(r => ({
          productId: r.product_id,
          productName: r.productName,
          variantId: r.variantId ? Number(r.variantId) : null,
          variantName: r.variantName,
          unitsSold: Number(r.unitsSold || 0),
          orderCount: Number(r.orderCount || 0),
          revenue: Number(Number(r.revenue || 0).toFixed(2)),
          stock_quantity: r.stockQuantity !== null && r.stockQuantity !== undefined ? Number(r.stockQuantity) : null
        })),
        lowStockProducts,
        outOfStockProducts
      }
    };
  }

  // In-memory fallback mirroring exact SQL aggregation behavior (zero PII returned)
  const todayStartMs = windowInfo.todayStart.getTime();
  const todayEndMs = windowInfo.todayEnd.getTime();
  const monthStartMs = windowInfo.monthStart.getTime();
  const hasDateFilter = Boolean(windowInfo.start && windowInfo.end);
  const filterStartMs = hasDateFilter ? windowInfo.start.getTime() : -Infinity;
  const filterEndMs = hasDateFilter ? windowInfo.end.getTime() : Infinity;

  let totalRevenue = 0;
  let paidRevenue = 0;
  let todayOrders = 0;
  let monthlyOrders = 0;
  let pendingOrders = 0;
  let deliveredOrders = 0;
  let cancelledOrders = 0;
  let successfulPayments = 0;
  let failedPayments = 0;
  let codOrders = 0;
  let onlineOrders = 0;

  let periodOrdersCount = 0;
  let periodActiveOrders = 0;
  let periodPending = 0;
  let periodDelivered = 0;
  let periodCancelled = 0;
  let periodRevenue = 0;
  let periodPaidRevenue = 0;
  let periodSuccessPay = 0;
  let periodFailPay = 0;
  let periodCod = 0;
  let periodOnline = 0;

  const dailyMap = new Map();
  const productAgg = new Map();
  const variantAgg = new Map();

  for (const order of ORDERS_DB) {
    const createdDt = new Date(order.created_at || Date.now());
    const createdMs = createdDt.getTime();
    const st = order.order_status || 'PENDING_APPROVAL';
    const pm = order.payment_method || 'COD';
    const ps = order.payment_status || 'PENDING';
    const amt = Number(order.total_amount ?? 0);

    if (createdMs >= todayStartMs && createdMs <= todayEndMs) todayOrders += 1;
    if (createdMs >= monthStartMs && createdMs <= todayEndMs) monthlyOrders += 1;
    if (st === 'PENDING_APPROVAL') pendingOrders += 1;
    if (st === 'DELIVERED') deliveredOrders += 1;
    if (st === 'CANCELLED') cancelledOrders += 1;
    else {
      totalRevenue += amt;
      if (ps === 'SUCCESS') paidRevenue += amt;
    }
    if (ps === 'SUCCESS') successfulPayments += 1;
    if (ps === 'FAILED') failedPayments += 1;
    if (pm === 'COD') codOrders += 1;
    if (pm === 'ONLINE') onlineOrders += 1;

    if (createdMs >= filterStartMs && createdMs <= filterEndMs) {
      periodOrdersCount += 1;
      if (st === 'PENDING_APPROVAL') periodPending += 1;
      if (st === 'DELIVERED') periodDelivered += 1;
      if (st === 'CANCELLED') periodCancelled += 1;
      else {
        periodActiveOrders += 1;
        periodRevenue += amt;
        if (ps === 'SUCCESS') periodPaidRevenue += amt;
      }
      if (ps === 'SUCCESS') periodSuccessPay += 1;
      if (ps === 'FAILED') periodFailPay += 1;
      if (pm === 'COD') periodCod += 1;
      if (pm === 'ONLINE') periodOnline += 1;

      const dayKey = formatYmd(createdDt);
      const dayEntry = dailyMap.get(dayKey) || {
        date: dayKey,
        ordersCount: 0,
        revenue: 0,
        deliveredOrders: 0,
        cancelledOrders: 0
      };
      dayEntry.ordersCount += 1;
      if (st !== 'CANCELLED') dayEntry.revenue = Number((dayEntry.revenue + amt).toFixed(2));
      if (st === 'DELIVERED') dayEntry.deliveredOrders += 1;
      if (st === 'CANCELLED') dayEntry.cancelledOrders += 1;
      dailyMap.set(dayKey, dayEntry);

      if (st !== 'CANCELLED' && Array.isArray(order.items)) {
        const seenProductsInOrder = new Set();
        const seenVariantsInOrder = new Set();
        for (const item of order.items) {
          const prodObj = PRODUCTS_DB.find(p => p.id === item.product_id);
          const qty = Number(item.quantity || 0);
          const lineRev = Number(item.total_price ?? Number(item.unit_price || 0) * qty);

          const pAgg = productAgg.get(item.product_id) || {
            productId: item.product_id,
            productName: prodObj?.name || item.product_name || item.product_id,
            category: prodObj?.category || 'pickles',
            unitsSold: 0,
            orderCount: 0,
            revenue: 0
          };
          pAgg.unitsSold += qty;
          pAgg.revenue = Number((pAgg.revenue + lineRev).toFixed(2));
          if (!seenProductsInOrder.has(item.product_id)) {
            pAgg.orderCount += 1;
            seenProductsInOrder.add(item.product_id);
          }
          productAgg.set(item.product_id, pAgg);

          const varName = item.variant_name || item.weight || '500g';
          const vKey = `${item.product_id}::${varName}`;
          const variantsForProd = prodObj ? getInMemoryVariantsForProduct(prodObj, { includeInactive: true }) : [];
          const matchedVar = variantsForProd.find(v => v.variant_name === varName || Number(v.id) === Number(item.variant_id));
          const vAgg = variantAgg.get(vKey) || {
            productId: item.product_id,
            productName: prodObj?.name || item.product_name || item.product_id,
            variantId: item.variant_id ? Number(item.variant_id) : (matchedVar?.id ?? null),
            variantName: varName,
            unitsSold: 0,
            orderCount: 0,
            revenue: 0,
            stock_quantity: matchedVar ? Number(matchedVar.stock_quantity ?? 0) : null
          };
          vAgg.unitsSold += qty;
          vAgg.revenue = Number((vAgg.revenue + lineRev).toFixed(2));
          if (!seenVariantsInOrder.has(vKey)) {
            vAgg.orderCount += 1;
            seenVariantsInOrder.add(vKey);
          }
          variantAgg.set(vKey, vAgg);
        }
      }
    }
  }

  const lowStockProducts = [];
  const outOfStockProducts = [];
  for (const prod of PRODUCTS_DB) {
    const isProdActive = prod.is_active !== false;
    const variants = getInMemoryVariantsForProduct(prod, { includeInactive: true });
    for (const v of variants) {
      const qty = Math.max(0, Number(v.stock_quantity ?? 0));
      const isVarActive = v.is_active !== false;
      const status = qty === 0 || !isProdActive || !isVarActive
        ? 'OUT_OF_STOCK'
        : computeStockStatus(qty, threshold);
      const entry = {
        productId: prod.id,
        productName: prod.name,
        category: prod.category,
        variantId: Number(v.id),
        variantName: v.variant_name,
        stock_quantity: qty,
        stockStatus: status,
        stockLabel: formatStockLabel(status),
        is_active: isProdActive && isVarActive
      };
      if (status === 'OUT_OF_STOCK') outOfStockProducts.push(entry);
      else if (status === 'LOW_STOCK') lowStockProducts.push(entry);
    }
  }

  lowStockProducts.sort((a, b) => a.stock_quantity - b.stock_quantity);
  outOfStockProducts.sort((a, b) => a.productName.localeCompare(b.productName));

  const totalCustomers = USERS_DB.filter(u => (u.role || 'CUSTOMER') === 'CUSTOMER').length;
  const roundedPeriodRev = Number(periodRevenue.toFixed(2));

  return {
    filter: {
      range: windowInfo.range,
      label: windowInfo.label,
      startDate: windowInfo.startDate,
      endDate: windowInfo.endDate
    },
    dashboardMetrics: {
      totalOrders: ORDERS_DB.length,
      totalRevenue: Number(totalRevenue.toFixed(2)),
      paidRevenue: Number(paidRevenue.toFixed(2)),
      todayOrders,
      monthlyOrders,
      pendingOrders,
      deliveredOrders,
      cancelledOrders,
      successfulPayments,
      failedPayments,
      codOrders,
      onlineOrders,
      totalCustomers
    },
    salesSummary: {
      ordersCount: periodOrdersCount,
      activeOrdersCount: periodActiveOrders,
      pendingOrders: periodPending,
      deliveredOrders: periodDelivered,
      cancelledOrders: periodCancelled,
      revenue: roundedPeriodRev,
      paidRevenue: Number(periodPaidRevenue.toFixed(2)),
      averageOrderValue: periodActiveOrders > 0 ? Number((roundedPeriodRev / periodActiveOrders).toFixed(2)) : 0,
      successfulPayments: periodSuccessPay,
      failedPayments: periodFailPay,
      codOrders: periodCod,
      onlineOrders: periodOnline
    },
    dailySales: Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date)),
    productAnalytics: {
      lowStockThreshold: threshold,
      bestSellingProducts: Array.from(productAgg.values())
        .sort((a, b) => b.unitsSold - a.unitsSold || b.revenue - a.revenue)
        .slice(0, 10),
      bestSellingVariants: Array.from(variantAgg.values())
        .sort((a, b) => b.unitsSold - a.unitsSold || b.revenue - a.revenue)
        .slice(0, 10),
      lowStockProducts,
      outOfStockProducts
    }
  };
};
