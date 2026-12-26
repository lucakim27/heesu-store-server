export interface Product {
  id: string;
  name: string;
  price: string;
  description: string | null;
  createdAt: Date;
  updatedAt: Date;
}
