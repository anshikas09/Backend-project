const multer = require('multer');
const path = require('path');
const fs = require('fs');

const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const mediaType = req.body.mediaType;
        let dest = '';
        
        if (mediaType === 'image') {
            dest = path.join(__dirname, '../public/uploads/images');
        } else if (mediaType === 'video') {
            dest = path.join(__dirname, '../public/uploads/videos');
        } else {
            return cb(new Error('Invalid mediaType'), false);
        }
        
        if (!fs.existsSync(dest)) {
            fs.mkdirSync(dest, { recursive: true });
        }
        
        cb(null, dest);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const fileFilter = (req, file, cb) => {
    const mediaType = req.body.mediaType;
    
    if (mediaType === 'image') {
        const allowedImageTypes = /jpeg|jpg|png|webp/;
        const extname = allowedImageTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedImageTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only images (jpg, jpeg, png, webp) are allowed!'), false);
        }
    } else if (mediaType === 'video') {
        const allowedVideoTypes = /mp4|mov|avi/;
        const extname = allowedVideoTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedVideoTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only videos (mp4, mov, avi) are allowed!'), false);
        }
    } else {
        cb(new Error('Invalid media type specified!'), false);
    }
};

const galleryUpload = multer({
    storage: storage,
    fileFilter: fileFilter,
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB
});

module.exports = galleryUpload;
