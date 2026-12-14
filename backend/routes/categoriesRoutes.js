import express from 'express';
import { discoveryData } from '../data/discoveryStore.js';

const router = express.Router();

// GET /api/categories - Get all 30 categories
router.get('/', (req, res) => {
  try {
    const { search } = req.query;
    let result = discoveryData.categories;

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(q) ||
          c.tagline?.toLowerCase().includes(q) ||
          c.items.some((i) => i.name.toLowerCase().includes(q))
      );
    }

    res.json({
      success: true,
      count: result.length,
      total: discoveryData.categories.length,
      categories: result
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/categories/:id - Get specific category
router.get('/:id', (req, res) => {
  try {
    const category = discoveryData.categories.find(
      (c) => c.id.toLowerCase() === req.params.id.toLowerCase()
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: `Category with ID '${req.params.id}' not found`
      });
    }

    res.json({
      success: true,
      category
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET /api/categories/:id/items - Get dishes for a category with filters
router.get('/:id/items', (req, res) => {
  try {
    const category = discoveryData.categories.find(
      (c) => c.id.toLowerCase() === req.params.id.toLowerCase()
    );

    if (!category) {
      return res.status(404).json({
        success: false,
        message: `Category with ID '${req.params.id}' not found`
      });
    }

    const { veg, maxPrice, minRating, search } = req.query;
    let items = category.items;

    if (veg !== undefined) {
      const isVeg = veg === 'true';
      items = items.filter((i) => i.isVeg === isVeg);
    }

    if (maxPrice) {
      items = items.filter((i) => i.price <= Number(maxPrice));
    }

    if (minRating) {
      items = items.filter((i) => i.rating >= Number(minRating));
    }

    if (search) {
      const q = search.toLowerCase();
      items = items.filter(
        (i) =>
          i.name.toLowerCase().includes(q) ||
          i.description?.toLowerCase().includes(q) ||
          i.restaurant?.toLowerCase().includes(q)
      );
    }

    res.json({
      success: true,
      categoryName: category.name,
      count: items.length,
      items
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

export default router;
