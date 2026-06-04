
const multer = require('multer');
const path = require('path');

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, '/app/uploads/marketplace/'); // Reuse existing mapped volume
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({ 
    storage: storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const allowedImage = /jpeg|jpg|png|gif|webp/;
        const allowedDoc = /pdf|doc|docx/;
        const ext = path.extname(file.originalname).toLowerCase();
        
        if (file.fieldname === 'resume') {
            if (allowedDoc.test(ext)) return cb(null, true);
            return cb(new Error('Only PDFs and Word docs allowed for resume'));
        } else {
            if (allowedImage.test(ext)) return cb(null, true);
            return cb(new Error('Only images allowed'));
        }
    }
});

exports.uploadFile = upload.single('file');

exports.handleUpload = (req, res) => {
    try {
        if (!req.file) return res.status(400).json({ message: 'No file uploaded or invalid format' });
        // Return URL assuming uploads folder is served statically or via Nginx
        const fileUrl = `/uploads/marketplace/${req.file.filename}`;
        res.json({ url: fileUrl });
    } catch(err) {
        res.status(500).json({ error: err.message });
    }
};
