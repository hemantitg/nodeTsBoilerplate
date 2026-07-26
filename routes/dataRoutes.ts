import express, { Router } from 'express';
import { DataController } from '../controllers/dataController';

const router: Router = express.Router();
const dataController = new DataController();

router.post('/', dataController.addData);
router.get('/', dataController.getData);

export default router;
