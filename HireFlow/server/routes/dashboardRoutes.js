const express = require('express');
const { getDashboardStats, getAnalytics, exportApplicationsCSV } = require('../controllers/dashboardController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect, authorize('admin', 'recruiter'));

router.get('/stats', getDashboardStats);
router.get('/analytics', getAnalytics);
router.get('/export-csv', exportApplicationsCSV);

module.exports = router;
