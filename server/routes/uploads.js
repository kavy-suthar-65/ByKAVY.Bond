import { Router } from 'express';
import { upload } from '../middleware/upload.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

// Accept either 'file' or 'image' field name from admin uploaders
const uploadEither = upload.fields([
  { name: 'file', maxCount: 1 },
  { name: 'image', maxCount: 1 },
]);

// POST /api/uploads — File upload endpoint (Admin protected)
router.post('/', requireAdmin, uploadEither, (req, res) => {
  try {
    const uploadedFile = req.files?.file?.[0] || req.files?.image?.[0] || req.file;
    if (!uploadedFile) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const allowedFolders = ['products', 'banners', 'logos', 'pages', 'uploads'];
    const rawFolder = req.body?.folder || 'uploads';
    const folder = allowedFolders.includes(rawFolder) ? rawFolder : 'uploads';
    const fileUrl = `/storage/${folder}/${uploadedFile.filename}`;

    res.json({
      message: 'File uploaded successfully',
      url: fileUrl,
      imageUrl: fileUrl,
      path: fileUrl,
      filename: uploadedFile.filename,
      size: uploadedFile.size,
    });
  } catch (err) {
    console.error('[Uploads] Upload error:', err.message);
    res.status(500).json({ error: 'File upload failed' });
  }
});

export default router;
