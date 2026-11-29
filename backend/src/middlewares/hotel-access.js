import HotelStaff from '../modules/hotel-staff/hotel-staff.model.js';

export function accessError(status, code, message) {
  return Object.assign(new Error(message), { status, code });
}

export async function getHotelAccess(user) {
  const role = user.role?.name?.toLowerCase();
  if (role === 'admin') return { role };
  if (role === 'customer') return { role, customerId: user.id };
  if (role === 'staff') {
    const assignments = await HotelStaff.findAll({
      where: { userId: user.id, isActive: true },
      attributes: ['hotelId'],
      raw: true
    });
    return { role, hotelIds: assignments.map(({ hotelId }) => hotelId) };
  }
  throw accessError(403, 'INSUFFICIENT_PERMISSIONS', 'Insufficient permissions');
}
