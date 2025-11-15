# 📚 BookLoop — A React & Firebase Textbook Reselling Platform  
### *Software Engineering Project*

🔗 **Live Deployment:** [[https://your-deployment-link-here.com](https://bookresellingplatform.vercel.app/)](#)  

---

## 🎯 Overview

**BookLoop** is a high-fidelity web application built using **React** and **Firebase**, designed as a proof-of-concept platform for reselling school textbooks. Unlike simple peer-to-peer marketplaces, BookLoop integrates **local vendors** directly into the system — creating a unified, trusted, and efficient ecosystem for students, parents, and shops.

---

## 🚀 Core Features

### 🔐 Secure Authentication
- Full Signup, Login, Logout flows  
- All routes protected using Auth Context  
- Powered by **Firebase Auth**

### 👥 P2P Marketplace
- Students can **list used books for sale**
- Public marketplace for browsing and buying books

### 🏪 B2B Vendor Integration
- Students can directly **sell to vetted vendors** at a standardized offer
- Vendors receive offers immediately

### 📊 Vendor Dashboard
- A dedicated (demo) dashboard for vendors  
- View student offers  
- Accept/complete transactions

### ⚙️ Dynamic Pricing Engine
Simulates SRS-style price automation:
- Calculates **P2P Price** (e.g., 50% of MRP)
- Calculates **Vendor Offer** (e.g., 25% of MRP)
- Based on **book condition** and **MRP**

### 🔥 Real-time Firestore Database
- Listings are stored in `publicListings` and `privateListings`
- Vendor offers stored in `vendorOffers`
- Instant updates across UI

### 📝 Listing Management
- Add your listings  
- Delete them instantly (removes from both private + public collections)

### 🌐 API Integration (OpenLibrary)
- Fetch book **title**, **author**, **cover**, **ratings** using ISBN  
- Uses OpenLibrary API (proxied via `vite.config.js`)

---

## 💻 Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | React (Hooks, Context API) |
| Backend (BaaS) | Firebase |
| Auth | Firebase Authentication |
| Database | Cloud Firestore |
| Routing | React Router DOM |
| Build Tool | Vite |
| Styling | Custom CSS + Font Awesome |
| External API | OpenLibrary.org |

---

## 🧪 Guided Demo (Walkthrough)

### 🔑 1. Authentication Flow (Login & Signup)

1. Start app using:  
   ```sh
   npm run dev
