/**
 * Central Store Hooks
 * Export all store hooks from a single location
 */

import { useUIStore } from '../stores/uiStore';
import { useAuthStore } from '../stores/authStore';

export { useUIStore } from '../stores/uiStore';
export { useAuthStore } from '../stores/authStore';

// Future stores will be exported here
// export { useSalesStore } from '../stores/salesStore';
// export { useInventoryStore } from '../stores/inventoryStore';
// export { useCustomerStore } from '../stores/customerStore';
// export { useSupplierStore } from '../stores/supplierStore';

export default {
  useUIStore,
  useAuthStore,
};
