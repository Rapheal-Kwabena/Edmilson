/**
 * EDMILSON GRAPHIC & PHOTOGRAPHY
 * Cart Management Logic
 */

function getCart() {
    return JSON.parse(localStorage.getItem('edmilson_cart') || '[]');
}

function saveCart(cart) {
    localStorage.setItem('edmilson_cart', JSON.stringify(cart));
    updateCartCount();
}

async function addToCart(productId, name, price, image) {
    const cart = getCart();
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
        saveCart(cart);
        alert(`${existingItem.name} quantity updated!`);
    } else {
        // If details aren't provided, fetch them from the product list
        if (!name || !price || !image) {
            const products = await getProducts();
            const product = products.find(p => p.id === productId);
            if (product) {
                name = product.name;
                price = product.price;
                image = product.image;
            } else {
                alert("Error: Product not found.");
                return;
            }
        }
        
        cart.push({
            id: productId,
            name: name,
            price: price,
            image: image,
            quantity: 1
        });
        saveCart(cart);
        alert(`${name} added to cart!`);
    }
}

function removeFromCart(productId) {
    let cart = getCart();
    cart = cart.filter(item => item.id !== productId);
    saveCart(cart);
    renderCart(); // If on cart page
}

function updateQuantity(productId, delta) {
    const cart = getCart();
    const item = cart.find(item => item.id === productId);
    if (item) {
        item.quantity += delta;
        if (item.quantity <= 0) {
            removeFromCart(productId);
            return;
        }
        saveCart(cart);
        renderCart(); // If on cart page
    }
}

function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    const countElements = document.querySelectorAll('.nav-cta');
    countElements.forEach(el => {
        // Find the text node or create it
        const icon = el.querySelector('i');
        el.innerHTML = '';
        if (icon) el.appendChild(icon);
        el.appendChild(document.createTextNode(` Cart (${count})`));
    });
}

// Run on load
document.addEventListener('DOMContentLoaded', updateCartCount);
