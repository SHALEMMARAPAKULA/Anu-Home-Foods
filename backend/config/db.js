// =======================================================
// ANU HOME FOODS - Extended Backend Database & Repository Layer
// Connects to MySQL Pool with In-Memory Repository Fallbacks
// =======================================================

import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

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
export const USERS_DB = [];
export const CARTS_DB = [];
export const WISHLIST_DB = [];
export const NOTIFICATIONS_DB = [];

// MySQL Connection Pool Setup (supports Railway/cloud DATABASE_URL or DB_*/MYSQL* vars)
let dbPool = null;
let dbInitPromise = null;
let lastAttemptAt = 0;
let lastLoggedReason = null;
let cartSchemaChecked = false;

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

    if (!cartSchemaChecked) {
      cartSchemaChecked = true;
      try {
        await conn.execute(`ALTER TABLE cart_items ADD COLUMN selected_weight VARCHAR(20) DEFAULT '500g'`);
      } catch {
        // column may already exist
      }
    }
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
export const getAllProductsFromDb = async () => {
  if (await ensureDb()) {
    try {
      const [products] = await dbPool.execute(`SELECT * FROM products WHERE is_active = TRUE`);
      for (const p of products) {
        const [variants] = await dbPool.execute(`SELECT * FROM product_variants WHERE product_id = ? AND is_active = TRUE`, [p.id]);
        p.variants = variants;
      }
      return products;
    } catch (err) {
      console.warn('MySQL getAllProducts error:', err.message);
    }
  }
  return PRODUCTS_DB;
};

// =======================================================
// 3. Persistent Carts Repository
// =======================================================
const formatCartItems = (rawItems) => {
  if (!Array.isArray(rawItems)) return [];
  return rawItems.map(item => ({
    id: item.product_id || item.id,
    name: item.product_name || item.name || 'Pickle Item',
    selectedWeight: item.selected_weight || item.selectedWeight || '500g',
    unitPrice: Number(item.unit_price || item.unitPrice || item.price || 0),
    quantity: Number(item.quantity || 1),
    image: item.image_url || item.image || '/images/mango_pickle.png',
    category: item.category || 'veg'
  }));
};

export const getUserActiveCartFromDb = async (userId) => {
  const numericUserId = Number(userId);

  if (await ensureDb()) {
    try {
      let [carts] = await dbPool.execute(`SELECT * FROM carts WHERE user_id = ? AND status = 'ACTIVE'`, [numericUserId]);
      let cart = carts[0];
      if (!cart) {
        const [res] = await dbPool.execute(`INSERT INTO carts (user_id, status) VALUES (?, 'ACTIVE')`, [numericUserId]);
        cart = { id: res.insertId, user_id: numericUserId, status: 'ACTIVE' };
      }

      const [items] = await dbPool.execute(
        `SELECT ci.*, p.name as product_name, p.image_url, p.category 
         FROM cart_items ci 
         LEFT JOIN products p ON ci.product_id = p.id 
         WHERE ci.cart_id = ?`,
        [cart.id]
      );
      return formatCartItems(items);
    } catch (err) {
      console.warn('MySQL getActiveCart error:', err.message);
    }
  }

  let cart = CARTS_DB.find(c => Number(c.user_id) === numericUserId && c.status === 'ACTIVE');
  if (!cart) {
    cart = { id: CARTS_DB.length + 1, user_id: numericUserId, status: 'ACTIVE', items: [] };
    CARTS_DB.push(cart);
  }
  return formatCartItems(cart.items || []);
};

export const saveUserCartToDb = async (userId, items = []) => {
  const numericUserId = Number(userId);
  const formattedItems = formatCartItems(items);

  if (await ensureDb()) {
    try {
      let [carts] = await dbPool.execute(`SELECT * FROM carts WHERE user_id = ? AND status = 'ACTIVE'`, [numericUserId]);
      let cart = carts[0];
      if (!cart) {
        const [res] = await dbPool.execute(`INSERT INTO carts (user_id, status) VALUES (?, 'ACTIVE')`, [numericUserId]);
        cart = { id: res.insertId, user_id: numericUserId, status: 'ACTIVE' };
      }

      await dbPool.execute(`DELETE FROM cart_items WHERE cart_id = ?`, [cart.id]);

      for (const item of formattedItems) {
        await dbPool.execute(
          `INSERT INTO cart_items (cart_id, product_id, selected_weight, quantity, unit_price) 
           VALUES (?, ?, ?, ?, ?)`,
          [cart.id, item.id, item.selectedWeight, item.quantity, item.unitPrice]
        );
      }
      return formattedItems;
    } catch (err) {
      console.warn('MySQL saveUserCart error:', err.message);
    }
  }

  let cart = CARTS_DB.find(c => Number(c.user_id) === numericUserId && c.status === 'ACTIVE');
  if (!cart) {
    cart = { id: CARTS_DB.length + 1, user_id: numericUserId, status: 'ACTIVE', items: [] };
    CARTS_DB.push(cart);
  }
  cart.items = formattedItems;
  return formattedItems;
};

export const mergeUserCartInDb = async (userId, guestItems = []) => {
  const existingItems = await getUserActiveCartFromDb(userId);
  if (!guestItems || guestItems.length === 0) {
    return existingItems;
  }

  const mergedMap = new Map();

  existingItems.forEach(item => {
    const key = `${item.id}_${item.selectedWeight}`;
    mergedMap.set(key, { ...item });
  });

  guestItems.forEach(guestItem => {
    const key = `${guestItem.id}_${guestItem.selectedWeight}`;
    if (mergedMap.has(key)) {
      const existing = mergedMap.get(key);
      existing.quantity += Number(guestItem.quantity || 1);
    } else {
      mergedMap.set(key, { ...guestItem, quantity: Number(guestItem.quantity || 1) });
    }
  });

  const mergedList = Array.from(mergedMap.values());
  return await saveUserCartToDb(userId, mergedList);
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

// =======================================================
// 4. Wishlist Repository
// =======================================================
export const getUserWishlistFromDb = async (userId) => {
  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(
        `SELECT w.*, p.name, p.base_price, p.image_url FROM wishlist w JOIN products p ON w.product_id = p.id WHERE w.user_id = ?`,
        [userId]
      );
      return rows;
    } catch (err) {
      console.warn('MySQL getWishlist error:', err.message);
    }
  }
  return WISHLIST_DB.filter(w => w.user_id === userId);
};

export const toggleWishlistItemInDb = async (userId, productId) => {
  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(`SELECT * FROM wishlist WHERE user_id = ? AND product_id = ?`, [userId, productId]);
      if (rows.length > 0) {
        await dbPool.execute(`DELETE FROM wishlist WHERE id = ?`, [rows[0].id]);
        return { action: 'REMOVED', productId };
      } else {
        await dbPool.execute(`INSERT INTO wishlist (user_id, product_id) VALUES (?, ?)`, [userId, productId]);
        return { action: 'ADDED', productId };
      }
    } catch (err) {
      console.warn('MySQL toggleWishlist error:', err.message);
    }
  }

  const index = WISHLIST_DB.findIndex(w => w.user_id === userId && w.product_id === productId);
  if (index >= 0) {
    WISHLIST_DB.splice(index, 1);
    return { action: 'REMOVED', productId };
  } else {
    WISHLIST_DB.push({ user_id: userId, product_id: productId });
    return { action: 'ADDED', productId };
  }
};

// =======================================================
// 5. Orders & Order Items Repository
// =======================================================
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
      const [orders] = await dbPool.execute(`SELECT * FROM orders ORDER BY created_at DESC`);
      for (const order of orders) {
        const [items] = await dbPool.execute(`SELECT * FROM order_items WHERE order_id = ?`, [order.order_id]);
        order.items = items;
        const [payments] = await dbPool.execute(`SELECT * FROM payments WHERE order_id = ? ORDER BY id DESC LIMIT 1`, [order.order_id]);
        if (payments.length > 0) {
          order.payment = payments[0];
        }
      }
      return orders;
    } catch (err) {
      console.warn('MySQL getAllOrders error:', err.message);
    }
  }
  return ORDERS_DB.map(o => {
    const payment = PAYMENTS_DB.find(p => p.order_id === (o.order_id || o.orderId));
    return { ...o, payment };
  });
};

// =======================================================
// 6. Payments Reconciliation Repository
// =======================================================
export const savePaymentRecord = async (paymentData) => {
  if (await ensureDb()) {
    try {
      await dbPool.execute(
        `INSERT INTO payments 
        (order_id, user_id, gateway, gateway_order_id, gateway_payment_id, gateway_signature, amount, currency, status, signature_verified, failure_reason) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
        status = VALUES(status), 
        gateway_payment_id = VALUES(gateway_payment_id), 
        gateway_signature = VALUES(gateway_signature),
        signature_verified = VALUES(signature_verified),
        failure_reason = VALUES(failure_reason)`,
        [
          paymentData.order_id,
          paymentData.user_id || null,
          paymentData.gateway || 'RAZORPAY',
          paymentData.gateway_order_id || null,
          paymentData.gateway_payment_id || null,
          paymentData.gateway_signature || null,
          paymentData.amount,
          paymentData.currency || 'INR',
          paymentData.status || 'CREATED',
          paymentData.signature_verified ? 1 : 0,
          paymentData.failure_reason || null
        ]
      );
      return paymentData;
    } catch (err) {
      console.warn('MySQL savePayment error:', err.message);
    }
  }

  const existingIdx = PAYMENTS_DB.findIndex(p => p.gateway_payment_id && p.gateway_payment_id === paymentData.gateway_payment_id);
  if (existingIdx >= 0) {
    PAYMENTS_DB[existingIdx] = { ...PAYMENTS_DB[existingIdx], ...paymentData };
  } else {
    PAYMENTS_DB.push(paymentData);
  }
  return paymentData;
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

// =======================================================
// 7. Delivery Zones Repository
// =======================================================
export const getDeliveryZoneByPincode = async (pincode) => {
  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(`SELECT * FROM delivery_zones WHERE pincode = ? AND is_active = TRUE`, [pincode]);
      if (rows.length > 0) return rows[0];
    } catch (err) {
      console.warn('MySQL getDeliveryZone error:', err.message);
    }
  }
  return { zone_name: 'Local Andhra Delivery', pincode, delivery_fee: 50.00, estimated_hours: 48, bulk_free_delivery_threshold: 500.00 };
};

// =======================================================
// 8. Notifications Repository
// =======================================================
export const getUserNotificationsFromDb = async (userId) => {
  if (await ensureDb()) {
    try {
      const [rows] = await dbPool.execute(`SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC`, [userId]);
      return rows;
    } catch (err) {
      console.warn('MySQL getNotifications error:', err.message);
    }
  }
  return NOTIFICATIONS_DB.filter(n => n.user_id === userId);
};

export const createNotificationInDb = async (notificationData) => {
  if (await ensureDb()) {
    try {
      await dbPool.execute(
        `INSERT INTO notifications (user_id, order_id, type, title, message) VALUES (?, ?, ?, ?, ?)`,
        [notificationData.user_id, notificationData.order_id || null, notificationData.type, notificationData.title, notificationData.message]
      );
      return notificationData;
    } catch (err) {
      console.warn('MySQL createNotification error:', err.message);
    }
  }
  NOTIFICATIONS_DB.push(notificationData);
  return notificationData;
};
