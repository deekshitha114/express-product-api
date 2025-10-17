const express = require('express');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json());

const FILE_PATH = path.join(__dirname, 'products.json');
function readProducts() {
  try {
    if (!fs.existsSync(FILE_PATH)) {
      fs.writeFileSync(FILE_PATH, '[]', 'utf-8');
    }
    const data = fs.readFileSync(FILE_PATH, 'utf-8');
    return JSON.parse(data || '[]');
  } catch (error) {
    console.error("Error reading file:", error);
    return [];
  }
}

function writeProducts(products) {
  fs.writeFileSync(FILE_PATH, JSON.stringify(products, null, 2), 'utf-8');
}

app.get('/products', (req, res) => {
  const products = readProducts();
  res.json(products);
});
app.post('/products', (req, res) => {
  const { name, price, inStock } = req.body;

  if (!name || typeof price !== 'number' || typeof inStock !== 'boolean') {
    return res.status(400).json({ error: "Invalid input. Required: name, price (number), inStock (boolean)." });
  }

  const products = readProducts();
  const newId = products.length ? products[products.length - 1].id + 1 : 1;
  const newProduct = { id: newId, name, price, inStock };

  products.push(newProduct);
  writeProducts(products);

  res.status(201).json(newProduct);
});
app.put('/products/:id', (req, res) => {
  const { id } = req.params;
  const { name, price, inStock } = req.body;

  const products = readProducts();
  const productIndex = products.findIndex(p => p.id === parseInt(id));

  if (productIndex === -1) {
    return res.status(404).json({ error: "Product not found." });
  }

  if (name !== undefined) products[productIndex].name = name;
  if (price !== undefined) products[productIndex].price = price;
  if (inStock !== undefined) products[productIndex].inStock = inStock;

  writeProducts(products);
  res.json(products[productIndex]);
});
app.delete('/products/:id', (req, res) => {
  const { id } = req.params;
  const products = readProducts();

  const newProducts = products.filter(p => p.id !== parseInt(id));

  if (newProducts.length === products.length) {
    return res.status(404).json({ error: "Product not found." });
  }

  writeProducts(newProducts);
  res.json({ message: `Product with id ${id} deleted successfully.` });
});
app.get('/products/instock', (req, res) => {
  const products = readProducts();
  const inStockProducts = products.filter(p => p.inStock === true);
  res.json(inStockProducts);
});
app.use((req, res) => {
  res.status(404).json({ error: "Route not found." });
});
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`✅ Server running at http://localhost:${PORT}`);
});
