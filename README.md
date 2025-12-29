# Arus Dining - Order Management PWA

A Progressive Web App for restaurant waiters to take orders, manage tables, and generate bills for Arus Dining Indian Restaurant.

## Features

✨ **Order Taking**
- Select from 10 predefined tables
- Browse menu by categories (Breakfast, Starters, Main Course, Breads, Rice & Biryani, Desserts, Beverages)
- Add/remove items with quantity controls
- Real-time basket updates

📋 **Order Management**
- View all active orders by table
- Edit existing orders
- Mark items as delivered
- Generate and print bills

⚙️ **Settings**
- Add new food items
- Edit existing menu items
- Delete items
- Organize by categories with custom pricing

🎨 **Premium Design**
- Dark theme with glassmorphism effects
- Vibrant gradient colors
- Smooth animations and micro-interactions
- Fully responsive mobile-first design

📱 **PWA Features**
- Install on mobile devices
- Offline functionality
- Fast loading with service worker caching

## Setup Instructions

### 1. Firebase Configuration

This app uses Firebase Realtime Database for data synchronization. Follow these steps:

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select existing one
3. Enable **Realtime Database**:
   - Go to Build → Realtime Database
   - Click "Create Database"
   - Start in **test mode** (you can configure security rules later)
4. Get your Firebase configuration:
   - Go to Project Settings (gear icon)
   - Scroll down to "Your apps"
   - Click the web icon (</>)
   - Copy the configuration object

5. Replace the Firebase config in `app.js`:

```javascript
const firebaseConfig = {
    apiKey: "YOUR_API_KEY",
    authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
    databaseURL: "https://YOUR_PROJECT_ID.firebaseio.com",
    projectId: "YOUR_PROJECT_ID",
    storageBucket: "YOUR_PROJECT_ID.appspot.com",
    messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
    appId: "YOUR_APP_ID"
};
```

### 2. Running Locally

You can use any local server. Here are a few options:

**Option 1: Python**
```bash
# Python 3
python -m http.server 8000
```

**Option 2: Node.js (http-server)**
```bash
npx http-server -p 8000
```

**Option 3: VS Code Live Server**
- Install "Live Server" extension
- Right-click `index.html` → "Open with Live Server"

Then open `http://localhost:8000` in your browser.

### 3. Installing as PWA on Mobile

1. Open the app in Chrome/Safari on your mobile device
2. For Android (Chrome):
   - Tap the menu (⋮) → "Add to Home screen"
3. For iOS (Safari):
   - Tap the Share button → "Add to Home Screen"

## Sample Menu

The app comes pre-populated with sample Indian restaurant menu items:

- **Breakfast**: Idli, Dosa, Vada, Poha, Upma, Puri Bhaji
- **Starters**: Paneer Tikka, Manchurian, Gobi 65, Samosa, etc.
- **Main Course**: Paneer Butter Masala, Dal Tadka, Chole, Palak Paneer, etc.
- **Breads**: Naan, Roti, Paratha
- **Rice & Biryani**: Veg/Chicken Biryani, Pulao, Jeera Rice
- **Desserts**: Gulab Jamun, Rasmalai, Kulfi
- **Beverages**: Chai, Coffee, Lassi, Soft Drinks

You can edit, add, or delete items from the Settings tab.

## Usage Guide

### Taking an Order

1. Click "Take Order" button
2. Select a table from the grid
3. Browse menu categories
4. Use +/- buttons to add items to basket
5. Click the floating basket icon to review
6. Click "Confirm Order"

### Managing Orders

1. Go to "Orders" tab
2. View all active orders
3. Options:
   - **Edit**: Modify order items
   - **Delivered**: Mark order as completed
   - **Bill**: Generate and print receipt

### Managing Menu (Settings)

1. Go to "Settings" tab
2. Click "Add Food Item"
3. Enter name, category, and price
4. Save to add to menu
5. Use Edit/Delete buttons to manage existing items

## Technology Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Database**: Firebase Realtime Database
- **PWA**: Service Worker, Web App Manifest
- **Design**: Custom CSS with glassmorphism and gradients

## Browser Support

- Chrome/Edge (recommended)
- Safari
- Firefox
- Any modern mobile browser

## Notes

- The app automatically syncs data across all devices using Firebase
- Orders persist even after page refresh
- Offline functionality available after first load
- Print functionality works best on desktop browsers

---

**Arus Dining** - Making order management delightful! 🍛
