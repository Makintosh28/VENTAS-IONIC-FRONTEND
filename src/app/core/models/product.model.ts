// src/app/core/models/product.model.ts

export interface Product {
  id?: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  category: string;
  sku: string;
  image_url?: string;  // ← snake_case
  size?: string[];
  color?: string[];
  created_at?: Date;   // ← snake_case
  updated_at?: Date;   // ← snake_case
  is_active: boolean;
}