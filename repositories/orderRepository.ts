import Order, { IOrder } from '../models/Order';

export class OrderRepository {
  /**
   * Save a new order document to the database.
   * @param orderData Partial order structure containing order attributes.
   */
  async create(orderData: Partial<IOrder>): Promise<IOrder> {
    const order = new Order(orderData);
    return await order.save();
  }

  /**
   * Retrieve a list of sorted, paginated order documents.
   * @param skip Number of documents to skip.
   * @param limit Maximum number of documents to retrieve.
   */
  async findPaginated(skip: number, limit: number): Promise<IOrder[]> {
    return await Order.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);
  }

  /**
   * Get the total count of order documents in the database.
   */
  async count(): Promise<number> {
    return await Order.countDocuments();
  }
}
