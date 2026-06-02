import { Router } from 'express';
import * as postController from '../controllers/postController';
import { requireAuth, optionalAuth } from '../middleware/auth';

const router = Router();

router.get('/', optionalAuth, postController.list);
router.get('/create', requireAuth, postController.createForm);
router.post('/create', requireAuth, postController.create);
router.get('/:id', optionalAuth, postController.detail);
router.get('/:id/edit', requireAuth, postController.editForm);
router.post('/:id/edit', requireAuth, postController.update);
router.post('/:id/delete', requireAuth, postController.remove);

export default router;
