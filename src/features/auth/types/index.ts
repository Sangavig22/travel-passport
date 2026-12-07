export type AuthUser = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
};

export type LoginResponse = AuthUser & {
  accessToken: string;
  refreshToken?: string;
};

export type LoginRequest = { username: string; password: string };
export type RegisterRequest = {
  firstName: string;
  lastName: string;
  email: string;
  username: string;
  password: string;
};
