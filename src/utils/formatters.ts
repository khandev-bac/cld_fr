export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: {
    message: string;
    code: string;
  };
}

export function successResponse<T>(data: T): ApiResponse<T> {
  return {
    success: true,
    data,
  };
}

export function errorResponse(message: string, code: string = 'ERROR'): ApiResponse {
  return {
    success: false,
    error: {
      message,
      code,
    },
  };
}
