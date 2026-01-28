export type CategoryId = 'cutting' | 'karigor' | 'helping';

export interface Product {
  id: string;
  name: string;
}

export interface Entry {
  id: string;
  type: 'work' | 'payment';
  date: string;
  productId?: string;
  productName?: string;
  quantity?: number;
  rate?: number;
  amount: number;
  note?: string;
}

export interface Staff {
  id: string;
  name: string;
  phone: string;
  categoryId: CategoryId;
  entries: Entry[];
}

export interface Expense {
  id: string;
  date: string;
  purpose: string;
  amount: number;
}

export interface FactoryData {
  products: Product[];
  staff: Staff[];
  expenses: Expense[];
}