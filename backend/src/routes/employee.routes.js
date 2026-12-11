import { Router } from 'express';
import {
  businessCard,
  create,
  detail,
  list,
  qrDownload,
  qrPreview,
  remove,
  summary,
  update,
  updateStatus,
  vcard,
} from '../controllers/employee.controller.js';
import { requireAdmin } from '../middleware/auth.js';
import { upload } from '../middleware/upload.js';

export const employeeRouter = Router();

employeeRouter.use(requireAdmin);
employeeRouter.get('/summary', summary);
employeeRouter.get('/', list);
employeeRouter.post('/', upload.single('photo'), create);
employeeRouter.get('/:id/qr/download', qrDownload);
employeeRouter.get('/:id/qr', qrPreview);
employeeRouter.get('/:id/vcard', vcard);
employeeRouter.get('/:id/business-card', businessCard);
employeeRouter.get('/:id', detail);
employeeRouter.put('/:id', upload.single('photo'), update);
employeeRouter.patch('/:id/status', updateStatus);
employeeRouter.delete('/:id', remove);
