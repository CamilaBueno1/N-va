export interface Product {
  id: string;
  sellerId: string;
  sellerName: string;
  name: string;
  description: string;
  category: 'technology' | 'fashion' | 'footwear' | 'accessories' | 'home' | 'sports';
  price: number;
  imageUrl: string;
  createdAt: string;
  updatedAt: string;
}
