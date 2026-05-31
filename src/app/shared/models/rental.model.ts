// ─── Status types ─────────────────────────────────────────────────────────────

export type RentalStatusApi = 'PAID' | 'PENDING' | 'CANCELLED';
export type RentalItemStatusApi = 'ACTIVE' | 'RENTED' | 'LATE' | 'RETURNED';

export type RentalStatus = 'paid' | 'pending' | 'cancelled';
export type RentalItemStatus = 'active' | 'late' | 'returned';

// ─── Raw API shapes ───────────────────────────────────────────────────────────

export interface RentalItemJson {
  id: number;
  rentalId: number;
  bookId: number;
  quantity: number;
  duration: number;
  pricePerDay: number;
  totalPrice: number;
  dueDate: string;
  returnDate: string | null;
  createdAt: string;
  updatedAt: string;
  status: RentalItemStatusApi;
  book: null;
}

export interface RentalJson {
  id: number;
  customerId: number;
  rentalDate: string;
  totalPrice: number;
  status: RentalStatusApi;
  items: RentalItemJson[];
  createdAt: string;
}

// ─── Pagination wrapper ───────────────────────────────────────────────────────

export interface PagedResponse<T> {
  content: T[];
  pageNumber: number;
  pageSize: number;
  totalElements: number;
  totalPages: number;
  sortBy: string;
  sortDirection: string;
  first: boolean;
  last: boolean;
}

export interface SpringPageResponse<T> {
  content: T[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

// ─── UI Models ────────────────────────────────────────────────────────────────

export interface RentalItem {
  id: number;
  rentalId: number;
  bookId: number;
  quantity: number;
  duration: number;
  pricePerDay: number;
  totalPrice: number;
  dueDate: Date;
  returnDate: Date | null;
  status: RentalItemStatus;

  // Enriched from BookModel
  title?: string;
  author?: string;
  imageUrl?: string;
}

export interface Rental {
  id: number;
  customerId: number;
  rentalDate: Date;
  totalPrice: number;
  status: RentalStatus;
  items: RentalItem[];
}

export interface RentalPageResult {
  rentals: Rental[];
  totalPages: number;
  totalElements: number;
  currentPage: number;
}

// ─── Misc UI ──────────────────────────────────────────────────────────────────

export interface RentalOption {
  days: number;
  price: number;
}

export interface Branch {
  name: string;
  address: string;
  hours: string;
}

export interface IconDetail {
  icon: string;
  label: string;
  detail: string;
}




// export type RentStatus = 'on_rent' | 'overdue' | 'returned' | 'pending';

// export interface RentalBook {
//   id: number;
//   bookId: string;
//   title: string;
//   author: string;
//   imageUrl: string;
//   quantity: number;
//   duration: number;
//   dueDate: Date;
//   returnDate: Date | null;
//   rentalStatus: RentStatus;
//   pricePerDay: number;
//   totalPrice: number;
// }

// export interface Rental {
//   orderId: string;
//   customerId: number;
//   rentedWhen: Date;
//   totalQuantity: number;
//   totalPrice: number;
//   paymentStatus: string;
//   rentalStatus: RentStatus;
//   books: RentalBook[];
// }

// export interface PaginatedRentalResponse {
//   data: Rental[];
//   total: number;
// }

// export interface RentalBook {
//   id: string | number;
//   title: string;
//   author: string;
//   coverUrl: string;
// }

// export interface Branch {
//   name: string;
//   address: string;
//   hours: string;
// }

// export interface Rental {
//   id: string;
//   books: RentalBook[];
//   totalDays: number;
//   dueDate: Date | string;
// }

// export interface RentalItem {
//   id: number;
//   title: string;
//   author: string;
//   days: number;
//   quantity: number;
//   price: number;
//   image: string;
// }

// export interface RentalOption {
//   days: number;
//   price: number;
// }

// export interface IconDetail {
//   icon: string;
//   label: string;
//   detail: string;
// }

// export interface RentalPageResult {
//   rentals: Rental[];
//   totalPages: number;
//   totalElements: number;
// }

// interface RentalPageResponse {
//   content: RentalJson[];
//   totalPages: number;
//   totalElements: number;
//   number: number;
//   size: number;
//   first: boolean;
//   last: boolean;
// }

// interface RentalItemJson {
//   id: number;
//   rentalId: number;
//   bookId: number;
//   quantity: number;
//   duration: number;
//   pricePerDay: number;
//   totalPrice: number;
//   dueDate: string;
//   returnDate: string | null;
//   createdAt: string;
//   updatedAt: string;
//   status: 'LATE' | 'RETURNED' | 'ACTIVE' | 'RENTED';
// }

// interface RentalJson {
//   id: number;
//   customerId: number;
//   rentalDate: string;
//   totalPrice: number;
//   status: string;
//   items: RentalItemJson[];
//   createdAt: string;
// }