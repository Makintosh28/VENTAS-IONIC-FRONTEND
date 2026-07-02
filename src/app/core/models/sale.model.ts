// src/app/core/models/sale.model.ts

export interface SaleItem {
  product_id: string;
  product_name: string;
  quantity: number;
  unit_price: number;
  total: number;
  size?: string;
  color?: string;
}

export interface Sale {
  id?: string;
  sale_number: string;      // ← snake_case
  items: SaleItem[];
  customer_name?: string;    // ← snake_case
  customer_phone?: string;   // ← snake_case
  customer_email?: string;   // ← snake_case
  payment_method: string;    // ← snake_case
  subtotal: number;
  tax: number;
  discount: number;
  total: number;
  seller_id: string;         // ← snake_case
  seller_name: string;       // ← snake_case
  created_at?: Date;         // ← snake_case
  status: string;
  notes?: string;
}