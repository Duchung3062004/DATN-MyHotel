import BookingCharge from '../../../modules/booking-charges/booking-charge.model.js';
import Booking from '../../../modules/bookings/booking.model.js';
import HotelItem from '../../../modules/hotel-items/hotel-item.model.js';
import SupplyItem from '../../../modules/supply-items/supply-item.model.js';
import Room from '../../../modules/rooms/room.model.js';
import Inventory from '../../../modules/inventories/inventory.model.js';
import InventoryTransaction from '../../../modules/inventory-transactions/inventory-transaction.model.js';
import { sequelize } from '../../../config/sequelize.js';
import { recalculateBookingAmount } from '../../../modules/bookings/booking-amount.helper.js';
import { UserUUID } from './02-seed-users.js';

function preferNonProductItems(items) {
  const nonProduct = items.filter(
    (x) => x.supplyItem?.itemType && x.supplyItem.itemType !== 'PRODUCT'
  );
  return nonProduct.length > 0 ? nonProduct : items;
}

export const seedBookingCharges = async () => {
  try {
    console.log('🌱 Starting booking charge seeding...');

    const existingCharges = await BookingCharge.count();
    if (existingCharges > 0) {
      console.log(
        `⚠️  Booking charges table already contains ${existingCharges} records. Skipping booking charge seeding.`
      );
      return;
    }

    const bookings = await Booking.findAll({
      where: { status: 'CONFIRMED' },
      include: [{ model: Room, as: 'room' }],
      limit: 8
    });

    if (bookings.length === 0) {
      console.log('⚠️  No confirmed bookings found. Skipping booking charge seeding.');
      return;
    }

    const hotelItems = await HotelItem.findAll({
      where: { isActive: true },
      include: [{ model: SupplyItem, as: 'supplyItem', required: false }]
    });
    const itemsByHotel = {};
    hotelItems.forEach((item) => {
      if (!itemsByHotel[item.hotelId]) {
        itemsByHotel[item.hotelId] = [];
      }
      itemsByHotel[item.hotelId].push(item);
    });

    const staff = [UserUUID.STAFF1];
    const affectedBookingIds = new Set();
    let createdCount = 0;

    const transaction = await sequelize.transaction();
    try {
      for (let i = 0; i < Math.min(8, bookings.length); i++) {
        const booking = bookings[i];
        const room = booking.room;
        const rawItems = itemsByHotel[room.hotelId] || [];
        if (rawItems.length === 0) continue;

        const pool = preferNonProductItems(rawItems);
        const numCharges = Math.floor(Math.random() * 2) + 1;

        for (let j = 0; j < numCharges && createdCount < 12; j++) {
          const item = pool[Math.floor(Math.random() * pool.length)];
          const itemType = item.supplyItem?.itemType || 'PRODUCT';
          const quantity =
            itemType === 'SERVICE' || itemType === 'FEE'
              ? 1
              : Math.floor(Math.random() * 3) + 1;
          const unitPrice = parseFloat(item.sellPrice);
          const amount = quantity * unitPrice;

          const charge = await BookingCharge.create(
            {
              bookingId: booking.id,
              hotelItemId: item.id,
              staffId: staff[i % staff.length],
              quantity,
              unitPrice,
              amount,
              chargedAt: booking.checkinDate
            },
            { transaction }
          );
          createdCount++;
          affectedBookingIds.add(booking.id);

          const isProduct = itemType === 'PRODUCT' && item.supplyItemId;
          if (isProduct) {
            const qtyInt = Math.ceil(parseFloat(quantity));
            const inv = await Inventory.findOne({
              where: { hotelId: room.hotelId, supplyItemId: item.supplyItemId },
              transaction
            });
            if (inv && inv.quantity >= qtyInt) {
              await inv.decrement('quantity', { by: qtyInt, transaction });
              await InventoryTransaction.create(
                {
                  inventoryId: inv.id,
                  quantity: qtyInt,
                  transaction_type: 'OUT',
                  staffId: staff[i % staff.length],
                  notes: `Booking charge (seed): ${item.supplyItem?.name ?? 'Item'}`,
                  bookingChargeId: charge.id
                },
                { transaction }
              );
            }
          }
        }
      }

      for (const bid of affectedBookingIds) {
        await recalculateBookingAmount(bid, transaction);
      }

      await transaction.commit();
      console.log(`✅ Successfully seeded ${createdCount} booking charges (with inventory link for PRODUCT where stock allows)`);
    } catch (err) {
      await transaction.rollback();
      throw err;
    }
  } catch (error) {
    console.error('❌ Error seeding booking charges:', error);
    throw error;
  }
};
