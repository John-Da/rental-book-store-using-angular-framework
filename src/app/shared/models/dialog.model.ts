import { CartItem } from './cart.model';
import { Rental } from './rental.model';

export interface RemoveItemDialogData {
    item: CartItem;
}

export interface PendingWarningDialogData {
    pendingCount: number;
    pendingOrderId?: string | null;
}

export interface CancelDialogData {
    order: Rental;
}