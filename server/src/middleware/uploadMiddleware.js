/**
 * File Upload Middleware
 * Handles file uploads using Multer
 */

const multer = require('multer');
const path = require('path');
const fs = require('fs');

// Create uploads directory if it doesn't exist
const uploadDir = './uploads';
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

// Configure storage
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        // Determine destination based on route
        let folder = 'general';
        
        if (req.baseUrl.includes('notes')) {
            folder = 'notes';
        } else if (req.baseUrl.includes('assignments')) {
            folder = 'assignments';
        } else if (req.baseUrl.includes('resources')) {
            folder = 'resources';
        }
        
        const uploadPath = path.join(uploadDir, folder);
        
        // Create folder if it doesn't exist
        if (!fs.existsSync(uploadPath)) {
            fs.mkdirSync(uploadPath, { recursive: true });
        }
        
        cb(null, uploadPath);
    },
    filename: function (req, file, cb) {
        // Generate unique filename: timestamp-randomstring-originalname
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path.extname(file.originalname);
        const name = path.basename(file.originalname, ext);
        
        cb(null, name + '-' + uniqueSuffix + ext);
    }
});

// File filter - only allow specific file types
const fileFilter = (req, file, cb) => {
    // Allowed extensions
    const allowedExtensions = [
        '.pdf',  // PDF documents
        '.doc', '.docx',  // Word documents
        '.txt',  // Text files
        '.jpg', '.jpeg', '.png', '.gif',  // Images
        '.zip', '.rar'  // Archives
    ];
    
    const ext = path.extname(file.originalname).toLowerCase();
    
    if (allowedExtensions.includes(ext)) {
        cb(null, true);  // Accept file
    } else {
        cb(new Error(`File type ${ext} is not supported. Allowed types: ${allowedExtensions.join(', ')}`), false);
    }
};

// Configure multer
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 10 * 1024 * 1024  // 10 MB file size limit
    },
    fileFilter: fileFilter
});

// Middleware for single file upload
const uploadSingle = (fieldName = 'file') => {
    return (req, res, next) => {
        const uploadMiddleware = upload.single(fieldName);
        
        uploadMiddleware(req, res, (err) => {
            if (err) {
                console.log('Multer error:', err.code, err.message);
                
                if (err instanceof multer.MulterError) {
                    // Multer-specific errors
                    if (err.code === 'LIMIT_FILE_SIZE') {
                        return res.status(400).json({
                            success: false,
                            message: 'File size too large. Maximum size is 10MB'
                        });
                    }
                    
                    return res.status(400).json({
                        success: false,
                        message: err.message
                    });
                }
                
                // Custom errors (e.g., file type validation)
                return res.status(400).json({
                    success: false,
                    message: err.message
                });
            }
            
            // No error, proceed to next middleware/controller
            next();
        });
    };
};

// Middleware for multiple files upload
const uploadMultiple = (fieldName = 'files', maxCount = 5) => {
    return (req, res, next) => {
        const uploadMiddleware = upload.array(fieldName, maxCount);
        
        uploadMiddleware(req, res, (err) => {
            if (err instanceof multer.MulterError) {
                if (err.code === 'LIMIT_FILE_SIZE') {
                    return res.status(400).json({
                        success: false,
                        message: 'One or more files exceed 5MB size limit'
                    });
                }
                
                if (err.code === 'LIMIT_FILE_COUNT') {
                    return res.status(400).json({
                        success: false,
                        message: `Maximum ${maxCount} files allowed`
                    });
                }
                
                return res.status(400).json({
                    success: false,
                    message: err.message
                });
            } else if (err) {
                return res.status(400).json({
                    success: false,
                    message: err.message
                });
            }
            
            next();
        });
    };
};

// Helper function to delete file
const deleteFile = (filePath) => {
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
        return true;
    }
    return false;
};

module.exports = {
    uploadSingle,
    uploadMultiple,
    deleteFile
};
