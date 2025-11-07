// api/products.js
const express = require('express');
const router = express.Router();
const supabase = require('./config');

// Get all product categories
router.get('/categories', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('ProductCategories')
      .select('*');
    
    if (error) throw error;
    
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get products by category
router.get('/category/:categoryId', async (req, res) => {
  try {
    const { categoryId } = req.params;
    const { data, error } = await supabase
      .from('Products')
      .select('*')
      .eq('category_id', categoryId);
    
    if (error) throw error;
    
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all products
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('Products')
      .select(`
        *,
        ProductCategories (
          category_name,
          description
        )
      `);
    
    if (error) throw error;
    
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get product by ID
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabase
      .from('Products')
      .select(`
        *,
        ProductCategories (
          category_name,
          description
        )
      `)
      .eq('product_id', id)
      .single();
    
    if (error) throw error;
    
    res.status(200).json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new product (Admin only)
router.post('/', async (req, res) => {
  try {
    const { category_id, product_name, description, image_url, measurement_unit } = req.body;
    
    const { data, error } = await supabase
      .from('Products')
      .insert([
        { 
          category_id, 
          product_name, 
          description, 
          image_url, 
          measurement_unit 
        }
      ])
      .select();
    
    if (error) throw error;
    
    res.status(201).json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create new product category (Admin only)
router.post('/categories', async (req, res) => {
  try {
    const { category_name, description } = req.body;
    
    const { data, error } = await supabase
      .from('ProductCategories')
      .insert([
        { 
          category_name, 
          description 
        }
      ])
      .select();
    
    if (error) throw error;
    
    res.status(201).json(data[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update product
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const { error } = await supabase
      .from('Products')
      .update(updates)
      .eq('product_id', id);
    
    if (error) throw error;
    
    res.status(200).json({ message: 'Product updated successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete product
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const { error } = await supabase
      .from('Products')
      .delete()
      .eq('product_id', id);
    
    if (error) throw error;
    
    res.status(200).json({ message: 'Product deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;