/**
 * EDMILSON GRAPHIC & PHOTOGRAPHY
 * Product Data & Management Logic (API Integrated)
 */

const API_BASE = "http://localhost:8000";

async function getProducts() {
    try {
        const response = await fetch(`${API_BASE}/products`);
        if (!response.ok) throw new Error('Failed to fetch products');
        return await response.json();
    } catch (error) {
        console.error("API Error:", error);
        // Fallback to localStorage if API is down
        return JSON.parse(localStorage.getItem('edmilson_products') || '[]');
    }
}

async function updateProductPrice(id, newPrice) {
    try {
        const formData = new FormData();
        formData.append('id', id);
        formData.append('price', newPrice);
        
        const response = await fetch(`${API_BASE}/products/update`, {
            method: 'POST',
            body: formData
        });
        return response.ok;
    } catch (error) {
        console.error("API Error:", error);
        return false;
    }
}

async function updateProductImage(id, imageUrl) {
    try {
        const formData = new FormData();
        formData.append('id', id);
        formData.append('image_url', imageUrl);
        
        const response = await fetch(`${API_BASE}/products/update-image`, {
            method: 'POST',
            body: formData
        });
        return response.ok;
    } catch (error) {
        console.error("API Error:", error);
        return false;
    }
}

async function placeOrder(orderData) {
    try {
        const newOrder = {
            id: 'ORD-' + Date.now(),
            date: new Date().toISOString(),
            status: 'Pending',
            ...orderData
        };
        const response = await fetch(`${API_BASE}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(newOrder)
        });
        if (response.ok) return newOrder.id;
        throw new Error('Failed to place order');
    } catch (error) {
        console.error("API Error:", error);
        return null;
    }
}

async function getOrders() {
    try {
        const response = await fetch(`${API_BASE}/orders`);
        return await response.json();
    } catch (error) {
        console.error("API Error:", error);
        return [];
    }
}

async function uploadImage(file) {
    try {
        const formData = new FormData();
        formData.append('file', file);
        const response = await fetch(`${API_BASE}/upload`, {
            method: 'POST',
            body: formData
        });
        const result = await response.json();
        return result.url; // Returns the URL to be stored in DB
    } catch (error) {
        console.error("Upload Error:", error);
        return null;
    }
}
