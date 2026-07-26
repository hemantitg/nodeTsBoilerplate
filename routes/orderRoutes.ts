import express, { Router } from 'express';
import { OrderController } from '../controllers/orderController';
import { validateCreateOrder } from '../validators/orderValidator';

const router: Router = express.Router();
const orderController = new OrderController();

router.post('/', validateCreateOrder, orderController.createOrder);

router.get('/', orderController.getOrders);

export default router;
