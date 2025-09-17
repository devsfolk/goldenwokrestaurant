# Golden Wok - Chinese & Thai Restaurant

This is a fast, lightweight, mobile-first single-page website for Golden Wok restaurant built with vanilla HTML, CSS, and JavaScript.

## Project Structure

- `index.html` - Main HTML file
- `styles.css` - Stylesheet
- `app.js` - JavaScript functionality
- `/assets/` - Images, logo, favicon
- `README.md` - Project documentation

## Features

- Mobile-first responsive design
- Dark Red + Gold accent theme
- Cart with WhatsApp checkout integration
- LocalStorage persistence
- SEO optimized

## Cart & Checkout Functionality

The cart system is implemented in `app.js` with the following features:

- Add items to cart with "Add to Cart" buttons
- Cart slide-over panel with item listing
- Quantity controls for each item
- Real-time subtotal calculation
- Cart persistence using localStorage
- Checkout form with validation
- WhatsApp order generation with image thumbnails

### How It Works

1. Customers browse the menu and add items to their cart
2. The cart icon badge updates to show the number of items
3. Customers can open the cart slide-over to review items
4. Quantity can be adjusted or items removed
5. When ready, customers proceed to checkout
6. The checkout form requires name, phone, and address
7. On submission, a WhatsApp message is generated with:
   - Order number
   - Itemized list with quantities
   - Product image thumbnails
   - Customer information
8. Customer is redirected to WhatsApp to send the order

## Image Mapping

Product images are mapped in `/assets/image-map.json` to ensure correct thumbnail URLs are used in WhatsApp orders.