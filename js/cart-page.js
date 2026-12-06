(function () {
  var body = document.getElementById('cart-items-body');
  if (!body) return;

  var subtotalElement = document.getElementById('cart-subtotal');
  var totalElement = document.getElementById('cart-total');

  function getCart() {
    try { return JSON.parse(localStorage.getItem('furniCartItems') || '[]'); }
    catch (error) { return []; }
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[character];
    });
  }

  function priceNumber(value) {
    return Number(String(value).replace(/[^0-9.-]/g, '')) || 0;
  }

  function money(value) {
    return '$' + value.toFixed(2);
  }

  function renderCart() {
    var cart = getCart();
    if (!cart.length) {
      body.innerHTML = '<tr><td colspan="6" class="cart-empty">Your cart is empty. <a href="shop.html">Continue shopping</a></td></tr>';
    } else {
      body.innerHTML = cart.map(function (item, index) {
        var price = priceNumber(item.price);
        var quantity = Math.max(1, Number(item.quantity) || 1);
        return '<tr data-cart-index="' + index + '">' +
          '<td class="product-thumbnail"><img src="' + escapeHtml(item.image || 'images/product-1.png') + '" alt="' + escapeHtml(item.name) + '" class="img-fluid"></td>' +
          '<td class="product-name"><h2 class="h5 text-black">' + escapeHtml(item.name) + '</h2></td>' +
          '<td>' + money(price) + '</td>' +
          '<td><div class="input-group mb-3 d-flex align-items-center quantity-container cart-quantity"><button class="btn btn-outline-black decrease" type="button" aria-label="Decrease quantity">&minus;</button><input type="number" min="1" class="form-control text-center quantity-amount" value="' + quantity + '" aria-label="Quantity for ' + escapeHtml(item.name) + '"><button class="btn btn-outline-black increase" type="button" aria-label="Increase quantity">&plus;</button></div></td>' +
          '<td class="cart-line-total">' + money(price * quantity) + '</td>' +
          '<td><button class="btn btn-black btn-sm cart-remove" type="button" aria-label="Remove ' + escapeHtml(item.name) + '"><i class="fa-solid fa-xmark" aria-hidden="true"></i></button></td>' +
          '</tr>';
      }).join('');
    }

    var subtotal = cart.reduce(function (sum, item) { return sum + priceNumber(item.price) * (Number(item.quantity) || 1); }, 0);
    subtotalElement.textContent = money(subtotal);
    totalElement.textContent = money(subtotal);
  }

  function saveCart(cart) {
    localStorage.setItem('furniCartItems', JSON.stringify(cart));
    renderCart();
    window.dispatchEvent(new Event('furniCartUpdated'));
  }

  body.addEventListener('click', function (event) {
    var button = event.target.closest('button');
    var row = event.target.closest('tr[data-cart-index]');
    if (!button || !row) return;
    var index = Number(row.dataset.cartIndex);
    var cart = getCart();
    if (!cart[index]) return;

    if (button.classList.contains('cart-remove')) {
      cart.splice(index, 1);
    } else if (button.classList.contains('increase')) {
      cart[index].quantity = (Number(cart[index].quantity) || 1) + 1;
    } else if (button.classList.contains('decrease')) {
      cart[index].quantity = Math.max(1, (Number(cart[index].quantity) || 1) - 1);
    } else {
      return;
    }
    saveCart(cart);
  });

  body.addEventListener('change', function (event) {
    if (!event.target.matches('.quantity-amount')) return;
    var row = event.target.closest('tr[data-cart-index]');
    if (!row) return;
    var cart = getCart();
    var index = Number(row.dataset.cartIndex);
    if (!cart[index]) return;
    cart[index].quantity = Math.max(1, parseInt(event.target.value, 10) || 1);
    saveCart(cart);
  });

  window.addEventListener('storage', renderCart);
  window.addEventListener('furniCartUpdated', renderCart);
  renderCart();
})();
