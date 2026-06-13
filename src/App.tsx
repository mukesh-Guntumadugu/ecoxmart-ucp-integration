import { useState } from 'react';
import { dummyProducts } from './data';
import { ShoppingCart, Leaf, Star, ExternalLink, Zap, Shield, Globe, ArrowLeft, CheckCircle, CreditCard, MapPin, User, Trash2, Plus, Minus } from 'lucide-react';
import type { Product, CheckoutItem } from './types';
import './App.css';

type ViewState = 'home' | 'cart' | 'checkout' | 'success';

function App() {
  const [currentView, setCurrentView] = useState<ViewState>('home');
  const [cart, setCart] = useState<CheckoutItem[]>([]);
  const [user, setUser] = useState<{ email: string; full_name: string } | null>(null);
  const [promoCode, setPromoCode] = useState('');
  const [discountPercent, setDiscountPercent] = useState(0);

  const getProductDetails = (id: string) => dummyProducts.find(p => p.productID === id);

  const cartSubtotal = cart.reduce((total, item) => {
    const product = getProductDetails(item.product_id);
    return total + (product ? product.price.amount * item.quantity : 0);
  }, 0);
  
  const discountAmount = (cartSubtotal * discountPercent) / 100;
  const cartTotal = cartSubtotal - discountAmount;

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.product_id === product.productID);
      if (existing) {
        return prev.map(item => item.product_id === product.productID ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { product_id: product.productID, quantity: 1 }];
    });
    setCurrentView('cart');
  };

  const removeFromCart = (productId: string) => {
    setCart(prev => prev.filter(item => item.product_id !== productId));
  };

  const updateQuantity = (productId: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.product_id === productId) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const applyPromo = async () => {
    try {
      const res = await fetch('/api/discount/apply', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: promoCode })
      });
      const data = await res.json();
      if (data.success) {
        setDiscountPercent(data.discount_percent);
        alert(`Promo applied! ${data.discount_percent}% off.`);
      } else {
        alert(data.error || 'Invalid code');
        setDiscountPercent(0);
      }
    } catch (e) {
      alert('Error applying promo code.');
    }
  };

  const handleCheckoutSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const email = formData.get('email') as string;
    
    try {
      // 1. Log the user in (or create account) so they have an identity
      const authRes = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const authData = await authRes.json();
      if (authData.success) {
        setUser(authData.user);
      }

      // 2. Redirect to Stripe
      const stripeRes = await fetch('/api/checkout/create-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map(item => {
            const prod = getProductDetails(item.product_id);
            return { name: prod?.name, price: prod?.price.amount, quantity: item.quantity };
          }),
          email,
          couponCode: promoCode
        })
      });
      const sessionData = await stripeRes.json();
      if (sessionData.url) {
        window.location.href = sessionData.url;
      } else {
        setCurrentView('success'); // Fallback if Stripe is missing
      }
    } catch (e) {
      console.error('Checkout error', e);
      setCurrentView('success'); // Fallback
    }
  };

  // Check for Stripe success on load
  if (typeof window !== 'undefined' && window.location.search.includes('success=true') && currentView !== 'success') {
    setCurrentView('success');
    setCart([]);
    window.history.replaceState({}, '', '/');
  }

  return (
    <div className="app">
      <nav className="navbar glass-panel">
        <div className="container nav-content">
          <div className="logo" onClick={() => setCurrentView('home')} style={{ cursor: 'pointer' }}>
            <Leaf className="logo-icon" size={24} />
            <span className="logo-text">EcoXMart</span>
          </div>
          <div className="nav-links">
            <a href="#products" onClick={(e) => { e.preventDefault(); setCurrentView('home'); }}>Products</a>
            <a href="#about">About</a>
            <button className="btn btn-primary cart-btn" onClick={() => setCurrentView('cart')}>
              <ShoppingCart size={18} />
              <span>Cart</span>
              {cart.length > 0 && <span className="cart-badge">{cart.reduce((sum, item) => sum + item.quantity, 0)}</span>}
            </button>
            {user ? (
               <span style={{ marginLeft: '15px', color: 'var(--primary)' }}><User size={18}/> {user.full_name}</span>
            ) : (
               <button className="btn btn-outline" style={{ marginLeft: '10px' }} onClick={() => {
                 const email = prompt("Enter email to Login / Sign Up:");
                 if (email) {
                   fetch('/api/auth/login', {
                     method: 'POST',
                     headers: { 'Content-Type': 'application/json' },
                     body: JSON.stringify({ email })
                   }).then(r => r.json()).then(d => d.success && setUser(d.user));
                 }
               }}>Log In</button>
            )}
          </div>
        </div>
      </nav>

      {currentView === 'home' && (
        <>
          <header className="hero container animate-fade-in">
            <div className="hero-content">
              <span className="badge">100% Sustainable</span>
              <h1 className="hero-title">Shop the Future of <br/><span className="text-gradient">Eco-Friendly Tech</span></h1>
              <p className="hero-subtitle">Premium gadgets designed with the planet in mind. Zero carbon footprint. Maximum performance.</p>
              <button className="btn btn-primary hero-btn" onClick={() => { document.getElementById('products')?.scrollIntoView({ behavior: 'smooth' }); }}>Explore Collection</button>
            </div>
            <div className="hero-stats">
              <div className="stat glass-panel">
                <Globe size={24} className="stat-icon" />
                <div className="stat-value">50k+</div>
                <div className="stat-label">Trees Planted</div>
              </div>
              <div className="stat glass-panel">
                <Shield size={24} className="stat-icon" />
                <div className="stat-value">Zero</div>
                <div className="stat-label">Carbon Impact</div>
              </div>
              <div className="stat glass-panel">
                <Zap size={24} className="stat-icon" />
                <div className="stat-value">100%</div>
                <div className="stat-label">Renewable</div>
              </div>
            </div>
          </header>

          <section id="products" className="products-section container animate-fade-in" style={{ animationDelay: '0.2s' }}>
            <h2 className="section-title">Trending <span className="text-gradient">Products</span></h2>
            <div className="products-grid">
              {dummyProducts.map(product => (
                <div key={product.productID} className="product-card glass-panel">
                  <div className="product-img-wrapper">
                    <span className="product-badge">Eco-Certified</span>
                    <img src={product.image_url} alt={product.name} className="product-img" loading="lazy" />
                  </div>
                  <div className="product-content">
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
                    {/* Wrap button in a semantic form for AI agents */}
                    <form onSubmit={(e) => { e.preventDefault(); addToCart(product); }} action="/cart/add" method="POST">
                      <input type="hidden" name="product_id" value={product.productID} />
                      <button type="submit" className="btn btn-outline product-add-btn">
                        <ShoppingCart size={18} /> Add to Cart
                      </button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {/* CART SECTION - Always in DOM but hidden if not active, so AI bots can scrape it */}
      <section className="cart-section container animate-fade-in" style={{ display: currentView === 'cart' ? 'block' : 'none', marginTop: '120px', minHeight: '60vh' }}>
        <button className="btn-back" onClick={() => setCurrentView('home')}>
          <ArrowLeft size={20} /> Back to Products
        </button>
        <h2 className="section-title" style={{ marginTop: '20px' }}>Your <span className="text-gradient">Cart</span></h2>
        
        {cart.length === 0 ? (
          <div className="empty-cart glass-panel" style={{ textAlign: 'center', padding: '60px 20px' }}>
            <ShoppingCart size={64} style={{ margin: '0 auto 20px', opacity: 0.5, color: 'var(--primary)' }} />
            <h3>Your cart is empty</h3>
            <p style={{ marginTop: '10px', color: 'var(--text-secondary)' }}>Looks like you haven't added any eco-friendly products yet.</p>
            <button className="btn btn-primary" style={{ marginTop: '20px' }} onClick={() => setCurrentView('home')}>Start Shopping</button>
          </div>
        ) : (
          <div className="cart-layout">
            <div className="cart-items">
              {cart.map(item => {
                const product = getProductDetails(item.product_id);
                if (!product) return null;
                return (
                  <div key={item.product_id} className="cart-item glass-panel">
                    <img src={product.image_url} alt={product.name} className="cart-item-img" />
                    <div className="cart-item-details">
                      <h4 className="cart-item-name">{product.name}</h4>
                      <div className="cart-item-price">${product.price.amount.toFixed(2)}</div>
                      <div className="cart-item-actions">
                        <div className="quantity-controls">
                          <button onClick={() => updateQuantity(item.product_id, -1)}><Minus size={14} /></button>
                          <span>{item.quantity}</span>
                          <button onClick={() => updateQuantity(item.product_id, 1)}><Plus size={14} /></button>
                        </div>
                        <button className="btn-remove" onClick={() => removeFromCart(item.product_id)}>
                          <Trash2 size={16} /> Remove
                        </button>
                      </div>
                    </div>
                    <div className="cart-item-total">
                      ${(product.price.amount * item.quantity).toFixed(2)}
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="cart-summary glass-panel">
              <h3>Order Summary</h3>
              <div className="summary-row">
                <span>Subtotal</span>
                <span>${cartSubtotal.toFixed(2)}</span>
              </div>
              <div className="summary-row">
                <span>Shipping</span>
                <span>Free (Eco-shipping)</span>
              </div>
              {discountPercent > 0 && (
                <div className="summary-row" style={{ color: 'var(--primary)' }}>
                  <span>Discount ({discountPercent}%)</span>
                  <span>-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              
              <div style={{ display: 'flex', gap: '10px', margin: '15px 0' }}>
                <input 
                  type="text" 
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value)}
                  placeholder="Promo Code" 
                  style={{ flex: 1, padding: '10px', borderRadius: '4px', border: '1px solid #444', background: '#222', color: 'white' }} 
                />
                <button type="button" onClick={applyPromo} className="btn btn-outline" style={{ padding: '10px 15px' }}>Apply</button>
              </div>

              <hr className="summary-divider" />
              <div className="summary-row total">
                <span>Total</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
              <form action="/checkout" method="GET" onSubmit={(e) => { e.preventDefault(); setCurrentView('checkout'); }}>
                <button type="submit" className="btn btn-primary btn-full">
                  Proceed to Checkout
                </button>
              </form>
            </div>
          </div>
        )}
      </section>

      {/* CHECKOUT SECTION - Always in DOM for AI agent scraping */}
      <section className="checkout-section container animate-fade-in" style={{ display: currentView === 'checkout' ? 'block' : 'none', marginTop: '120px', minHeight: '60vh' }}>
        <button className="btn-back" onClick={() => setCurrentView('cart')}>
          <ArrowLeft size={20} /> Back to Cart
        </button>
        <h2 className="section-title" style={{ marginTop: '20px' }}>Secure <span className="text-gradient">Checkout</span></h2>
        
        <div className="checkout-layout">
          <form action="/api/checkout/submit" method="POST" className="checkout-form glass-panel" onSubmit={handleCheckoutSubmit} id="checkout-form">
            <div className="form-section">
              <h3><User size={20} /> Contact Information</h3>
              <div className="form-group">
                <label htmlFor="email">Email Address</label>
                <input type="email" id="email" name="email" required placeholder="you@example.com" />
              </div>
            </div>

            <div className="form-section">
              <h3><MapPin size={20} /> Shipping Address</h3>
              <div className="form-group">
                <label htmlFor="fullName">Full Name</label>
                <input type="text" id="fullName" name="fullName" required placeholder="John Doe" />
              </div>
              <div className="form-group">
                <label htmlFor="address">Address</label>
                <input type="text" id="address" name="address" required placeholder="123 Eco Street" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="city">City</label>
                  <input type="text" id="city" name="city" required placeholder="San Francisco" />
                </div>
                <div className="form-group">
                  <label htmlFor="zip">ZIP Code</label>
                  <input type="text" id="zip" name="zip" required placeholder="94105" />
                </div>
              </div>
            </div>

            <div className="form-section">
              <h3><CreditCard size={20} /> Payment Method</h3>
              <div className="form-group">
                <label htmlFor="cardName">Name on Card</label>
                <input type="text" id="cardName" name="cardName" required placeholder="John Doe" />
              </div>
              <div className="form-group">
                <label htmlFor="cardNumber">Card Number</label>
                <input type="text" id="cardNumber" name="cardNumber" required placeholder="0000 0000 0000 0000" />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="expDate">Expiration Date</label>
                  <input type="text" id="expDate" name="expDate" required placeholder="MM/YY" />
                </div>
                <div className="form-group">
                  <label htmlFor="cvv">CVV</label>
                  <input type="text" id="cvv" name="cvv" required placeholder="123" />
                </div>
              </div>
            </div>
            
            <button type="submit" className="btn btn-primary btn-full" style={{ marginTop: '20px' }}>
              Place Order (${cartTotal.toFixed(2)})
            </button>
          </form>

          <div className="checkout-summary glass-panel">
            <h3>Order Summary</h3>
            <div className="checkout-items-list">
              {cart.map(item => {
                const product = getProductDetails(item.product_id);
                if (!product) return null;
                return (
                  <div key={item.product_id} className="checkout-summary-item">
                    <div className="checkout-summary-name">
                      {item.quantity}x {product.name}
                    </div>
                    <div className="checkout-summary-price">
                      ${(product.price.amount * item.quantity).toFixed(2)}
                    </div>
                  </div>
                );
              })}
            </div>
            <hr className="summary-divider" />
            <div className="summary-row total">
              <span>Total</span>
              <span>${cartTotal.toFixed(2)}</span>
            </div>
          </div>
        </div>
      </section>

      {/* SUCCESS SECTION */}
      <section className="success-section container animate-fade-in" style={{ display: currentView === 'success' ? 'block' : 'none', marginTop: '120px', minHeight: '60vh', textAlign: 'center' }}>
          <div className="glass-panel" style={{ padding: '60px 20px', maxWidth: '600px', margin: '0 auto' }}>
            <CheckCircle size={80} style={{ color: 'var(--primary)', margin: '0 auto 20px' }} />
            <h2 className="section-title" style={{ fontSize: '2.5rem' }}>Order <span className="text-gradient">Confirmed!</span></h2>
            <p style={{ fontSize: '1.2rem', color: 'var(--text-secondary)', margin: '20px 0' }}>
              Thank you for your eco-friendly purchase. Your order #ECO-{Math.floor(Math.random() * 90000) + 10000} has been successfully placed.
            </p>
            <div className="success-actions" style={{ marginTop: '40px' }}>
              <button className="btn btn-primary" onClick={() => setCurrentView('home')}>
                Continue Shopping
              </button>
            </div>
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
            <a href="/return-policy.html">Return Policy</a>
            <a href="/">Privacy Policy</a>
            <a href="/">Terms of Service</a>
            <a href="/">Contact Us <ExternalLink size={14} style={{ display: 'inline' }} /></a>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
