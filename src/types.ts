export interface Product {
  productID: string;
  name: string;
  description: string;
  price: {
    currency: string;
    amount: number;
  };
  image_url: string;
  reviews?: {
    rating: number;
    count: number;
  };
}

export interface CheckoutItem {
  product_id: string;
  quantity: number;
}

export interface Checkout {
  status: string;
  items: CheckoutItem[];
  total: {
    currency: string;
    amount: number;
  };
}
