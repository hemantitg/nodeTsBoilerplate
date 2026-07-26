import mongoose, { Schema } from 'mongoose';

export interface IOrderItem {
  name: string;
  quantity: number;
  price: number;
}

export interface IOrder {
  customerName: string;
  items: IOrderItem[];
  totalAmount: number;
  status: 'Pending' | 'Completed' | 'Cancelled';
  createdAt: Date;
}

const OrderItemSchema = new Schema<IOrderItem>({
  name: {
    type: String,
    required: [true, 'Item name is required'],
    trim: true
  },
  quantity: {
    type: Number,
    required: [true, 'Quantity is required'],
    min: [1, 'Quantity must be at least 1']
  },
  price: {
    type: Number,
    required: [true, 'Price is required'],
    min: [0, 'Price must be a non-negative number']
  }
}, { _id: false });

const OrderSchema = new Schema<IOrder>({
  customerName: {
    type: String,
    required: [true, 'Customer name is required'],
    trim: true,
    minlength: [2, 'Customer name must be at least 2 characters long']
  },
  items: {
    type: [OrderItemSchema],
    validate: {
      validator: function (v: IOrderItem[]) {
        return Array.isArray(v) && v.length > 0;
      },
      message: 'Order must contain at least one item'
    }
  },
  totalAmount: {
    type: Number,
    required: [true, 'Total amount is required'],
    min: [0, 'Total amount must be a non-negative number']
  },
  status: {
    type: String,
    enum: {
      values: ['Pending', 'Completed', 'Cancelled'],
      message: '{VALUE} is not a valid status'
    },
    default: 'Pending'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

OrderSchema.pre('validate', function (this: IOrder) {
  if (this.items && this.items.length > 0) {
    const calculatedTotal = this.items.reduce((sum, item) => sum + (item.quantity * item.price), 0);
    if (this.totalAmount === undefined || this.totalAmount === null) {
      this.totalAmount = calculatedTotal;
    }
  }
});

const Order = mongoose.model<IOrder>('Order', OrderSchema);
export default Order;
