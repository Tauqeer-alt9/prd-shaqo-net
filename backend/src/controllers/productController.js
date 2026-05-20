const db = require('../config/db');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Active SSE clients listening for real-time updates
let sseClients = [];

exports.productEventsHandler = (req, res) => {
    res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'X-Accel-Buffering': 'no' // Prevent Nginx proxy buffering
    });

    // Send keep-alive
    res.write('retry: 5000\n\n');

    // Add to clients list
    sseClients.push(res);

    // Remove client when request closes
    req.on('close', () => {
        sseClients = sseClients.filter(client => client !== res);
    });
};

const notifyClients = (data) => {
    sseClients.forEach(client => {
        client.write(`data: ${JSON.stringify(data)}\n\n`);
    });
};


// ─── Multer Configuration ──────────────────────────────────────────────────
const UPLOADS_DIR = path.join(__dirname, '../../uploads/marketplace');

// Ensure uploads directory exists at runtime
if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, UPLOADS_DIR),
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname);
        cb(null, `product-${uniqueSuffix}${ext}`);
    }
});

const fileFilter = (req, file, cb) => {
    const allowed = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
    if (allowed.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only JPEG, PNG, WebP, and GIF images are allowed.'), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 10 * 1024 * 1024 } // 10 MB max per file
});

// Export multer middleware for use in routes
exports.uploadMiddleware = upload.array('images', 10); // max 10 images

// ─── Get all products (with images from product_images table) ───────────
exports.getProducts = async (req, res) => {
    try {
        const [products] = await db.query('SELECT * FROM products ORDER BY created_at DESC');

        // Fetch images for each product from product_images table
        for (let p of products) {
            const [images] = await db.query(
                'SELECT id, filename, original_name FROM product_images WHERE product_id = ? ORDER BY id ASC',
                [p.id]
            );
            p.image_files = images.map(img => ({
                id: img.id,
                url: `/uploads/marketplace/${img.filename}`,
                original_name: img.original_name
            }));

            // Backward compat: also parse legacy images column
            try {
                p.legacy_images = JSON.parse(p.images);
            } catch (e) {
                p.legacy_images = p.images ? p.images.split(',').map(s => s.trim()).filter(Boolean) : [];
            }
        }

        res.status(200).json(products);
    } catch (err) {
        console.error('GetProducts Error:', err);
        res.status(500).json({ message: 'Server error retrieving products.', error: err.message });
    }
};

// ─── Get single product ─────────────────────────────────────────────────
exports.getProductById = async (req, res) => {
    try {
        const { id } = req.params;
        const [products] = await db.query('SELECT * FROM products WHERE id = ?', [id]);

        if (products.length === 0) {
            return res.status(404).json({ message: 'Product not found.' });
        }

        const product = products[0];

        // Fetch images from product_images table
        const [images] = await db.query(
            'SELECT id, filename, original_name FROM product_images WHERE product_id = ? ORDER BY id ASC',
            [id]
        );
        product.image_files = images.map(img => ({
            id: img.id,
            url: `/uploads/marketplace/${img.filename}`,
            original_name: img.original_name
        }));

        // Backward compat
        try {
            product.legacy_images = JSON.parse(product.images);
        } catch (e) {
            product.legacy_images = product.images ? product.images.split(',').map(s => s.trim()).filter(Boolean) : [];
        }

        res.status(200).json(product);
    } catch (err) {
        console.error('GetProductById Error:', err);
        res.status(500).json({ message: 'Server error retrieving product.', error: err.message });
    }
};

// ─── Create Product with uploaded images ────────────────────────────────
exports.createProduct = async (req, res) => {
    try {
        const { title, description, price, address } = req.body;
        const userId = req.user.id;

        if (!title || !description || price === undefined || !address) {
            return res.status(400).json({ message: 'Title, description, price, and address are required.' });
        }

        if (!req.files || req.files.length === 0) {
            return res.status(400).json({ message: 'At least one product image is required.' });
        }

        // Build legacy images string from uploaded filenames for backward compat
        const imageUrls = req.files.map(f => `/uploads/marketplace/${f.filename}`);
        const imagesStr = JSON.stringify(imageUrls);

        // Insert product
        const [result] = await db.query(
            'INSERT INTO products (title, description, price, address, images, status, created_by) VALUES (?, ?, ?, ?, ?, ?, ?)',
            [title, description, price, address, imagesStr, 'active', userId]
        );

        const productId = result.insertId;

        // Insert into product_images table
        for (const file of req.files) {
            await db.query(
                'INSERT INTO product_images (product_id, filename, original_name, mime_type, file_size) VALUES (?, ?, ?, ?, ?)',
                [productId, file.filename, file.originalname, file.mimetype, file.size]
            );
        }

        notifyClients({ type: 'create', productId });

        res.status(201).json({
            message: 'Marketplace product listed successfully.',
            productId,
            images: imageUrls
        });
    } catch (err) {
        console.error('CreateProduct Error:', err);
        res.status(500).json({ message: 'Server error listing product.', error: err.message });
    }
};

// ─── Delete Product (and its images from disk + DB) ─────────────────────
exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;

        // First get image filenames so we can delete from disk
        const [images] = await db.query('SELECT filename FROM product_images WHERE product_id = ?', [id]);

        const [result] = await db.query('DELETE FROM products WHERE id = ?', [id]);
        // product_images rows are auto-deleted via ON DELETE CASCADE

        if (result.affectedRows === 0) {
            return res.status(404).json({ message: 'Product not found.' });
        }

        // Clean up files from disk
        for (const img of images) {
            const filePath = path.join(UPLOADS_DIR, img.filename);
            fs.unlink(filePath, (err) => {
                if (err) console.warn(`Could not delete file ${filePath}:`, err.message);
            });
        }

        notifyClients({ type: 'delete', productId: id });

        res.status(200).json({ message: 'Product listing removed successfully.' });
    } catch (err) {
        console.error('DeleteProduct Error:', err);
        res.status(500).json({ message: 'Server error removing product.', error: err.message });
    }
};

// ─── Get images for a specific product ──────────────────────────────────
exports.getProductImages = async (req, res) => {
    try {
        const { id } = req.params;
        const [images] = await db.query(
            'SELECT id, filename, original_name, mime_type, file_size, created_at FROM product_images WHERE product_id = ? ORDER BY id ASC',
            [id]
        );

        const result = images.map(img => ({
            id: img.id,
            url: `/uploads/marketplace/${img.filename}`,
            original_name: img.original_name,
            mime_type: img.mime_type,
            file_size: img.file_size,
            created_at: img.created_at
        }));

        res.status(200).json(result);
    } catch (err) {
        console.error('GetProductImages Error:', err);
        res.status(500).json({ message: 'Server error retrieving product images.', error: err.message });
    }
};
