import Category from '../models/Category.js';
import MenuItem from '../models/MenuItem.js';
import fs from 'fs';
import path from 'path';

// ─── Helper: safely delete an uploaded file ──────────────────
const deleteFile = (filePath) => {
  if (!filePath) return;
  const abs = path.join(process.cwd(), filePath);
  if (fs.existsSync(abs)) {
    fs.unlink(abs, (err) => { if (err) console.warn('Could not delete file:', abs); });
  }
};

// ─── Helper: build clean update data from multipart body ─────
// Strips out any "image" field that came from req.body (it'll be
// an empty object {} when FormData is sent) — we set it from
// req.files / req.file instead.
const buildItemData = (body, files) => {
  const {
    name, description, category, price, preparationTime,
    isAvailable, isPopular, isFeatured,
    preparationNotes, tags, ingredients,
    // ⚠️ Intentionally destructure + discard "image" from body
    // so it never reaches mongoose as an object
    image: _ignoredImage,
    images: _ignoredImages,
    ...rest
  } = body;

  const data = {};

  if (name            !== undefined) data.name            = name;
  if (description     !== undefined) data.description     = description;
  if (category        !== undefined) data.category        = category;
  if (price           !== undefined) data.price           = Number(price);
  if (preparationTime !== undefined) data.preparationTime = Number(preparationTime);
  if (preparationNotes !== undefined) data.preparationNotes = preparationNotes;

  // Booleans come as strings from FormData
  if (isAvailable !== undefined) data.isAvailable = isAvailable === 'true' || isAvailable === true;
  if (isPopular   !== undefined) data.isPopular   = isPopular   === 'true' || isPopular   === true;
  if (isFeatured  !== undefined) data.isFeatured  = isFeatured  === 'true' || isFeatured  === true;

  // Arrays that come as comma-separated strings or JSON
  if (tags) {
    try { data.tags = JSON.parse(tags); } catch { data.tags = String(tags).split(',').map((t) => t.trim()).filter(Boolean); }
  }
  if (ingredients) {
    try { data.ingredients = JSON.parse(ingredients); } catch { data.ingredients = String(ingredients).split(',').map((t) => t.trim()).filter(Boolean); }
  }

  // ── Handle uploaded files ──────────────────────────────────
  if (files) {
    // multer fields: { mainImage: [file], galleryImages: [file, file, ...] }
    if (files.mainImage && files.mainImage.length > 0) {
      data.image = `/uploads/${files.mainImage[0].filename}`;
    }
    if (files.galleryImages && files.galleryImages.length > 0) {
      data.images = files.galleryImages.map((f) => `/uploads/${f.filename}`);
    }
  }

  return data;
};

// ─── Categories ───────────────────────────────────────────────

export const getCategories = async (req, res, next) => {
  try {
    const filter = req.query.all === 'true' ? {} : { isActive: true };
    const categories = await Category.find(filter).sort({ sortOrder: 1, name: 1 });
    res.json({ success: true, data: categories });
  } catch (error) { next(error); }
};

export const createCategory = async (req, res, next) => {
  try {
    const category = await Category.create(req.body);
    res.status(201).json({ success: true, data: category });
  } catch (error) { next(error); }
};

export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findByIdAndUpdate(
      req.params.id, req.body, { new: true, runValidators: true }
    );
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json({ success: true, data: category });
  } catch (error) { next(error); }
};

export const deleteCategory = async (req, res, next) => {
  try {
    const itemCount = await MenuItem.countDocuments({ category: req.params.id });
    if (itemCount > 0) {
      return res.status(400).json({ success: false, message: 'Cannot delete category that has menu items' });
    }
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json({ success: true, message: 'Category deleted' });
  } catch (error) { next(error); }
};

// ─── Menu Items ───────────────────────────────────────────────

export const getMenuItems = async (req, res, next) => {
  try {
    const { category, search, available, featured, popular, page = 1, limit = 50 } = req.query;
    const filter = {};

    if (category)         filter.category   = category;
    if (available === 'true') filter.isAvailable = true;
    if (featured  === 'true') filter.isFeatured  = true;
    if (popular   === 'true') filter.isPopular   = true;
    if (search)           filter.$text = { $search: search };

    const skip = (Number(page) - 1) * Number(limit);
    const [items, total] = await Promise.all([
      MenuItem.find(filter)
        .populate('category', 'name')
        .sort({ sortOrder: 1, name: 1 })
        .skip(skip)
        .limit(Number(limit)),
      MenuItem.countDocuments(filter),
    ]);

    res.json({ success: true, data: items, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (error) { next(error); }
};

export const getMenuItem = async (req, res, next) => {
  try {
    const item = await MenuItem.findById(req.params.id).populate('category', 'name');
    if (!item) return res.status(404).json({ success: false, message: 'Menu item not found' });
    res.json({ success: true, data: item });
  } catch (error) { next(error); }
};

export const createMenuItem = async (req, res, next) => {
  try {
    const data = buildItemData(req.body, req.files);
    const item = await MenuItem.create(data);
    const populated = await item.populate('category', 'name');
    res.status(201).json({ success: true, data: populated });
  } catch (error) {
    // Clean up any uploaded files on error
    if (req.files?.mainImage)    req.files.mainImage.forEach((f) => deleteFile(`/uploads/${f.filename}`));
    if (req.files?.galleryImages) req.files.galleryImages.forEach((f) => deleteFile(`/uploads/${f.filename}`));
    next(error);
  }
};

export const updateMenuItem = async (req, res, next) => {
  try {
    const data = buildItemData(req.body, req.files);

    // Handle "remove gallery image" request
    // Frontend can send: removeImages=["path1","path2"]
    if (req.body.removeImages) {
      let toRemove = [];
      try { toRemove = JSON.parse(req.body.removeImages); } catch {}
      if (toRemove.length) {
        toRemove.forEach(deleteFile);
        // Pull from the array in DB
        await MenuItem.findByIdAndUpdate(req.params.id, { $pull: { images: { $in: toRemove } } });
      }
    }

    // If new gallery images uploaded, append them (don't replace)
    if (data.images && data.images.length > 0) {
      await MenuItem.findByIdAndUpdate(req.params.id, { $push: { images: { $each: data.images } } });
      delete data.images; // already handled above
    }

    const item = await MenuItem.findByIdAndUpdate(
      req.params.id, data, { new: true, runValidators: true }
    ).populate('category', 'name');

    if (!item) return res.status(404).json({ success: false, message: 'Menu item not found' });
    res.json({ success: true, data: item });
  } catch (error) {
    if (req.files?.mainImage)    req.files.mainImage.forEach((f) => deleteFile(`/uploads/${f.filename}`));
    if (req.files?.galleryImages) req.files.galleryImages.forEach((f) => deleteFile(`/uploads/${f.filename}`));
    next(error);
  }
};

export const deleteMenuItem = async (req, res, next) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Menu item not found' });
    // Clean up images
    deleteFile(item.image);
    item.images?.forEach(deleteFile);
    res.json({ success: true, message: 'Menu item deleted' });
  } catch (error) { next(error); }
};
