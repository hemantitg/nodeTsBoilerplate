import { OrderRepository } from '../repositories/orderRepository';
import { IOrder } from '../models/Order';

export class OrderService {
  private orderRepository = new OrderRepository();

  /**
   * Business logic for creating a new order.
   * Performs any business rules validation and forwards payload to repository.
   * @param orderData Partial order object containing the customer inputs.
   */
  async createOrder(orderData: Partial<IOrder>): Promise<IOrder> {
    // Note: Any custom business logic (e.g. check stock, check credit limits,
    // sending notification emails, integrating with payment gateways) goes here.
    return await this.orderRepository.create(orderData);
  }

  /**
   * Business logic for retrieving paginated lists of orders.
   * Calculates pagination limits and retrieves results.
   * @param page Current requested page number.
   * @param limit Maximum number of records per page.
   */
  async getOrders(page: number, limit: number) {
    const skip = (page - 1) * limit;

    // Fetch records and count totals concurrently via the Repository layer
    const [orders, total] = await Promise.all([
      this.orderRepository.findPaginated(skip, limit),
      this.orderRepository.count()
    ]);

    return {
      orders,
      total,
      totalPages: Math.ceil(total / limit)
    };
  }
}
