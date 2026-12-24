import express from 'express';
import roleController from './role.controller.js';
import roleValidation from './role.validation.js';
import { authenticate, adminOnly } from '../../middlewares/auth.middleware.js';

const router = express.Router();

router.use(authenticate, adminOnly);

router.post('/', roleValidation.createRole, roleController.createRole);
router.get('/', roleValidation.getAllRoles, roleController.getAllRoles);
router.get('/statistic', roleController.getStatistics);
router.get('/:id', roleValidation.getRoleById, roleController.getRoleById);
router.put('/:id', roleValidation.updateRole, roleController.updateRole);
router.delete('/:id', roleValidation.deleteRole, roleController.deleteRole);
router.post('/:id/restore', roleValidation.restoreRole, roleController.restoreRole);

export default router;

