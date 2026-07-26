import { Request, Response } from 'express';
import { OrderService } from '../services/orderService';
import { asyncHandler } from '../middleware/asyncHandler';

export class OrderController {
  // Instantiate the service layer as a private class property
  private orderService = new OrderService();

  // @desc    Create new order
  // @route   POST /api/orders
  // @access  Public
  // Arrow functions are used to automatically bind 'this' to the OrderController instance,
  // preventing Express routing from throwing a context binding error at runtime.
  createOrder = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    // Pass the request body to the service layer
    const savedOrder = await this.orderService.createOrder(req.body);

    // Return the newly created order document
    res.status(201).json({
      success: true,
      message: 'Order created successfully',
      data: savedOrder
    });
  });

  // @desc    Get all orders (with pagination)
  // @route   GET /api/orders
  // @access  Public
  getOrders = asyncHandler(async (req: Request, res: Response): Promise<void> => {
    // Parse pagination parameters from query string with fallback values
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 10;

    // Delegate the logic to the service layer
    const result = await this.orderService.getOrders(page, limit);

    // Respond with the paginated orders list and page statistics metadata
    res.status(200).json({
      success: true,
      count: result.orders.length,
      pagination: {
        currentPage: page,
        totalPages: result.totalPages,
        totalRecords: result.total
      },
      data: result.orders
    });
  });

}
