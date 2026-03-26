export interface AuthResponse {
  message: string;
  access?: string;
  refresh?: string;
}

export interface ApiError {
  response?: {
    data?: {
      error?: string;
      [key: string]: any;
    };
  };
}