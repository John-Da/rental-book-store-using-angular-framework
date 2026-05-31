export interface CartItemJson {
    bookId: number;
    bookTitle: string;
    quantity: number;
    duration: number;
    pricePerDay: number;
    subtotal: number;
}

export interface CartJson {
    customerId: number;
    items: CartItemJson[];
    totalPrice: number;
    totalItems: number;
}

export interface CartItem {
    bookId: number;
    bookTitle: string;
    quantity: number;
    duration: number;
    pricePerDay: number;
    subtotal: number;
    isSelected: boolean;

    // Enriched from BookModel after load
    author?: string;
    imageUrl?: string;
    categoryName?: string;
    available?: number;      // from BookModel.quantity
    isAvailable?: boolean;
}

export interface CartData {
    customerId: number;
    items: CartItem[];
    totalPrice: number;
    totalItems: number;
}

export interface AddToCartPayload {
    bookId: number;
    quantity: number;
    duration: number;
}

export interface UpdateCartPayload {
    bookId: number;
    quantity: number;
    duration: number;
}

export interface RemoveCartPayload {
    bookId: number;
    duration: number;
}




// // export interface CartItem {
// //   cartItemId: number;
// //   quantity: number;
// //   duration: number;
// //   pricePerDay: number;
// //   subtotal: number;
// //   isSelected: boolean;
// //   book: {
// //     id: number;
// //     title: string;
// //     author: string;
// //     genre: string;
// //     imgUrl: string;
// //     available: number;
// //   };
// // }

// // export interface CartItem {
// //     bookId: number;
// //     bookTitle: string;
// //     quantity: number;
// //     duration: number;
// //     pricePerDay: number;
// //     subtotal: number;
// //     isSelected: boolean;

// //     imgUrl?: string;
// //     author?: string;
// //     genre?: string;
// //     avaliable?: number;

// //     slug?: string;
// //     isbn?: string;
// // }

// // export interface CartItemJson {
// //     bookId: number;
// //     bookTitle: string;
// //     quantity: number;
// //     duration: number;
// //     pricePerDay: number;
// //     subtotal: number;

// //     slug?: string;
// //     isbn?: string;
// //     author?: string;
// //     genre?: string;
// //     imgUrl?: string;
// // }

// // export interface CartJson {
// //     customerId: number;
// //     items: CartItemJson[];
// //     totalPrice: number;
// //     totalItems: number;
// // }

// // export interface CartData {
// //     customerId: number;
// //     items: CartItem[];
// //     totalPrice: number;
// //     totalItems: number;
// // }

// // export interface AddToCartPayload {
// //     bookId: number;
// //     quantity: number;
// //     duration: number;
// // }


// // // interface ตรงกับ API จริง (หลัง join)
// export interface CartItemJson {
//     id: number;
//     rentalId: number;
//     bookId: number;
//     quantity: number;
//     duration: number;
//     pricePerDay: number;
//     subtotal: number;
//     dueDate: string | null;
//     book: {
//         id: number;
//         title: string;
//         author: string;
//         imageUrl: string;
//         isAvailable: boolean;
//         quantity: number;
//         dailyRentalPrice: number;
//         category: {
//             name: string;
//         };
//     };
// }

// export interface CartJson {
//     id: number;
//     customerId: number;
//     status: string;
//     totalPrice: number;
//     items: CartItemJson[];
// }

// // interface สำหรับใช้ใน UI
// export interface CartItem {
//     cartItemId: number;
//     bookId: number;
//     bookTitle: string;
//     quantity: number;
//     duration: number;
//     pricePerDay: number;
//     author: string;
//     genre: string;
//     imgUrl: string;
//     available: number;
//     subtotal: number;
//     isSelected: boolean;
// }

// export interface CartData {
//     rentalId: number;
//     customerId: number;
//     items: CartItem[];
//     totalPrice: number;
//     totalItem?: number,
// }

// export interface AddToCartPayload {
//     bookId: number;
//     quantity: number;
//     duration: number;
// }



// interface CartItemJson {
//     bookId: number;
//     bookTitle: string;
//     quantity: number;
//     duration: number;
//     pricePerDay: number;
//     subtotal: number;
//     author?: string;
//     genre?: string;
//     imgUrl?: string;
//     available?: number;
// }

// interface CartJson {
//     customerId: number;
//     totalPrice: number;
//     totalItems: number;
//     items: CartItemJson[];
// }