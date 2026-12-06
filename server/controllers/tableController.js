import Table from '../models/Table.js';

export const getTables = async (req, res, next) => {
  try {
    const filter = req.query.status ? { status: req.query.status } : {};
    if (req.query.active === 'true') filter.isActive = true;
    const tables = await Table.find(filter).sort({ tableNumber: 1 });
    res.json({ success: true, data: tables });
  } catch (error) { next(error); }
};

export const getTable = async (req, res, next) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) return res.status(404).json({ success: false, message: 'Table not found' });
    res.json({ success: true, data: table });
  } catch (error) { next(error); }
};

export const createTable = async (req, res, next) => {
  try {
    const table = await Table.create(req.body);
    res.status(201).json({ success: true, data: table });
  } catch (error) { next(error); }
};

export const updateTable = async (req, res, next) => {
  try {
    const table = await Table.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!table) return res.status(404).json({ success: false, message: 'Table not found' });
    res.json({ success: true, data: table });
  } catch (error) { next(error); }
};

export const deleteTable = async (req, res, next) => {
  try {
    const table = await Table.findByIdAndDelete(req.params.id);
    if (!table) return res.status(404).json({ success: false, message: 'Table not found' });
    res.json({ success: true, message: 'Table deleted' });
  } catch (error) { next(error); }
};

export const updateTableStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const table = await Table.findByIdAndUpdate(req.params.id, { status }, { new: true });
    if (!table) return res.status(404).json({ success: false, message: 'Table not found' });
    req.io?.emit('tableStatusUpdated', table);
    res.json({ success: true, data: table });
  } catch (error) { next(error); }
};
