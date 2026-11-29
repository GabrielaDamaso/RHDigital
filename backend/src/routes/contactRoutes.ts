import { Router } from 'express';
import {
  createContactController,
  deleteContactController,
  getContactController,
  listContactsController,
  updateContactController,
} from '../controllers/contactController.js';
import { authMiddleware } from '../middleware/auth.js';

export const contactRoutes = Router();
// Envio é público (landing page); consulta e gestão só para a equipe autenticada.
contactRoutes.post('/', createContactController);
contactRoutes.get('/', authMiddleware, listContactsController);
contactRoutes.get('/:id', authMiddleware, getContactController);
contactRoutes.patch('/:id', authMiddleware, updateContactController);
contactRoutes.delete('/:id', authMiddleware, deleteContactController);
