import express from 'express';
import { protect } from '../middleware/authMiddleware.js';
import { createGroup, fetchGroups, fetchGroupMembers, fetchActivities } from '../controllers/groupController.js';
import { addExpense, fetchExpenses } from '../controllers/expenseController.js';
import { calculateBalances } from '../controllers/settlementController.js';
import { generateInsights } from '../controllers/aiController.js';

const router = express.Router();

// Extracted endpoints parsing structured parameters via authentication context safely
router.post('/groups', protect, createGroup);
router.get('/groups', protect, fetchGroups);
router.get('/groups/:id/members', protect, fetchGroupMembers);
router.get('/activities', protect, fetchActivities);

router.post('/expenses', protect, addExpense);
router.get('/expenses', protect, fetchExpenses);

router.get('/settlements/:group_id', protect, calculateBalances);
router.get('/insights/:group_id', protect, generateInsights);

export default router;
