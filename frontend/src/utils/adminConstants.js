// Admin-specific constants and enums

// Status enums
export const BILL_STATUS = {
    DRAFT: 'DRAFT',
    ISSUED: 'ISSUED',
    PARTIAL: 'PARTIAL',
    PAID: 'PAID',
    CANCELLED: 'CANCELLED'
}

export const TICKET_STATUS = {
    NEW: 'NEW',
    ASSIGNED: 'ASSIGNED',
    IN_PROGRESS: 'IN_PROGRESS',
    AWAITING_CONFIRM: 'AWAITING_CONFIRM',
    DONE: 'DONE',
    CANCELLED: 'CANCELLED'
}

export const TICKET_PRIORITY = {
    LOW: 'LOW',
    MEDIUM: 'MEDIUM',
    HIGH: 'HIGH',
    URGENT: 'URGENT'
}

export const UNIT_STATUS = {
    AVAILABLE: 'AVAILABLE',
    OCCUPIED: 'OCCUPIED',
    MAINTENANCE: 'MAINTENANCE'
}

export const PAYMENT_METHOD = {
    CASH: 'CASH',
    BANK_TRANSFER: 'BANK_TRANSFER',
    CREDIT_CARD: 'CREDIT_CARD',
    MOBILE_PAYMENT: 'MOBILE_PAYMENT'
}

export const SERVICE_TYPE = {
    ELECTRICITY: 'ELECTRICITY',
    WATER: 'WATER',
    GAS: 'GAS',
    MANAGEMENT: 'MANAGEMENT',
    PARKING: 'PARKING',
    CLEANING: 'CLEANING'
}

export const PAYROLL_STATUS = {
    OPEN: 'OPEN',
    LOCKED: 'LOCKED',
    PAID: 'PAID'
}

export const LEAD_STATUS = {
    NEW: 'NEW',
    CONTACTED: 'CONTACTED',
    QUALIFIED: 'QUALIFIED',
    DISQUALIFIED: 'DISQUALIFIED'
}

export const NOTIFICATION_CHANNEL = {
    EMAIL: 'EMAIL',
    SMS: 'SMS',
    WEBPUSH: 'WEBPUSH'
}

export const NOTIFICATION_STATUS = {
    QUEUED: 'QUEUED',
    SENT: 'SENT',
    FAILED: 'FAILED'
}

export const AUDIT_ACTION = {
    CREATE: 'CREATE',
    UPDATE: 'UPDATE',
    DELETE: 'DELETE',
    LOGIN: 'LOGIN',
    LOGOUT: 'LOGOUT'
}

// Admin routes

// Table column configurations
export const USER_COLUMNS = [
    { key: 'name', title: 'Name', dataIndex: 'name', sorter: true },
    { key: 'email', title: 'Email', dataIndex: 'email', sorter: true },
    { key: 'phone', title: 'Phone', dataIndex: 'phone' },
    { key: 'roles', title: 'Roles', dataIndex: 'roles' },
    { key: 'isActive', title: 'Active', dataIndex: 'isActive' },
    { key: 'lastLogin', title: 'Last Login', dataIndex: 'lastLogin', sorter: true },
    { key: 'actions', title: 'Actions', dataIndex: 'actions' }
]

export const UNIT_COLUMNS = [
    { key: 'building', title: 'Building', dataIndex: 'buildingName', sorter: true },
    { key: 'floor', title: 'Floor', dataIndex: 'floor', sorter: true },
    { key: 'unitNumber', title: 'Unit Number', dataIndex: 'unitNumber', sorter: true },
    { key: 'area', title: 'Area (m²)', dataIndex: 'area', sorter: true },
    { key: 'status', title: 'Status', dataIndex: 'status' },
    { key: 'actions', title: 'Actions', dataIndex: 'actions' }
]

export const BILL_COLUMNS = [
    { key: 'household', title: 'Household', dataIndex: 'householdName', sorter: true },
    { key: 'unit', title: 'Unit', dataIndex: 'unitNumber', sorter: true },
    { key: 'period', title: 'Period', dataIndex: 'period', sorter: true },
    { key: 'total', title: 'Total', dataIndex: 'total', sorter: true },
    { key: 'paid', title: 'Paid', dataIndex: 'paid', sorter: true },
    { key: 'status', title: 'Status', dataIndex: 'status' },
    { key: 'dueDate', title: 'Due Date', dataIndex: 'dueDate', sorter: true },
    { key: 'actions', title: 'Actions', dataIndex: 'actions' }
]

export const TICKET_COLUMNS = [
    { key: 'title', title: 'Title', dataIndex: 'title', sorter: true },
    { key: 'unit', title: 'Unit', dataIndex: 'unitNumber', sorter: true },
    { key: 'priority', title: 'Priority', dataIndex: 'priority' },
    { key: 'status', title: 'Status', dataIndex: 'status' },
    { key: 'assignee', title: 'Assignee', dataIndex: 'assigneeName' },
    { key: 'createdAt', title: 'Created', dataIndex: 'createdAt', sorter: true },
    { key: 'actions', title: 'Actions', dataIndex: 'actions' }
]

// Status color mappings
export const STATUS_COLORS = {
    [BILL_STATUS.DRAFT]: 'default',
    [BILL_STATUS.ISSUED]: 'blue',
    [BILL_STATUS.PARTIAL]: 'orange',
    [BILL_STATUS.PAID]: 'green',
    [BILL_STATUS.CANCELLED]: 'red',

    [TICKET_STATUS.NEW]: 'blue',
    [TICKET_STATUS.ASSIGNED]: 'orange',
    [TICKET_STATUS.IN_PROGRESS]: 'purple',
    [TICKET_STATUS.AWAITING_CONFIRM]: 'gold',
    [TICKET_STATUS.DONE]: 'green',
    [TICKET_STATUS.CANCELLED]: 'red',

    [TICKET_PRIORITY.LOW]: 'green',
    [TICKET_PRIORITY.MEDIUM]: 'orange',
    [TICKET_PRIORITY.HIGH]: 'red',
    [TICKET_PRIORITY.URGENT]: 'magenta',

    [UNIT_STATUS.AVAILABLE]: 'green',
    [UNIT_STATUS.OCCUPIED]: 'blue',
    [UNIT_STATUS.MAINTENANCE]: 'orange',

    [LEAD_STATUS.NEW]: 'blue',
    [LEAD_STATUS.CONTACTED]: 'orange',
    [LEAD_STATUS.QUALIFIED]: 'green',
    [LEAD_STATUS.DISQUALIFIED]: 'red',

    [NOTIFICATION_STATUS.QUEUED]: 'blue',
    [NOTIFICATION_STATUS.SENT]: 'green',
    [NOTIFICATION_STATUS.FAILED]: 'red'
}

// Status text mappings
export const STATUS_TEXT = {
    [BILL_STATUS.DRAFT]: 'Draft',
    [BILL_STATUS.ISSUED]: 'Issued',
    [BILL_STATUS.PARTIAL]: 'Partial',
    [BILL_STATUS.PAID]: 'Paid',
    [BILL_STATUS.CANCELLED]: 'Cancelled',

    [TICKET_STATUS.NEW]: 'New',
    [TICKET_STATUS.ASSIGNED]: 'Assigned',
    [TICKET_STATUS.IN_PROGRESS]: 'In Progress',
    [TICKET_STATUS.AWAITING_CONFIRM]: 'Awaiting Confirm',
    [TICKET_STATUS.DONE]: 'Done',
    [TICKET_STATUS.CANCELLED]: 'Cancelled',

    [TICKET_PRIORITY.LOW]: 'Low',
    [TICKET_PRIORITY.MEDIUM]: 'Medium',
    [TICKET_PRIORITY.HIGH]: 'High',
    [TICKET_PRIORITY.URGENT]: 'Urgent',

    [UNIT_STATUS.AVAILABLE]: 'Available',
    [UNIT_STATUS.OCCUPIED]: 'Occupied',
    [UNIT_STATUS.MAINTENANCE]: 'Maintenance',

    [LEAD_STATUS.NEW]: 'New',
    [LEAD_STATUS.CONTACTED]: 'Contacted',
    [LEAD_STATUS.QUALIFIED]: 'Qualified',
    [LEAD_STATUS.DISQUALIFIED]: 'Disqualified',

    [NOTIFICATION_STATUS.QUEUED]: 'Queued',
    [NOTIFICATION_STATUS.SENT]: 'Sent',
    [NOTIFICATION_STATUS.FAILED]: 'Failed'
}

// Form validation schemas
export const USER_FORM_SCHEMA = {
    name: { required: true, minLength: 2 },
    email: { required: true, type: 'email' },
    phone: { required: true, pattern: /^[0-9+\-\s()]+$/ },
    password: { required: true, minLength: 8 }
}

export const UNIT_FORM_SCHEMA = {
    buildingId: { required: true },
    floor: { required: true, type: 'number', min: 1 },
    unitNumber: { required: true },
    area: { required: true, type: 'number', min: 1 },
    status: { required: true }
}

export const BILL_FORM_SCHEMA = {
    period: { required: true, pattern: /^\d{6}$/ },
    householdId: { required: true },
    unitId: { required: true }
}

// Default pagination
export const DEFAULT_PAGINATION = {
    pageSize: 10,
    pageSizeOptions: ['10', '20', '50', '100'],
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`
}

// Date formats
export const DATE_FORMATS = {
    DISPLAY: 'DD/MM/YYYY',
    DISPLAY_WITH_TIME: 'DD/MM/YYYY HH:mm',
    API: 'YYYY-MM-DD',
    API_WITH_TIME: 'YYYY-MM-DD HH:mm:ss',
    PERIOD: 'YYYYMM'
}
