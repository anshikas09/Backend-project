const Gallery = require('../models/Gallery');
const asyncHandler = require('../utils/asyncHandler');
const fs = require('fs');
const path = require('path');

const getGallery = asyncHandler(async (req, res) => {
    const photos = await Gallery.find({ mediaType: 'image' }).sort({ createdAt: -1 });
    const videos = await Gallery.find({ mediaType: 'video' }).sort({ createdAt: -1 });
    
    res.render('gallery', { photos, videos });
});

const getAdminGallery = asyncHandler(async (req, res) => {
    const mediaList = await Gallery.find().sort({ createdAt: -1 });
    res.render('adminGallery', { mediaList });
});

const uploadMedia = asyncHandler(async (req, res) => {
    if (!req.file) {
        return res.redirect('/admin/gallery?error=' + encodeURIComponent('Please upload a valid file.'));
    }

    const { title, description, mediaType } = req.body;
    let fileUrl = '';

    if (mediaType === 'image') {
        fileUrl = '/uploads/images/' + req.file.filename;
    } else if (mediaType === 'video') {
        fileUrl = '/uploads/videos/' + req.file.filename;
    }

    const galleryItem = new Gallery({
        title,
        description,
        mediaType,
        fileUrl,
        uploadedBy: req.admin ? req.admin._id : null
    });

    await galleryItem.save();
    res.redirect('/admin/gallery?success=' + encodeURIComponent('Media uploaded successfully!'));
});

const deleteMedia = asyncHandler(async (req, res) => {
    const galleryItem = await Gallery.findById(req.params.id);
    
    if (!galleryItem) {
        return res.redirect('/admin/gallery?error=' + encodeURIComponent('Media not found.'));
    }

    const filePath = path.join(__dirname, '../public', galleryItem.fileUrl);
    if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
    }

    await Gallery.deleteOne({ _id: req.params.id });
    res.redirect('/admin/gallery?success=' + encodeURIComponent('Media deleted successfully!'));
});

module.exports = {
    getGallery,
    getAdminGallery,
    uploadMedia,
    deleteMedia
};
