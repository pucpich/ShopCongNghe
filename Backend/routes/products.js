import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_PATH = path.join(__dirname, '../data/products.json');

async function readProducts() {
  const data = await fs.readFile(DATA_PATH, 'utf-8');
  return JSON.parse(data);
}

async function writeProducts(products) {
  await fs.writeFile(DATA_PATH, JSON.stringify(products, null, 2), 'utf-8');
}

const router = express.Router();

// GET /products - Lấy danh sách tất cả sản phẩm
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    let products = await readProducts();

    if (category) {
      products = products.filter(
        (p) => p.category.toLowerCase() === String(category).toLowerCase()
      );
    }

    if (search) {
      const keyword = String(search).toLowerCase();
      products = products.filter((p) => p.name.toLowerCase().includes(keyword));
    }

    res.json(products);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi đọc dữ liệu' });
  }
});

// GET /products/:id - Chi tiết sản phẩm theo id (404 nếu không tồn tại)
router.get('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const products = await readProducts();
    const product = products.find((p) => p.id === id);
    if (!product) return res.status(404).json({ error: 'Không tìm thấy' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi đọc dữ liệu' });
  }
});

// POST /products - Thêm sản phẩm mới
router.post('/', async (req, res) => {
  try {
    const { name, category, price, image, stock } = req.body;

    // Validate: không được thiếu field
    if (!name || !category || price == null || image == null || stock == null) {
      return res.status(400).json({
        error: 'Thiếu field bắt buộc: name, category, price, image, stock',
      });
    }

    // Validate: price > 0
    const priceNum = Number(price);
    if (isNaN(priceNum) || priceNum <= 0) {
      return res.status(400).json({ error: 'price phải lớn hơn 0' });
    }

    // Validate: stock >= 0
    const stockNum = Number(stock);
    if (isNaN(stockNum) || stockNum < 0) {
      return res.status(400).json({ error: 'stock phải >= 0' });
    }

    const products = await readProducts();
    const nextId = Math.max(...products.map((p) => p.id), 0) + 1;
    const product = {
      id: nextId,
      name: String(name),
      category: String(category),
      price: priceNum,
      image: String(image),
      stock: stockNum,
    };
    products.push(product);
    await writeProducts(products);
    res.status(201).json(product);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi ghi dữ liệu' });
  }
});

// PUT /products/:id - Cập nhật sản phẩm (404 nếu không tồn tại)
router.put('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const products = await readProducts();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return res.status(404).json({ error: 'Không tìm thấy' });
    const { name, category, price, image, stock } = req.body;
    const p = products[index];
    if (name !== undefined) p.name = name;
    if (category !== undefined) p.category = category;
    if (price !== undefined) p.price = Number(price);
    if (image !== undefined) p.image = image;
    if (stock !== undefined) p.stock = Number(stock);
    await writeProducts(products);
    res.json(p);
  } catch (err) {
    res.status(500).json({ error: 'Lỗi ghi dữ liệu' });
  }
});

// DELETE /products/:id - Xóa sản phẩm (404 nếu không tồn tại)
router.delete('/:id', async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const products = await readProducts();
    const index = products.findIndex((p) => p.id === id);
    if (index === -1) return res.status(404).json({ error: 'Không tìm thấy' });
    products.splice(index, 1);
    await writeProducts(products);
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: 'Lỗi ghi dữ liệu' });
  }
});

export default router;
