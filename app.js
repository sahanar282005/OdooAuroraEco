document.addEventListener('DOMContentLoaded', () => {
  const startBtn = document.getElementById('startBtn');
  const onboarding = document.getElementById('onboarding');
  const loginForm = document.getElementById('loginForm');
  const home = document.getElementById('home');

  // Show login on "Get Started"
  startBtn.addEventListener('click', () => {
    onboarding.classList.add('hidden');
    loginForm.classList.remove('hidden');
  });

  const loginBtn = document.getElementById('loginBtn');
  const loginError = document.getElementById('loginError');

  // Login logic
  loginBtn.addEventListener('click', async () => {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;

    const response = await fetch('/api/login/', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-CSRFToken': getCookie('csrftoken')
      },
      body: JSON.stringify({ username, password }),
    });

    if (response.ok) {
      loginForm.classList.add('hidden');
      home.classList.remove('hidden');
      loadProducts();
    } else {
      loginError.classList.remove('hidden');
    }
  });

  // CSRF helper
  function getCookie(name) {
    let cookieValue = null;
    if (document.cookie && document.cookie !== '') {
      const cookies = document.cookie.split(';');
      for (let cookie of cookies) {
        cookie = cookie.trim();
        if (cookie.startsWith(name + '=')) {
          cookieValue = decodeURIComponent(cookie.slice(name.length + 1));
          break;
        }
      }
    }
    return cookieValue;
  }

  // Product CRUD
  const grid = document.getElementById('grid');
  const form = document.getElementById('productForm');
  const titleInput = document.getElementById('productTitle');
  const priceInput = document.getElementById('productPrice');
  const imageInput = document.getElementById('productImage');
  const productIdInput = document.getElementById('productId');

  async function loadProducts() {
    const res = await fetch('/api/products/');
    const products = await res.json();
    grid.innerHTML = '';
    products.forEach(product => {
      const div = document.createElement('div');
      div.className = 'bg-card p-2 rounded-xl flex flex-col items-center';
      div.innerHTML = `
        <img src="${product.image}" class="w-full h-24 object-cover rounded-xl mb-2">
        <h2 class="font-bold text-ink">${product.title}</h2>
        <p class="text-muted">$${product.price}</p>
        <div class="flex gap-2 mt-2">
          <button class="updateBtn bg-green-2 px-2 py-1 rounded text-white">Update</button>
          <button class="deleteBtn bg-red-500 px-2 py-1 rounded text-white">Delete</button>
        </div>
      `;
      // Update
      div.querySelector('.updateBtn').onclick = () => {
        titleInput.value = product.title;
        priceInput.value = product.price;
        productIdInput.value = product.id;
      };
      // Delete
      div.querySelector('.deleteBtn').onclick = async () => {
        await fetch(`/api/products/${product.id}/`, { method: 'DELETE', headers: { 'X-CSRFToken': getCookie('csrftoken') } });
        loadProducts();
      };
      grid.appendChild(div);
    });
  }

  // Add / Update
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const formData = new FormData();
    formData.append('title', titleInput.value);
    formData.append('price', priceInput.value);
    if (imageInput.files[0]) formData.append('image', imageInput.files[0]);

    const id = productIdInput.value;
    const url = id ? `/api/products/${id}/` : '/api/products/';
    const method = id ? 'PUT' : 'POST';

    await fetch(url, { method, headers: { 'X-CSRFToken': getCookie('csrftoken') }, body: formData });
    form.reset();
    productIdInput.value = '';
    loadProducts();
  });
});
