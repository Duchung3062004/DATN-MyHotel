import express from 'express';
import authRoutes from '../modules/auth/auth.routes.js';
import userRoutes from '../modules/users/user.routes.js';
import roleRoutes from '../modules/roles/role.routes.js';
import hotelRoutes from '../modules/hotels/hotel.routes.js';
import hotelStaffRoutes from '../modules/hotel-staff/hotel-staff.routes.js';
import roomTypeRoutes from '../modules/room-types/room-type.routes.js';
import roomRoutes from '../modules/rooms/room.routes.js';
import bookingRoutes from '../modules/bookings/booking.routes.js';
import reviewRoutes from '../modules/reviews/review.routes.js';
import supplyItemRoutes from '../modules/supply-items/supply-item.routes.js';
import inventoryRoutes from '../modules/inventories/inventory.routes.js';
import inventoryTransactionRoutes from '../modules/inventory-transactions/inventory-transaction.routes.js';
import expenseVoucherRoutes from '../modules/expense-vouchers/expense-voucher.routes.js';
import hotelItemRoutes from '../modules/hotel-items/hotel-item.routes.js';
import bookingChargeRoutes from '../modules/booking-charges/booking-charge.routes.js';
import voucherRoutes from '../modules/vouchers/voucher.routes.js';
import paymentRoutes from '../modules/payments/payment.routes.js';
import vnpayRoutes from '../modules/vnpay/vnpay.routes.js';
import voucherUsageRoutes from '../modules/voucher-usages/voucher-usage.routes.js';
import roomImageRoutes from '../modules/room-images/room-image.routes.js';
import dashboardRoutes from '../modules/dashboard/dashboard.routes.js';
import assistantRoutes from '../modules/assistant/assistant.routes.js';

const router = express.Router();

// Health check endpoint
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Server My hotel is running',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

// API versioning
const api = express.Router();

// Auth routes
api.use('/auth', authRoutes);
api.use('/assistant', assistantRoutes);

// User routes
api.use('/users', userRoutes);

// Role routes
api.use('/roles', roleRoutes);

// Hotel routes
api.use('/hotels', hotelRoutes);

// Hotel staff routes
api.use('/hotel-staff', hotelStaffRoutes);

// Room type routes
api.use('/room-types', roomTypeRoutes);

// Room routes
api.use('/rooms', roomRoutes);

// Booking routes
api.use('/bookings', bookingRoutes);

// Review routes
api.use('/reviews', reviewRoutes);

// Supply item routes
api.use('/supply-items', supplyItemRoutes);

// Inventory routes
api.use('/inventories', inventoryRoutes);

// Inventory transaction routes
api.use('/inventory-transactions', inventoryTransactionRoutes);

// Expense voucher routes
api.use('/expense-vouchers', expenseVoucherRoutes);

// Hotel item routes
api.use('/hotel-items', hotelItemRoutes);

// Booking charge routes
api.use('/booking-charges', bookingChargeRoutes);

// Voucher routes
api.use('/vouchers', voucherRoutes);

// Payment routes
api.use('/payments', paymentRoutes);

api.use('/payment-vnpay', vnpayRoutes);
api.use('/payment', vnpayRoutes);

// Voucher usage routes
api.use('/voucher-usages', voucherUsageRoutes);

// Room image routes
api.use('/room-images', roomImageRoutes);

// Dashboard (admin)
api.use('/dashboard', dashboardRoutes);

// Mount API 
router.use('/api', api);

// 404 handler for API routes
router.use('/api', (req, res) => {
  res.status(404).json({
    success: false,
    message: 'API endpoint not found',
    code: 'ENDPOINT_NOT_FOUND'
  });
});

// Global error handler
router.use((error, req, res, next) => {
  const status = error.statusCode || error.status || 500;
  if (status >= 500) console.error('Global error handler:', error);

  res.status(status).json({
    success: false,
    message: error.message || 'Internal server error',
    code: error.code || 'INTERNAL_ERROR',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack })
  });
});

export default router;
