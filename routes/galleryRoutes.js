const express = require('express');
const router = express.Router();
const galleryUpload = require('../middleware/galleryUploadMiddleware');
const { adminProtect } = require('../middleware/authMiddleware');
const {
    getGallery,
    getAdminGallery,
    uploadMedia,
    deleteMedia
} = require('../controllers/galleryController');

router.get('/gallery', getGallery);

router.get('/admin/gallery', adminProtect, getAdminGallery);

router.post(
    '/admin/gallery/upload',
    adminProtect,
    (req, res, next) => {
        const upload = galleryUpload.single('mediaFile');
        upload(req, res, function (err) {
            if (err) {
                return res.redirect('/admin/gallery?error=' + encodeURIComponent(err.message));
            }
            next();
        });
    },
    uploadMedia
);

router.post('/admin/gallery/delete/:id', adminProtect, deleteMedia);

module.exports = router;
