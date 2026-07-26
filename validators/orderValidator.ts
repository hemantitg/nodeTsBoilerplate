import { body, ValidationChain } from 'express-validator';
import { validateRequest } from '../middleware/validationMiddleware';

const orderValidationRules: ValidationChain[] = [
  body('customerName')
    .trim()
    .notEmpty()
    .withMessage('Customer name is required')
    .isLength({ min: 2 })
    .withMessage('Customer name must be at least 2 characters long'),
  body('items')
    .isArray({ min: 1 })
    .withMessage('Order must contain at least one item'),
  body('items.*.name')
    .trim()
    .notEmpty()
    .withMessage('Item name is required'),
  body('items.*.quantity')
    .exists()
    .withMessage('Quantity is required')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1'),
  body('items.*.price')
    .exists()
    .withMessage('Price is required')
    .isFloat({ min: 0 })
    .withMessage('Price must be a non-negative number'),
  body('status')
    .optional()
    .isIn(['Pending', 'Completed', 'Cancelled'])
    .withMessage((value: string) => `${value} is not a valid status`),
  body('totalAmount')
    .custom((value: any, { req }: any) => {
      if (value === undefined || value === null) {
        if (!req.body.items || !Array.isArray(req.body.items) || req.body.items.length === 0) {
          throw new Error('Total amount is required');
        }
        return true;
      }
      if (typeof value !== 'number' || value < 0) {
        throw new Error('Total amount must be a non-negative number');
      }
      return true;
    })
];

export const validateCreateOrder = [
  ...orderValidationRules,
  validateRequest
];

