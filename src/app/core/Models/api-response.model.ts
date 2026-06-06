export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  errors?: ValidationError[];
  success?: boolean;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface ErrorResponse {
  message: string;
  errors?: ValidationError[];
}