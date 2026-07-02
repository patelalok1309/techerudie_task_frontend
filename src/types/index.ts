export interface Category {
  id: string;
  name: string;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  quantity: number;
  createdAt: string;
  categories: Category[];
  categoryIds: string[];
}

export interface PaginationInfo {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface ProductsResponse {
  success: boolean;
  data: Product[];
  pagination: PaginationInfo;
}

export interface CategoriesResponse {
  success: boolean;
  data: Category[];
}

export interface ApiError {
  success: boolean;
  errors: string[];
}
