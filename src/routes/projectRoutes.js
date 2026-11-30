const router = require('express').Router();
const {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
} = require('../controllers/projectController');
const { protect } = require('../middleware/auth');

router.use(protect); // every project route requires a valid JWT

router.route('/').get(getProjects).post(createProject);
router.route('/:id').get(getProject).patch(updateProject).delete(deleteProject);

module.exports = router;
