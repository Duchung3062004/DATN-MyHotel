import { sequelize } from '../../config/sequelize.js';

const toNum = (v) => {
  if (v == null || v === '') return 0;
  const x = typeof v === 'number' ? v : parseFloat(v);
  return Number.isFinite(x) ? x : 0;
};

const toInt = (v) => {
  if (v == null || v === '') return 0;
  const x = parseInt(v, 10);
  return Number.isFinite(x) ? x : 0;
};

const scopedDashboard = `
  WITH dashboard_rooms AS (
    SELECT * FROM rooms WHERE hotelId IN (:dashboardHotelIds)
  ), dashboard_bookings AS (
    SELECT b.* FROM bookings b INNER JOIN dashboard_rooms r ON r.id = b.roomId
  ), dashboard_payments AS (
    SELECT p.* FROM payments p INNER JOIN dashboard_bookings b ON b.id = p.bookingId
  ), dashboard_users AS (
    SELECT u.* FROM users u WHERE EXISTS (
      SELECT 1 FROM dashboard_bookings b WHERE b.customerId = u.id AND b.deletedAt IS NULL
    )
  ), dashboard_hotel_staffs AS (
    SELECT * FROM hotel_staffs WHERE hotelId IN (:dashboardHotelIds)
  ), dashboard_reviews AS (
    SELECT rv.* FROM reviews rv INNER JOIN dashboard_bookings b ON b.id = rv.bookingId
  ), dashboard_expense_vouchers AS (
    SELECT * FROM expense_vouchers WHERE hotelId IN (:dashboardHotelIds)
  ), dashboard_booking_charges AS (
    SELECT bc.* FROM booking_charges bc INNER JOIN dashboard_bookings b ON b.id = bc.bookingId
  ), dashboard_inventories AS (
    SELECT * FROM inventories WHERE hotelId IN (:dashboardHotelIds)
  )
`;

class DashboardService {
  constructor(hotelIds = null) {
    this.hotelIds = hotelIds;
  }

  forHotels(hotelIds) {
    return new DashboardService(hotelIds);
  }

  _table(name) {
    return this.hotelIds ? 'dashboard_' + name : name;
  }

  _query(sql, replacements) {
    if (!this.hotelIds) return sequelize.query(sql, { replacements });
    return sequelize.query(scopedDashboard + sql, {
      replacements: { ...replacements, dashboardHotelIds: this.hotelIds }
    });
  }

  async _qOne(sql, replacements = {}) {
    const [rows] = await this._query(sql, replacements);
    return rows?.[0] ?? null;
  }

  async _qAll(sql, replacements = {}) {
    const [rows] = await this._query(sql, replacements);
    return rows ?? [];
  }

  async getOverview() {
    const revenueTodayRow = await this._qOne(`
      SELECT COALESCE(SUM(amount), 0) AS v
      FROM ${this._table('payments')}
      WHERE deletedAt IS NULL AND DATE(createdAt) = CURDATE()
    `);
    const revenueMonthRow = await this._qOne(`
      SELECT COALESCE(SUM(amount), 0) AS v
      FROM ${this._table('payments')}
      WHERE deletedAt IS NULL
        AND YEAR(createdAt) = YEAR(CURDATE()) AND MONTH(createdAt) = MONTH(CURDATE())
    `);
    const revenueYearRow = await this._qOne(`
      SELECT COALESCE(SUM(amount), 0) AS v
      FROM ${this._table('payments')}
      WHERE deletedAt IS NULL AND YEAR(createdAt) = YEAR(CURDATE())
    `);
    const revenueLastMonthRow = await this._qOne(`
      SELECT COALESCE(SUM(amount), 0) AS v
      FROM ${this._table('payments')}
      WHERE deletedAt IS NULL
        AND createdAt >= DATE_SUB(DATE_FORMAT(CURDATE(), '%Y-%m-01'), INTERVAL 1 MONTH)
        AND createdAt < DATE_FORMAT(CURDATE(), '%Y-%m-01')
    `);

    const thisMonthRev = toNum(revenueMonthRow?.v);
    const lastMonthRev = toNum(revenueLastMonthRow?.v);
    let growthPercent = 0;
    if (lastMonthRev > 0) {
      growthPercent = ((thisMonthRev - lastMonthRev) / lastMonthRev) * 100;
    } else if (thisMonthRev > 0) {
      growthPercent = 100;
    }

    const bookingStatusRows = await this._qAll(`
      SELECT status, COUNT(*) AS cnt
      FROM ${this._table('bookings')}
      WHERE deletedAt IS NULL
      GROUP BY status
    `);
    const statusMap = Object.fromEntries(
      bookingStatusRows.map((r) => [r.status, toInt(r.cnt)])
    );

    const bookingsTotalRow = await this._qOne(`
      SELECT COUNT(*) AS cnt FROM ${this._table('bookings')} WHERE deletedAt IS NULL
    `);
    const bookingsTodayRow = await this._qOne(`
      SELECT COUNT(*) AS cnt FROM ${this._table('bookings')} WHERE deletedAt IS NULL AND DATE(createdAt) = CURDATE()
    `);

    const roomsTotalRow = await this._qOne(`
      SELECT COUNT(*) AS cnt FROM ${this._table('rooms')} WHERE deletedAt IS NULL
    `);
    const maintenanceRow = await this._qOne(`
      SELECT COUNT(*) AS cnt FROM ${this._table('rooms')} WHERE deletedAt IS NULL AND status = 'LOCK'
    `);
    const occupiedRow = await this._qOne(`
      SELECT COUNT(DISTINCT roomId) AS cnt
      FROM ${this._table('bookings')}
      WHERE deletedAt IS NULL AND status = 'CHECKED_IN'
    `);
    const availableRow = await this._qOne(`
      SELECT COUNT(*) AS cnt
      FROM ${this._table('rooms')} r
      WHERE r.deletedAt IS NULL
        AND r.status = 'AVAILABLE'
        AND r.id NOT IN (
          SELECT DISTINCT b.roomId FROM ${this._table('bookings')} b
          WHERE b.deletedAt IS NULL AND b.status = 'CHECKED_IN'
        )
    `);

    const totalRooms = toInt(roomsTotalRow?.cnt);
    const occupied = toInt(occupiedRow?.cnt);
    const maintenance = toInt(maintenanceRow?.cnt);
    const available = toInt(availableRow?.cnt);
    const occupancyRate = totalRooms > 0 ? (occupied / totalRooms) * 100 : 0;

    const customersRow = await this._qOne(`
      SELECT COUNT(*) AS cnt
      FROM ${this._table('users')} u
      INNER JOIN roles r ON r.id = u.role_id AND r.deletedAt IS NULL
      WHERE u.deletedAt IS NULL AND r.name = 'Customer'
    `);
    const newCustomersRow = await this._qOne(`
      SELECT COUNT(*) AS cnt
      FROM ${this._table('users')} u
      INNER JOIN roles r ON r.id = u.role_id AND r.deletedAt IS NULL
      WHERE u.deletedAt IS NULL AND r.name = 'Customer'
        AND YEAR(u.createdAt) = YEAR(CURDATE()) AND MONTH(u.createdAt) = MONTH(CURDATE())
    `);

    const staffTotalRow = await this._qOne(`
      SELECT COUNT(*) AS cnt FROM ${this._table('hotel_staffs')} WHERE deletedAt IS NULL
    `);
    const staffActiveRow = await this._qOne(`
      SELECT COUNT(*) AS cnt FROM ${this._table('hotel_staffs')} WHERE deletedAt IS NULL AND isActive = 1
    `);

    return {
      revenue: {
        today: toNum(revenueTodayRow?.v),
        thisMonth: thisMonthRev,
        thisYear: toNum(revenueYearRow?.v),
        growthPercent: Math.round(growthPercent * 100) / 100
      },
      bookings: {
        total: toInt(bookingsTotalRow?.cnt),
        today: toInt(bookingsTodayRow?.cnt),
        pending: statusMap.PENDING ?? 0,
        confirmed: statusMap.CONFIRMED ?? 0,
        checkedIn: statusMap.CHECKED_IN ?? 0,
        checkedOut: statusMap.CHECKED_OUT ?? 0,
        cancelled: statusMap.CANCELLED ?? 0
      },
      rooms: {
        total: totalRooms,
        available,
        occupied,
        maintenance,
        occupancyRate: Math.round(occupancyRate * 100) / 100
      },
      customers: {
        total: toInt(customersRow?.cnt),
        newThisMonth: toInt(newCustomersRow?.cnt)
      },
      staff: {
        total: toInt(staffTotalRow?.cnt),
        active: toInt(staffActiveRow?.cnt)
      }
    };
  }

  _periodBounds(period) {
    const p = period === 'year' ? 'year' : period === 'week' ? 'week' : 'month';
    if (p === 'week') {
      return {
        startSql: 'DATE_SUB(CURDATE(), INTERVAL 6 DAY)',
        groupExpr: 'DATE(i.createdAt)',
        labelFormat: 'day',
        period: 'week'
      };
    }
    if (p === 'year') {
      return {
        startSql: "DATE_FORMAT(CURDATE(), '%Y-01-01')",
        groupExpr: "DATE_FORMAT(i.createdAt, '%Y-%m')",
        labelFormat: 'yearMonths',
        period: 'year'
      };
    }
    return {
      startSql: "DATE_FORMAT(CURDATE(), '%Y-%m-01')",
      groupExpr: 'DATE(i.createdAt)',
      labelFormat: 'month',
      period: 'month'
    };
  }

  async getRevenueChart(period) {
    const { startSql, groupExpr, labelFormat, period: p } = this._periodBounds(period);

    const rows = await this._qAll(`
      SELECT
        ${groupExpr} AS bucket,
        COALESCE(SUM(i.amount), 0) AS revenue,
        COUNT(DISTINCT i.bookingId) AS bookingCount
      FROM ${this._table('payments')} i
      WHERE i.deletedAt IS NULL AND i.createdAt >= ${startSql}
      GROUP BY ${groupExpr}
      ORDER BY bucket ASC
    `);

    const bucketKey = (b) => {
      if (b == null) return '';
      if (b instanceof Date) return b.toISOString().slice(0, 10);
      const s = String(b);
      if (labelFormat === 'yearMonths') return s.length >= 7 ? s.slice(0, 7) : s;
      return s.slice(0, 10);
    };

    const dataByBucket = new Map();
    for (const row of rows) {
      dataByBucket.set(bucketKey(row.bucket), {
        revenue: toNum(row.revenue),
        bookingCount: toInt(row.bookingCount)
      });
    }

    const labels = [];
    const revenue = [];
    const bookingCount = [];

    const pad = (n) => String(n).padStart(2, '0');
    const now = new Date();

    if (labelFormat === 'month') {
      const y = now.getFullYear();
      const m = now.getMonth();
      const lastDay = new Date(y, m + 1, 0).getDate();
      for (let d = 1; d <= lastDay; d += 1) {
        const key = `${y}-${pad(m + 1)}-${pad(d)}`;
        labels.push(`${pad(d)}/${pad(m + 1)}`);
        const pt = dataByBucket.get(key) || { revenue: 0, bookingCount: 0 };
        revenue.push(pt.revenue);
        bookingCount.push(pt.bookingCount);
      }
    } else if (labelFormat === 'day' && p === 'week') {
      for (let i = 6; i >= 0; i -= 1) {
        const dt = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
        const key = `${dt.getFullYear()}-${pad(dt.getMonth() + 1)}-${pad(dt.getDate())}`;
        labels.push(`${pad(dt.getDate())}/${pad(dt.getMonth() + 1)}`);
        const pt = dataByBucket.get(key) || { revenue: 0, bookingCount: 0 };
        revenue.push(pt.revenue);
        bookingCount.push(pt.bookingCount);
      }
    } else {
      const y = now.getFullYear();
      for (let mo = 1; mo <= 12; mo += 1) {
        const key = `${y}-${pad(mo)}`;
        labels.push(`T${mo}`);
        const pt = dataByBucket.get(key) || { revenue: 0, bookingCount: 0 };
        revenue.push(pt.revenue);
        bookingCount.push(pt.bookingCount);
      }
    }

    return { labels, revenue, bookingCount };
  }

  async getBookingStatusChart() {
    const rows = await this._qAll(`
      SELECT status, COUNT(*) AS cnt
      FROM ${this._table('bookings')}
      WHERE deletedAt IS NULL
      GROUP BY status
      ORDER BY status ASC
    `);
    return {
      labels: rows.map((r) => r.status),
      data: rows.map((r) => toInt(r.cnt))
    };
  }

  _topRoomsPeriodStart(period) {
    if (period === 'year') {
      return "DATE_FORMAT(CURDATE(), '%Y-01-01')";
    }
    return "DATE_FORMAT(CURDATE(), '%Y-%m-01')";
  }

  async getTopRooms(limit, period) {
    const startSql = this._topRoomsPeriodStart(period);
    const rows = await this._qAll(
      `
      SELECT
        rt.id AS roomTypeId,
        rt.name AS roomTypeName,
        COUNT(b.id) AS bookingCount,
        COALESCE(SUM(i.amount), 0) AS revenue
      FROM ${this._table('bookings')} b
      INNER JOIN ${this._table('rooms')} r ON r.id = b.roomId AND r.deletedAt IS NULL
      INNER JOIN room_types rt ON rt.id = r.typeId AND rt.deletedAt IS NULL
      LEFT JOIN ${this._table('payments')} i ON i.bookingId = b.id AND i.deletedAt IS NULL
      WHERE b.deletedAt IS NULL AND b.createdAt >= ${startSql}
      GROUP BY rt.id, rt.name
      ORDER BY bookingCount DESC
      LIMIT :limit
    `,
      { limit: Math.min(Math.max(toInt(limit) || 5, 1), 100) }
    );

    return {
      items: rows.map((row) => ({
        roomTypeId: row.roomTypeId,
        roomTypeName: row.roomTypeName,
        bookingCount: toInt(row.bookingCount),
        revenue: toNum(row.revenue)
      }))
    };
  }

  async getRecentBookings(limit) {
    const lim = Math.min(Math.max(toInt(limit) || 10, 1), 100);
    const rows = await this._qAll(
      `
      SELECT
        b.id AS bookingId,
        u.fullName AS customerName,
        rt.name AS roomTypeName,
        b.checkinDate AS checkIn,
        b.checkoutDate AS checkOut,
        b.totalPrice AS totalAmount,
        b.status AS status,
        b.createdAt AS createdAt
      FROM ${this._table('bookings')} b
      INNER JOIN ${this._table('users')} u ON u.id = b.customerId AND u.deletedAt IS NULL
      INNER JOIN ${this._table('rooms')} r ON r.id = b.roomId AND r.deletedAt IS NULL
      INNER JOIN room_types rt ON rt.id = r.typeId AND rt.deletedAt IS NULL
      WHERE b.deletedAt IS NULL
      ORDER BY b.createdAt DESC
      LIMIT :limit
    `,
      { limit: lim }
    );

    return {
      items: rows.map((row) => ({
        bookingId: row.bookingId,
        customerName: row.customerName,
        roomTypeName: row.roomTypeName,
        checkIn: row.checkIn ? new Date(row.checkIn).toISOString() : null,
        checkOut: row.checkOut ? new Date(row.checkOut).toISOString() : null,
        totalAmount: toNum(row.totalAmount),
        status: row.status,
        createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null
      }))
    };
  }

  async getRecentReviews(limit) {
    const lim = Math.min(Math.max(toInt(limit) || 5, 1), 100);
    const rows = await this._qAll(
      `
      SELECT
        rv.id AS reviewId,
        u.fullName AS customerName,
        rv.rating AS rating,
        rv.comment AS comment,
        rv.createdAt AS createdAt
      FROM ${this._table('reviews')} rv
      INNER JOIN ${this._table('users')} u ON u.id = rv.userId AND u.deletedAt IS NULL
      WHERE rv.deletedAt IS NULL
      ORDER BY rv.createdAt DESC
      LIMIT :limit
    `,
      { limit: lim }
    );

    const avgRow = await this._qOne(`
      SELECT COALESCE(AVG(rating), 0) AS avgRating
      FROM ${this._table('reviews')}
      WHERE deletedAt IS NULL
    `);

    return {
      items: rows.map((row) => ({
        reviewId: row.reviewId,
        customerName: row.customerName,
        rating: toInt(row.rating),
        comment: row.comment ?? '',
        createdAt: row.createdAt ? new Date(row.createdAt).toISOString() : null
      })),
      averageRating: Math.round(toNum(avgRow?.avgRating) * 100) / 100
    };
  }

  async getExpenseSummary(period) {
    const startSql =
      period === 'year' ? "DATE_FORMAT(CURDATE(), '%Y-01-01')" : "DATE_FORMAT(CURDATE(), '%Y-%m-01')";

    const revenueRow = await this._qOne(
      `
      SELECT COALESCE(SUM(amount), 0) AS v
      FROM ${this._table('payments')}
      WHERE deletedAt IS NULL AND createdAt >= ${startSql}
    `
    );
    const expenseRow = await this._qOne(
      `
      SELECT COALESCE(SUM(amount), 0) AS v
      FROM ${this._table('expense_vouchers')}
      WHERE deletedAt IS NULL AND createdAt >= ${startSql}
    `
    );
    const supplyRow = await this._qOne(
      `
      SELECT COALESCE(SUM(bc.quantity * COALESCE(hi.costPrice, 0)), 0) AS v
      FROM ${this._table('booking_charges')} bc
      INNER JOIN hotel_items hi ON hi.id = bc.hotelItemId AND hi.deletedAt IS NULL
      INNER JOIN supply_items si ON si.id = hi.supplyItemId AND si.deletedAt IS NULL AND si.itemType = 'PRODUCT'
      WHERE bc.deletedAt IS NULL AND bc.chargedAt >= ${startSql}
    `
    );

    const totalRevenue = toNum(revenueRow?.v);
    const totalExpense = toNum(expenseRow?.v);
    const totalSupplyCost = toNum(supplyRow?.v);
    const netProfit = totalRevenue - totalExpense - totalSupplyCost;

    return {
      totalRevenue,
      totalExpense,
      totalSupplyCost,
      netProfit: Math.round(netProfit * 100) / 100
    };
  }

  async getLowInventory() {
    const rows = await this._qAll(
      `
      SELECT
        i.id AS inventoryId,
        i.hotelId AS hotelId,
        h.name AS hotelName,
        si.id AS supplyItemId,
        si.name AS name,
        si.unit AS unit,
        i.quantity AS currentQuantity,
        i.minQuantity AS minQuantity
      FROM ${this._table('inventories')} i
      INNER JOIN supply_items si ON si.id = i.supplyItemId AND si.deletedAt IS NULL
      INNER JOIN hotels h ON h.id = i.hotelId AND h.deletedAt IS NULL
      WHERE i.deletedAt IS NULL
        AND i.minQuantity IS NOT NULL
        AND i.quantity <= i.minQuantity
      ORDER BY i.quantity ASC
    `
    );

    return {
      items: rows.map((row) => ({
        inventoryId: row.inventoryId,
        hotelId: row.hotelId,
        hotelName: row.hotelName,
        supplyItemId: row.supplyItemId,
        name: row.name,
        currentQuantity: toInt(row.currentQuantity),
        minQuantity: toInt(row.minQuantity),
        unit: row.unit
      }))
    };
  }
}

export default new DashboardService();
