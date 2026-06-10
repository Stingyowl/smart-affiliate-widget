const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Load product data
const products = JSON.parse(fs.readFileSync(path.join(__dirname, 'products.json'), 'utf8'));

// ============ API ROUTES ============

// Health check
app.get('/api/health', (req, res) => {
  const sites = Object.keys(products);
  const stats = {};
  sites.forEach(s => {
    stats[s] = Object.keys(products[s].categories).length + ' categories';
  });
  res.json({ status: 'ok', sites: stats, uptime: process.uptime() });
});

// Get products for a site, optionally filtered by category
app.get('/api/products', (req, res) => {
  const { site, category } = req.query;

  if (!site || !products[site]) {
    return res.status(400).json({ error: 'Invalid or missing site parameter' });
  }

  const siteData = products[site];
  const tag = siteData.tag;

  if (category) {
    const cat = siteData.categories[category];
    if (!cat) {
      return res.status(404).json({ error: 'Category not found', available: Object.keys(siteData.categories) });
    }
    return res.json({
      site,
      tag,
      category: cat.name,
      products: cat.products
    });
  }

  // Return all categories
  const result = {
    site,
    tag,
    categories: {}
  };
  for (const [key, cat] of Object.entries(siteData.categories)) {
    result.categories[key] = {
      name: cat.name,
      count: cat.products.length
    };
  }
  res.json(result);
});

// Get random product recommendations (great for widgets without a specific category)
app.get('/api/random', (req, res) => {
  const { site } = req.query;

  if (!site || !products[site]) {
    return res.status(400).json({ error: 'Invalid or missing site parameter' });
  }

  const siteData = products[site];
  const cats = Object.keys(siteData.categories);
  const selected = [];

  // Pick up to 3 products from different categories
  const shuffledCats = cats.sort(() => Math.random() - 0.5).slice(0, 3);
  for (const catKey of shuffledCats) {
    const catProducts = siteData.categories[catKey].products;
    const randomProduct = catProducts[Math.floor(Math.random() * catProducts.length)];
    selected.push({ ...randomProduct, category: siteData.categories[catKey].name });
  }

  res.json({ site, tag: siteData.tag, products: selected });
});

// Get specific product by URL path (for tracking/deep-linking)
app.get('/go/:site/:category/:index', (req, res) => {
  const { site, category, index } = req.params;

  if (!products[site]) return res.status(404).json({ error: 'Site not found' });
  const cat = products[site].categories[category];
  if (!cat) return res.status(404).json({ error: 'Category not found' });

  const productIndex = parseInt(index, 10);
  if (isNaN(productIndex) || productIndex < 0 || productIndex >= cat.products.length) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const product = cat.products[productIndex];
  
  // Log click (could be enhanced with analytics)
  console.log(`[CLICK] ${site}/${category}/${index} -> ${product.name}`);

  res.redirect(302, product.url);
});

// ============ STATIC FILES ============
app.use('/widget.js', express.static(path.join(__dirname, 'widget.js')));
app.use('/widget.css', express.static(path.join(__dirname, 'widget.css')));

// ============ START ============
app.listen(PORT, () => {
  console.log(`Smart Widget API running on port ${PORT}`);
  console.log(`Sites loaded: ${Object.keys(products).join(', ')}`);
  Object.entries(products).forEach(([site, data]) => {
    console.log(`  ${site}: ${Object.keys(data.categories).length} categories, tag=${data.tag}`);
  });
});
