export type AuthModalView = 'login' | 'signup';

export interface AuthResponse {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
    tokenType: string;
}

export interface SignupErrors {
    username: string;
    name: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
}

export interface RegisterRequest {
    username: string;
    name: string;
    email: string;
    phone: string;
    password: string;
    confirmPassword: string;
}