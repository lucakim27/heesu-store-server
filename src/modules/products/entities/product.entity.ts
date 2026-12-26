export interface Product {
  id: string;
  sellerId: string | null;
  categoryId: string | null;
  name: string;
  price: string;
  description: string | null;
  brand: string | null;
  images: string[];
  stock: number;
  createdAt: Date;
  updatedAt: Date;
}
