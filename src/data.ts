import type { Product } from "./types";

export const dummyProducts: Product[] = [
  {
    productID: "prod-eco-001",
    name: "Solar-Powered Smart Watch",
    description: "An eco-friendly smartwatch powered entirely by the sun. Monitor your health, stay connected, and reduce your carbon footprint.",
    price: {
      currency: "USD",
      amount: 199.99
    },
    image_url: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    reviews: {
      rating: 4.8,
      count: 124
    }
  },
  {
    productID: "prod-eco-002",
    name: "Biodegradable Phone Case",
    description: "Protect your phone and the planet with this 100% compostable case made from plant-based materials.",
    price: {
      currency: "USD",
      amount: 29.99
    },
    image_url: "https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    reviews: {
      rating: 4.5,
      count: 89
    }
  },
  {
    productID: "prod-eco-003",
    name: "Recycled Ocean Plastic Laptop Sleeve",
    description: "Sleek and durable laptop sleeve crafted entirely from upcycled ocean plastics.",
    price: {
      currency: "USD",
      amount: 45.00
    },
    image_url: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    reviews: {
      rating: 4.9,
      count: 210
    }
  },
  {
    productID: "prod-eco-004",
    name: "Smart Bamboo Keyboard",
    description: "A wireless keyboard made from sustainably sourced bamboo. Features a natural typing experience with eco-conscious design.",
    price: {
      currency: "USD",
      amount: 85.50
    },
    image_url: "https://images.unsplash.com/photo-1595225476474-87563907a212?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    reviews: {
      rating: 4.7,
      count: 156
    }
  },
  {
    productID: "prod-eco-005",
    name: "Bamboo Reusable Mouse Pad",
    description: "A sustainable, ultra-smooth bamboo mouse pad. Note: Minimal pricing applied for checkout testing purposes.",
    price: {
      currency: "USD",
      amount: 0.50
    },
    image_url: "https://images.unsplash.com/photo-1555421689-d68471e189f2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
    reviews: {
      rating: 5.0,
      count: 1
    }
  }
];
