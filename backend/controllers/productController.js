import { getAllProductsFromDb, getProductByIdFromDb } from '../config/db.js';

// Get All Products with filtering and sorting
export const getProducts = async (req, res) => {
  try {
    const { category, search, sortBy, priceRange } = req.query;
    let results = await getAllProductsFromDb();

    // Category filter (matches primary category or subcategory)
    if (category && category !== 'all') {
      results = results.filter(p => p.category === category || p.subcategory === category);
    }

    // Search filter
    if (search) {
      const query = search.toLowerCase();
      results = results.filter(p =>
        p.name.toLowerCase().includes(query) ||
        (p.shortDescription && p.shortDescription.toLowerCase().includes(query)) ||
        (p.ingredients && String(p.ingredients).toLowerCase().includes(query))
      );
    }

    // Price filter
    if (priceRange !== undefined && priceRange !== '') {
      const maxPrice = Number(priceRange);
      if (!Number.isNaN(maxPrice)) {
        results = results.filter(p => p.price <= maxPrice);
      }
    }

    // Sorting
    if (sortBy === 'price-low') {
      results.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      results.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      results.sort((a, b) => b.rating - a.rating);
    } else if (sortBy === 'bestseller') {
      results.sort((a, b) => Number(Boolean(b.isBestSeller)) - Number(Boolean(a.isBestSeller)));
    }

    return res.json({
      success: true,
      count: results.length,
      data: results
    });
  } catch (err) {
    console.error('getProducts Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load pickle products.' });
  }
};

// Get Product by ID
export const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await getProductByIdFromDb(id);

    if (!product) {
      return res.status(404).json({ success: false, message: 'Pickle product not found' });
    }

    return res.json({ success: true, data: product });
  } catch (err) {
    console.error('getProductById Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load pickle product.' });
  }
};

// Get Bestsellers
export const getBestsellers = async (req, res) => {
  try {
    const allProducts = await getAllProductsFromDb();
    const bestsellers = allProducts.filter(p => p.isBestSeller);
    return res.json({ success: true, count: bestsellers.length, data: bestsellers });
  } catch (err) {
    console.error('getBestsellers Error:', err);
    return res.status(500).json({ success: false, message: 'Failed to load bestsellers.' });
  }
};
