const Project = require('../models/Project');
const Task = require('../models/Task');
const ApiError = require('../utils/ApiError');
const asyncHandler = require('../utils/asyncHandler');
const pick = require('../utils/pick');

const ALLOWED_FIELDS = ['name', 'description'];

// POST /api/projects
exports.createProject = asyncHandler(async (req, res) => {
  const project = await Project.create({
    ...pick(req.body, ALLOWED_FIELDS),
    owner: req.user._id, // always the logged-in user, never from the body
  });
  res.status(201).json({ success: true, data: project });
});

// GET /api/projects
exports.getProjects = asyncHandler(async (req, res) => {
  const projects = await Project.find({ owner: req.user._id }).sort('-createdAt');
  res.json({ success: true, count: projects.length, data: projects });
});

// GET /api/projects/:id
exports.getProject = asyncHandler(async (req, res) => {
  // Filtering by owner too means users can only ever see their own projects
  const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
  if (!project) throw new ApiError(404, 'Project not found');
  res.json({ success: true, data: project });
});

// PATCH /api/projects/:id
exports.updateProject = asyncHandler(async (req, res) => {
  const project = await Project.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    pick(req.body, ALLOWED_FIELDS),
    { new: true, runValidators: true } // return updated doc + run schema validators
  );
  if (!project) throw new ApiError(404, 'Project not found');
  res.json({ success: true, data: project });
});

// DELETE /api/projects/:id  (also deletes the project's tasks)
exports.deleteProject = asyncHandler(async (req, res) => {
  const project = await Project.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!project) throw new ApiError(404, 'Project not found');
  await Task.deleteMany({ project: project._id });
  res.status(204).send();
});
