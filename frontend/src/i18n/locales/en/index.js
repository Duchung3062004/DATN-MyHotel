// Import all translation modules
import app from './modules/app.json';
import nav from './modules/nav.json';
import auth from './modules/auth.json';
import common from './modules/common.json';
import admin from './modules/admin.json';
import technician from './modules/technician.json';
import publicTranslations from './modules/public.json';
import staff from './modules/staff.json';
import customer from './modules/customer.json';
import booking from './modules/booking.json';
import home from './modules/home.json'
import toast from './modules/toast.json'
import payment from './modules/payment.json'
import warehouse from './modules/warehouse.json'

// Merge all translations into a single object
const en = {
    ...app,
    ...nav,
    ...auth,
    ...common,
    ...admin,
    ...technician,
    ...publicTranslations,
    ...staff,
    ...customer,
    ...booking,
    ...home,
    ...toast,
    ...payment,
    ...warehouse,
};

export default en;
