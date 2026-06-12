
import { dummyProducts } from './data';
import { ShoppingCart, Leaf, Star, ExternalLink, Zap, Shield, Globe } from 'lucide-react';
import './App.css';

function App() {
  return (
    <div className="app-container">
      {/* Header */}
      <header className="glass-panel header animate-fade-in">
        <div className="container header-content">
          <div className="logo">
            <Leaf className="logo-icon" size={32} />
            <h1 className="logo-text">EcoXMart</h1>
          </div>
          <nav className="nav-links">
            <a href="#products">Products</a>
            <a href="#about">About</a>
            <button className="cart-btn">
              <ShoppingCart size={20} />
              <span>Cart</span>
            </button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="hero container animate-fade-in" style={{ animationDelay: '0.2s' }}>
        <div className="hero-text">
          <div className="badge">
            <Zap size={16} /> <span className="badge-text">New Arrivals</span>
          </div>
          <h2 className="hero-title">
            The Future of <span className="text-gradient">Eco-Friendly Tech</span>
          </h2>
          <p className="hero-subtitle">
            Discover sustainable, premium gadgets designed for a cleaner planet. Join the revolution at EcoXMart.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary">Shop Now</button>
            <button className="btn btn-secondary">Learn More</button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features container animate-fade-in" style={{ animationDelay: '0.4s' }}>
        <div className="feature-card glass-panel">
          <Globe className="feature-icon" size={40} />
          <h3>Global Impact</h3>
          <p>Every purchase contributes to global reforestation projects.</p>
        </div>
        <div className="feature-card glass-panel">
          <Shield className="feature-icon" size={40} />
          <h3>Premium Quality</h3>
          <p>Tested for durability and long-term sustainable use.</p>
        </div>
        <div className="feature-card glass-panel">
          <Zap className="feature-icon" size={40} />
          <h3>Energy Efficient</h3>
          <p>Designed to consume less power without compromising performance.</p>
        </div>
      </section>

      {/* Products Grid */}
      <section id="products" className="products container animate-fade-in" style={{ animationDelay: '0.6s' }}>
        <h2 className="section-title">Trending <span className="text-gradient">Products</span></h2>
        <div className="products-grid">
          {dummyProducts.map((product) => (
            <div key={product.productID} className="product-card glass-panel">
              <div className="product-image-wrapper">
                <img src={product.image_url} alt={product.name} className="product-image" />
                <div className="product-badge">Eco-Certified</div>
              </div>
              <div className="product-info">
                <h3 className="product-name">{product.name}</h3>
                <p className="product-desc">{product.description}</p>
                <div className="product-meta">
                  <div className="product-price">
                    {product.price.currency} ${product.price.amount.toFixed(2)}
                  </div>
                  {product.reviews && (
                    <div className="product-reviews">
                      <Star size={16} className="star-icon" fill="currentColor" />
                      <span>{product.reviews.rating} ({product.reviews.count})</span>
                    </div>
                  )}
                </div>
                <button className="btn btn-outline product-add-btn">
                  <ShoppingCart size={18} /> Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="footer container animate-fade-in" style={{ animationDelay: '0.8s' }}>
        <div className="glass-panel footer-content">
          <div className="footer-brand">
            <div className="logo">
              <Leaf className="logo-icon" size={24} />
              <span className="logo-text">EcoXMart</span>
            </div>
            <p>Empowering a sustainable future through innovative technology.</p>
          </div>
          <div className="footer-links">
            <a href="#">Privacy Policy</a>
            <a href="#">Terms of Service</a>
            <a href="#">Contact Us <ExternalLink size={14} style={{ display: 'inline' }} /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
