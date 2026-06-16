import puppeteer from 'puppeteer';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function prerender() {
  console.log('Starting prerender...');
  const app = express();
  app.use(express.static(path.join(__dirname, 'dist')));
  
  const server = app.listen(3000, async () => {
    try {
      console.log('Server running on 3000, launching puppeteer...');
      const browser = await puppeteer.launch({ headless: 'new' });
      const page = await browser.newPage();
      
      console.log('Navigating to http://localhost:3000...');
      await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
      
      console.log('Fetching rendered HTML...');
      let html = await page.content();
      
      console.log('Injecting JSON-LD for AI Agents...');
      const jsonLd = {
        "@context": "https://schema.org/",
        "@type": "WebSite",
        "name": "EcoXMart",
        "url": "https://ecoxmart.tech/",
        "potentialAction": {
          "@type": "SearchAction",
          "target": "https://ecoxmart.tech/search?q={search_term_string}",
          "query-input": "required name=search_term_string"
        },
        "hasPart": [
          {
            "@type": "Product",
            "name": "Biodegradable Phone Case",
            "description": "Protect your phone and the planet with this 100% compostable case made from plant-based materials.",
            "image": "https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            "sku": "prod_1",
            "offers": {
              "@type": "Offer",
              "priceCurrency": "USD",
              "price": "29.99",
              "availability": "https://schema.org/InStock",
              "url": "https://ecoxmart.tech/"
            },
            "aggregateRating": {
              "@type": "AggregateRating",
              "ratingValue": "4.8",
              "reviewCount": "124"
            },
            "review": [
              {
                "@type": "Review",
                "author": { "@type": "Person", "name": "Alice W." },
                "datePublished": "2026-05-12",
                "description": "Love how it feels and knowing it's compostable!",
                "reviewRating": {
                  "@type": "Rating",
                  "bestRating": "5",
                  "ratingValue": "5",
                  "worstRating": "1"
                }
              }
            ]
          },
          {
            "@type": "Product",
            "name": "Solar-Powered Smart Watch",
            "description": "An eco-friendly smartwatch powered entirely by the sun. Monitor your health, stay connected, and reduce your carbon footprint.",
            "image": "https://images.unsplash.com/photo-1523275335684-37898b6baf30?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            "sku": "prod_2",
            "offers": {
              "@type": "Offer",
              "priceCurrency": "USD",
              "price": "199.99",
              "availability": "https://schema.org/InStock",
              "url": "https://ecoxmart.tech/"
            },
            "aggregateRating": {
              "@type": "AggregateRating",
              "ratingValue": "4.9",
              "reviewCount": "89"
            },
            "review": [
              {
                "@type": "Review",
                "author": { "@type": "Person", "name": "Bob S." },
                "datePublished": "2026-06-01",
                "description": "Never need to charge it manually, incredible design.",
                "reviewRating": {
                  "@type": "Rating",
                  "bestRating": "5",
                  "ratingValue": "5",
                  "worstRating": "1"
                }
              }
            ]
          },
          {
            "@type": "Product",
            "name": "Recycled Ocean Plastic Laptop Sleeve",
            "description": "Sleek and durable laptop sleeve crafted entirely from upcycled ocean plastics.",
            "image": "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            "sku": "prod-eco-003",
            "offers": {
              "@type": "Offer",
              "priceCurrency": "USD",
              "price": "45.00",
              "availability": "https://schema.org/InStock",
              "url": "https://ecoxmart.tech/"
            }
          },
          {
            "@type": "Product",
            "name": "Smart Bamboo Keyboard",
            "description": "A wireless keyboard made from sustainably sourced bamboo. Features a natural typing experience with eco-conscious design.",
            "image": "https://images.unsplash.com/photo-1595225476474-87563907a212?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            "sku": "prod-eco-004",
            "offers": {
              "@type": "Offer",
              "priceCurrency": "USD",
              "price": "85.50",
              "availability": "https://schema.org/InStock",
              "url": "https://ecoxmart.tech/"
            }
          },
          {
            "@type": "Product",
            "name": "Bamboo Reusable Mouse Pad",
            "description": "A sustainable, ultra-smooth bamboo mouse pad. Note: Minimal pricing applied for checkout testing purposes.",
            "image": "https://images.unsplash.com/photo-1555421689-d68471e189f2?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=80",
            "sku": "prod-eco-005",
            "offers": {
              "@type": "Offer",
              "priceCurrency": "USD",
              "price": "0.50",
              "availability": "https://schema.org/InStock",
              "url": "https://ecoxmart.tech/"
            }
          }
        ]
      };
      
      const scriptTag = `<script type="application/ld+json">\n${JSON.stringify(jsonLd, null, 2)}\n</script>\n</head>`;
      html = html.replace('</head>', scriptTag);

      
      console.log('Saving to dist/index.html...');
      fs.writeFileSync(path.join(__dirname, 'dist', 'index.html'), html);
      
      console.log('Prerender complete!');
      await browser.close();
      server.close();
    } catch (e) {
      console.error('Prerender failed:', e);
      server.close();
      process.exit(1);
    }
  });
}

prerender();
