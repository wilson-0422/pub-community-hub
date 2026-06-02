import { Router } from 'express';
import * as userController from '../controllers/userController';
import { optionalAuth } from '../middleware/auth';

const router = Router();

router.get('/login', userController.loginForm);
router.post('/login', userController.login);
router.get('/register', userController.registerForm);
router.post('/register', userController.register);
router.get('/logout', userController.logout);
router.get('/:id', optionalAuth, userController.profile);
router.post('/profile', userController.updateProfile);

export default router;
