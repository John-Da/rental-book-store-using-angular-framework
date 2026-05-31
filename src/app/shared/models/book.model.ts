// ─── Raw API (GET /books, /dynamic/search/book) ───────────────────────────────
export interface BookJson {
  id: number;
  title: string;
  author: string;
  isbn: string;
  publicationYear: number;
  description: string;
  quantity: number;
  dailyRentalPrice: number;
  isAvailable: boolean;
  rating: number;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
  category: CategoryJson | null;
}

// ─── Raw API (GET /categories) ────────────────────────────────────────────────
export interface CategoryJson {
  id: number;
  name: string;
  slug: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

// ─── UI Model ─────────────────────────────────────────────────────────────────
export interface BookModel {
  id: number;
  title: string;
  author: string;
  isbn: string;
  publicationYear: number;
  description: string;
  quantity: number;          // total stock
  dailyRentalPrice: number;
  isAvailable: boolean;
  rating: number;
  imageUrl: string;
  category: CategoryModel | null;
}

export interface CategoryModel {
  id: number;
  name: string;
  slug: string;
  isActive: boolean;
  // UI-only computed fields (populated locally, not from API)
  icon?: string;
  amount?: number;
  description?: string;
}

// ─── Query Params ─────────────────────────────────────────────────────────────
export interface BookQueryParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sort?: 'ASC' | 'DESC';
  title_like?: string;
  author_like?: string;
  isbn_like?: string;
  'category.id'?: number;
  dailyRentalPrice_gte?: number;
  dailyRentalPrice_lte?: number;
  rating_gte?: number;
}

// ─── Shared pagination wrapper (used by book.service and rental.service) ──────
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

export type BookState = 'loading' | 'found' | 'not-found';







// export type BookState = 'loading' | 'found' | 'not-found';

// export interface BookQueryParams {
//     page?: number;
//     limit?: number;
//     sortBy?: string;
//     sort?: 'ASC' | 'DESC';
//     title_like?: string;
//     author_like?: string;
//     isbn_like?: string;
//     'category.id'?: number;
//     categoryId?: number;
//     dailyRentalPrice_gte?: number;
//     dailyRentalPrice_lte?: number;
//     rating_gte?: number;
// }

// export interface BookSearchParams {
//     q: string;           // search term (matches title, author, etc.)
//     page?: number;
//     limit?: number;
// }


// // ─── Category ─────────────────────────────────────────────────────────────────

// export interface CategoryModel {
//   id: number;
//   name: string;
//   slug: string;
//   description?: string;
//   icon?: string; // icon name string e.g. "book", "rocket"
//   isActive?: boolean;
//   amount?: number; // total books in this category (computed)
//   createdAt?: string;
//   updatedAt?: string;
// }

// // ─── Book ─────────────────────────────────────────────────────────────────────

// export interface BookModel {
//   id: number;
//   title?: string;
//   author?: string;
//   imageUrl?: string;
//   isbn: string;
//   publicationYear?: number;
//   quantity: number;
//   availableQuantity?: number;
//   categoryId?: number;
//   description?: string;
//   dailyRentalPrice: number;
//   rating?: number;
//   totalRatings?: number;
//   pricePerDay?: number;

//   // ── Populated relation ──
//   category?: CategoryModel;
// }

// // ─── Member ───────────────────────────────────────────────────────────────────

// export type MembershipType = 'standard' | 'premium';
// export type MemberStatus = 'active' | 'suspended';

// export interface MemberModel {
//   id: number;
//   name: string;
//   email: string;
//   phone?: string;
//   address?: string;
//   membershipType: MembershipType;
//   joinedAt: string; // ISO 8601
//   status: MemberStatus;
//   profileImage?: string | null;
// }

// // ─── Admin ────────────────────────────────────────────────────────────────────

// export type AdminRole = 'admin' | 'librarian';

// export interface AdminModel {
//   id: number;
//   name: string;
//   email: string;
//   role: AdminRole;
//   passwordHash: string; // bcrypt hash — never expose to frontend
//   createdAt: string; // ISO 8601
//   lastLoginAt?: string | null;
// }

// // ─── Rental ───────────────────────────────────────────────────────────────────

// export type RentalStatus = 'active' | 'returned' | 'overdue' | 'pending_payment';

// export interface RentalModel {
//   id: number;
//   memberId: number;
//   bookId: number;
//   borrowedAt: string; // ISO 8601
//   dueDate: string; // ISO 8601
//   returnedAt?: string | null; // null until physically returned
//   status: RentalStatus;
//   totalDays?: number | null; // null until returned
//   totalCost?: number | null; // null until returned
//   handledByAdminId?: number;

//   // ── Populated relations (joined by API) ──
//   member?: MemberModel;
//   books?: BookModel[];
// }

// // ─── Fine ─────────────────────────────────────────────────────────────────────

// export type FineStatus = 'unpaid' | 'paid' | 'waived';

// export interface FineModel {
//   id: number;
//   rentalId: number;
//   memberId: number;
//   amount: number; // ฿ per day overdue; 0.0 if waived
//   reason?: string;
//   issuedAt?: string | null; // null if waived (no fine issued)
//   paidAt?: string | null; // null until paid
//   status: FineStatus;

//   // ── Populated relations ──
//   rental?: RentalModel;
//   member?: MemberModel;
// }

// // ─── Payment ──────────────────────────────────────────────────────────────────

// export type PaymentType = 'rental' | 'fine';
// export type PaymentMethod = 'cash' | 'card' | 'QR_code' | 'bank_transfer';

// export interface PaymentModel {
//   id: number;
//   rentalId: number;
//   memberId: number;
//   amount: number;
//   type: PaymentType;
//   method: PaymentMethod;
//   paidAt: string; // ISO 8601
//   processedByAdminId?: number;
//   note?: string;

//   // ── Populated relations ──
//   rental?: RentalModel;
//   member?: MemberModel;
// }

// // ─── Review ───────────────────────────────────────────────────────────────────

// export interface ReviewModel {
//   id: number;
//   bookId: number;
//   memberId: number;
//   rating: number; // 1–5 integer
//   comment?: string;
//   createdAt: string; // ISO 8601

//   // ── Populated relations ──
//   book?: BookModel;
//   member?: MemberModel;
// }

// // ─── Reservation ──────────────────────────────────────────────────────────────

// export type ReservationStatus = 'pending' | 'fulfilled' | 'expired' | 'cancelled';

// export interface ReservationModel {
//   id: number;
//   bookId: number;
//   memberId: number;
//   reservedAt: string; // ISO 8601
//   expiresAt: string; // ISO 8601 — 7 days after reservedAt
//   status: ReservationStatus;
//   notifiedAt?: string | null; // null until member is notified

//   // ── Populated relations ──
//   book?: BookModel;
//   member?: MemberModel;
// }

// // ─── Notification ─────────────────────────────────────────────────────────────

// export type NotificationType =
//   | 'due_soon' // rental due in X days
//   | 'overdue' // rental past due date
//   | 'reservation_ready' // reserved book is now available
//   | 'fine_issued' // a fine has been added to the account
//   | 'payment_confirmed'; // payment successfully processed

// export interface NotificationModel {
//   id: number;
//   memberId: number;
//   type: NotificationType;
//   message: string;
//   sentAt: string; // ISO 8601
//   isRead: boolean;

//   // ── Populated relation ──
//   member?: MemberModel;
// }

// // ─── API Response Wrappers ────────────────────────────────────────────────────

// export interface ApiResponse<T> {
//   success: boolean;
//   data: T;
//   message?: string;
// }

// // ─── API Paginated Response (matches real backend) ────────────────────────────
// export interface PagedResponse<T> {
//   content: T[];
//   pageNumber: number;
//   pageSize: number;
//   totalElements: number;
//   totalPages: number;
//   sortBy: string;
//   sortDirection: string;
//   first: boolean;
//   last: boolean;
// }
