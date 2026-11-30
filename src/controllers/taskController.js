const Task = require('../models/Task');
const Project = require('../models/Project');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const pick = require('../utils/pick');

const UPDATABLE_FIELDS = ['title', 'description', 'status', 'priority', 'dueDate'];

// POST /api/tasks   body: { title, project, description?, status?, priority?, dueDate? }
exports.createTask = asyncHandler(async (req, res) => {
  const data = pick(req.body, [...UPDATABLE_FIELDS, 'project']);

  if (!data.project) throw new ApiError(400, 'Project is required');

  // The project must exist AND belong to the logged-in user
  const project = await Project.findOne({ _id: data.project, owner: req.user._id });
  if (!project) throw new ApiError(404, 'Project not found');

  const task = await Task.create({ ...data, owner: req.user._id });
  res.status(201).json({ success: true, data: task });
});

// GET /api/tasks?project=&status=&priority=&page=1&limit=10
exports.getTasks = asyncHandler(async (req, res) => {
  const filter = { owner: req.user._id };

  // Only accept plain string filters (ignores things like ?status[$ne]=done)
  ['project', 'status', 'priority'].forEach((key) => {
    if (typeof req.query[key] === 'string') filter[key] = req.query[key];
  });

  const page = Math.max(parseInt(req.query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(req.query.limit, 10) || 10, 1), 100);

  const [tasks, total] = await Promise.all([
    Task.find(filter)
      .sort('-createdAt')
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('project', 'name'), // replace project id with { _id, name }
    Task.countDocuments(filter),
  ]);

  res.json({
    success: true,
    count: tasks.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: tasks,
  });
});

// GET /api/tasks/:id
exports.getTask = asyncHandler(async (req, res) => {
  const task = await Task.findOne({ _id: req.params.id, owner: req.user._id }).populate('project', 'name');
  if (!task) throw new ApiError(404, 'Task not found');
  res.json({ success: true, data: task });
});

// PATCH /api/tasks/:id
exports.updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    pick(req.body, UPDATABLE_FIELDS),
    { new: true, runValidators: true }
  );
  if (!task) throw new ApiError(404, 'Task not found');
  res.json({ success: true, data: task });
});

// DELETE /api/tasks/:id
exports.deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!task) throw new ApiError(404, 'Task not found');
  res.status(204).send();
});
