import express from 'express';
import mongoose from 'mongoose';
import cors from 'cors';
import dotenv from 'dotenv';
import jwt from 'jsonwebtoken';
import Product from './models/Product.js';

dotenv.config();

const app = express();
const ALLOWED_ADMIN = 'taanabaana.dev@gmail.com';

// CORS: allow local Vite dev servers + deployed Vercel frontend
const allowedOrigins = [
  'http://localhost:5173',
  'http://127.0.0.1:5173',
  process.env.FRONTEND_URL?.replace(/\/$/, ''),
].filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin) || origin.endsWith('.vercel.app')) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '20mb' }));
app.use(express.urlencoded({ limit: '20mb', extended: true }));

// Cache MongoDB Atlas connection across Vercel serverless invocations
let cachedPromise = null;

async function connectDB() {
  if (mongoose.connection.readyState === 1) return;
  if (!cachedPromise) {
    cachedPromise = mongoose
      .connect(process.env.MONGO_URI)
      .then((conn) => {
        console.log('Connected to MongoDB Atlas');
        return conn;
      })
      .catch((err) => {
        cachedPromise = null;
        console.error('MongoDB connection error:', err);
        throw err;
      });
  }
  await cachedPromise;
}

// Ensure DB is connected before any /api/products route runs
app.use('/api/products', async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch {
    res.status(500).json({ message: 'Database connection failed' });
  }
});

// Generate a unique 4-digit product code (1000 - 9999)
async function generateUniqueProductCode() {
  let code;
  let exists = true;
  while (exists) {
    code = Math.floor(1000 + Math.random() * 9000).toString();
    exists = await Product.exists({ productCode: code });
  }
  return code;
}

// Protect Admin Routes
const verifyAdmin = (req, res, next) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Unauthorized' });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (decoded.email !== ALLOWED_ADMIN) {
      return res.status(403).json({ message: 'Access denied' });
    }
    req.admin = decoded;
    next();
  } catch {
    res.status(403).json({ message: 'Invalid or expired token' });
  }
};

// Optional check to identify authenticated admin on public GET routes
const isRequestFromAdmin = (req) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return false;

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    return decoded.email === ALLOWED_ADMIN;
  } catch {
    return false;
  }
};

// --- PUBLIC ROUTES ---

// Get all kurtis (excludes archived items for customers)
app.get('/api/products', async (req, res) => {
  try {
    const showAll = req.query.includeArchived === 'true' && isRequestFromAdmin(req);
    const filter = showAll ? {} : { isArchived: { $ne: true } };
    const products = await Product.find(filter).sort({ createdAt: -1 });

    for (const item of products) {
      if (!item.productCode) {
        item.productCode = await generateUniqueProductCode();
        await item.save();
      }
    }

    res.json(products);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single kurti by slug (blocks archived items from customers)
app.get('/api/products/:slug', async (req, res) => {
  try {
    const product = await Product.findOne({ slug: req.params.slug });
    if (!product || (product.isArchived && !isRequestFromAdmin(req))) {
      return res.status(404).json({ message: 'Kurti not found' });
    }

    if (!product.productCode) {
      product.productCode = await generateUniqueProductCode();
      await product.save();
    }

    res.json(product);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// --- ADMIN ROUTES ---

app.post('/api/admin/login', (req, res) => {
  const { email, password } = req.body;
  const normalizedEmail = email?.trim().toLowerCase();

  if (normalizedEmail === ALLOWED_ADMIN && password === process.env.ADMIN_PASSWORD) {
    const token = jwt.sign(
      { email: ALLOWED_ADMIN, role: 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '1d' }
    );
    return res.json({ token, email: ALLOWED_ADMIN });
  }

  res.status(401).json({ message: 'Invalid admin credentials' });
});

app.get('/api/admin/verify', verifyAdmin, (req, res) => {
  res.json({ valid: true, email: req.admin.email });
});

// Add new Kurti with auto-generated 4-digit productCode
app.post('/api/products', verifyAdmin, async (req, res) => {
  try {
    const productCode = await generateUniqueProductCode();
    const newProduct = new Product({
      ...req.body,
      productCode,
    });

    const baseSlug = req.body.name
      ?.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const existing = await Product.findOne({ slug: baseSlug });
    if (existing) {
      newProduct.slug = `${baseSlug}-${productCode}`;
    }

    const saved = await newProduct.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error('Error saving product:', err);
    res.status(400).json({ message: err.message });
  }
});

// Archive / Unarchive Kurti (Protected)
app.patch('/api/products/:id/archive', verifyAdmin, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Kurti not found' });

    product.isArchived =
      typeof req.body.isArchived === 'boolean'
        ? req.body.isArchived
        : !product.isArchived;

    const updated = await product.save();
    res.json(updated);
  } catch (err) {
    console.error('Error archiving product:', err);
    res.status(400).json({ message: err.message });
  }
});

// Modify existing Kurti (Protected)
app.put('/api/products/:id', verifyAdmin, async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: 'Kurti not found' });

    const { name, price, category, sizes, heroImage, otherImages, description } = req.body;

    if (name !== undefined) product.name = name;
    if (price !== undefined) product.price = price;
    if (category !== undefined) product.category = category;
    if (sizes !== undefined) product.sizes = sizes;
    if (heroImage !== undefined) product.heroImage = heroImage;
    if (otherImages !== undefined) product.otherImages = otherImages;
    if (description !== undefined) product.description = description;

    if (!product.productCode) {
      product.productCode = await generateUniqueProductCode();
    }

    // Check slug collision if name changed
    if (product.isModified('name')) {
      const baseSlug = product.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');

      const duplicate = await Product.findOne({
        slug: baseSlug,
        _id: { $ne: product._id },
      });

      if (duplicate) {
        product.slug = `${baseSlug}-${product.productCode}`;
      }
    }

    const updated = await product.save();
    res.json(updated);
  } catch (err) {
    console.error('Error updating product:', err);
    res.status(400).json({ message: err.message });
  }
});

// Delete Kurti (Protected)
app.delete('/api/products/:id', verifyAdmin, async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Start local server only when not running on Vercel
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  connectDB()
    .then(() => {
      app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
    })
    .catch(() => process.exit(1));
}

export default app;