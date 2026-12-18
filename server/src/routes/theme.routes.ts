import { Router } from 'express';
import { protect } from '../middleware/auth';
import { getTheme, updateTheme } from '../controllers/theme.controller';

const router = Router();

router.get('/', getTheme);
router.put('/', protect, updateTheme);

export default router;
