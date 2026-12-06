import Ingredient from '../models/Ingredient.js';
import InventoryTransaction from '../models/InventoryTransaction.js';

export const getIngredients = async (req, res, next) => {
  try {
    const { lowStock } = req.query;
    let ingredients = await Ingredient.find({ isActive: true }).sort({ name: 1 });
    if (lowStock === 'true') {
      ingredients = ingredients.filter((i) => i.currentQuantity <= i.minimumLevel);
    }
    res.json({ success: true, data: ingredients });
  } catch (error) { next(error); }
};

export const createIngredient = async (req, res, next) => {
  try {
    const ingredient = await Ingredient.create(req.body);
    res.status(201).json({ success: true, data: ingredient });
  } catch (error) { next(error); }
};

export const updateIngredient = async (req, res, next) => {
  try {
    const ingredient = await Ingredient.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!ingredient) return res.status(404).json({ success: false, message: 'Ingredient not found' });
    res.json({ success: true, data: ingredient });
  } catch (error) { next(error); }
};

export const deleteIngredient = async (req, res, next) => {
  try {
    const ingredient = await Ingredient.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!ingredient) return res.status(404).json({ success: false, message: 'Ingredient not found' });
    res.json({ success: true, message: 'Ingredient deactivated' });
  } catch (error) { next(error); }
};

export const recordTransaction = async (req, res, next) => {
  try {
    const { ingredientId, type, quantity, unitCost, reference, notes } = req.body;

    const ingredient = await Ingredient.findById(ingredientId);
    if (!ingredient) return res.status(404).json({ success: false, message: 'Ingredient not found' });

    const quantityBefore = ingredient.currentQuantity;
    const change = type === 'purchase' || type === 'adjustment' ? Math.abs(quantity) : -Math.abs(quantity);
    const quantityAfter = quantityBefore + change;

    if (quantityAfter < 0) {
      return res.status(400).json({ success: false, message: 'Insufficient stock' });
    }

    ingredient.currentQuantity = quantityAfter;
    await ingredient.save();

    const transaction = await InventoryTransaction.create({
      ingredient: ingredientId,
      type,
      quantity: change,
      quantityBefore,
      quantityAfter,
      unitCost: unitCost || ingredient.purchasePrice,
      totalCost: (unitCost || ingredient.purchasePrice) * Math.abs(quantity),
      reference,
      notes,
      recordedBy: req.user._id,
    });

    // Check low stock
    if (ingredient.currentQuantity <= ingredient.minimumLevel) {
      req.io?.emit('lowStockAlert', {
        ingredientId: ingredient._id,
        name: ingredient.name,
        currentQuantity: ingredient.currentQuantity,
        minimumLevel: ingredient.minimumLevel,
        unit: ingredient.unit,
      });
    }

    res.status(201).json({ success: true, data: transaction });
  } catch (error) { next(error); }
};

export const getTransactions = async (req, res, next) => {
  try {
    const { ingredientId, type, page = 1, limit = 30 } = req.query;
    const filter = {};
    if (ingredientId) filter.ingredient = ingredientId;
    if (type) filter.type = type;

    const skip = (Number(page) - 1) * Number(limit);
    const [transactions, total] = await Promise.all([
      InventoryTransaction.find(filter)
        .populate('ingredient', 'name unit')
        .populate('recordedBy', 'name')
        .sort({ createdAt: -1 })
        .skip(skip).limit(Number(limit)),
      InventoryTransaction.countDocuments(filter),
    ]);

    res.json({ success: true, data: transactions, total });
  } catch (error) { next(error); }
};
