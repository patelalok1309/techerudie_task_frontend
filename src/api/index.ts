import axios from "axios";
import type { ProductsResponse, CategoriesResponse } from "../types";

// Base API URL — points to the backend
const api = axios.create({
  baseURL: "https://techerudite-task-backend.onrender.com/api",
  headers: { "Content-Type": "application/json" },
});

// --- Category API ---

export async function fetchCategories(): Promise<CategoriesResponse> {
  const { data } = await api.get<CategoriesResponse>("/categories");
  return data;
}

// --- Product API ---

export interface GetProductsParams {
  page?: number;
  limit?: number;
  search?: string;
  categoryIds?: string[];
}

export async function fetchProducts(params: GetProductsParams): Promise<ProductsResponse> {
  const { page = 1, limit = 10, search = "", categoryIds = [] } = params;

  const { data } = await api.get<ProductsResponse>("/products", {
    params: {
      page,
      limit,
      search: search || undefined,
      categoryIds: categoryIds.length > 0 ? categoryIds.join(",") : undefined,
    },
  });

  return data;
}

export interface CreateProductPayload {
  name: string;
  description: string;
  quantity: number;
  categoryIds: string[];
}

export async function createProduct(payload: CreateProductPayload) {
  const { data } = await api.post("/products", payload);
  return data;
}

export async function deleteProduct(id: string) {
  const { data } = await api.delete(`/products/${id}`);
  return data;
}
