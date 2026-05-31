// ─── Raw API (GET /auth/profile) ──────────────────────────────────────────────
export interface UserProfileJson {
    id: number;
    name: string;
    username: string;
    email: string;
    phone: string;
    membershipDate: string;   // ISO 8601
    createdAt: string;
    updatedAt: string;
}

// ─── UI Model ─────────────────────────────────────────────────────────────────
export interface UserProfile {
    id: number;
    name: string;
    username: string;
    email: string;
    phone: string;
    membershipDate: Date;
}

// Alias used by ProfileService and Userprofilepage
export type User = UserProfile;

// ─── Profile display field ────────────────────────────────────────────────────
export interface Field {
    key: string;
    label: string;
    value: string;
    isEditable: boolean;
    hint: string;
}

// ─── Payloads ─────────────────────────────────────────────────────────────────
export interface RegisterPayload {
    name: string;
    username: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
}

export interface LoginPayload {
    username: string;
    password: string;
}

export interface UpdateProfilePayload {
    name: string;
    username: string;
    email: string;
    phone: string;
}

export interface ChangePasswordPayload {
    currentPassword: string;
    newPassword: string;
    confirmPassword: string;
}













// export interface User {
//     id: number;
//     name: string;
//     email: string;
//     phone: string;
//     username: string;
//     membershipDate: string;
//     createdAt: string;
//     updatedAt: string;
// }

// export interface Field {
//     key: string;
//     label: string;
//     value: string;
//     isEditable: boolean;
//     hint: string;
// }
