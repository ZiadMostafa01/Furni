(function () {
  var sessionUser = localStorage.getItem('furniUser');
  var isAdmin = sessionUser === 'admin';
  var savedUsers = JSON.parse(localStorage.getItem('furniUsers') || '[]');
  var currentUser = isAdmin ? { name: 'Admin', email: 'admin@gmail.com' } : savedUsers.find(function (user) { return user.email === sessionUser; });
  document.querySelectorAll('.profile-link').forEach(function (link) {
    if (currentUser) {
      var displayName = isAdmin ? 'Admin' : currentUser.name;
      var displayEmail = currentUser.email;
      link.href = '#';
      link.classList.add('profile-link-logged-in');
      link.removeAttribute('aria-label');
      link.innerHTML = '<img src="images/user.svg" alt=""><span class="profile-name"></span>';
      link.querySelector('.profile-name').textContent = displayName;
      link.setAttribute('aria-haspopup', 'true');
      link.setAttribute('aria-expanded', 'false');
      var menu = document.createElement('div');
      menu.className = 'profile-dropdown';
      menu.hidden = true;
      menu.innerHTML = '<div class="profile-dropdown-user"><span class="profile-avatar"><img src="images/user.svg" alt=""></span><span><strong class="profile-dropdown-name"></strong><small class="profile-dropdown-email"></small></span></div><div class="profile-dropdown-status"><span class="profile-status-dot"></span> Signed in</div><div class="profile-dropdown-divider"></div><button class="profile-logout" type="button"><i class="fa-solid fa-arrow-right-from-bracket" aria-hidden="true"></i> Log out</button>';
      menu.querySelector('.profile-dropdown-name').textContent = displayName;
      menu.querySelector('.profile-dropdown-email').textContent = displayEmail;
      link.parentElement.classList.add('profile-menu-host');
      link.parentElement.appendChild(menu);

      link.addEventListener('click', function (event) {
        event.preventDefault();
        var opening = menu.hidden;
        menu.hidden = !opening;
        link.setAttribute('aria-expanded', String(opening));
      });
      menu.querySelector('.profile-logout').addEventListener('click', function () {
        localStorage.removeItem('furniUser');
        window.location.href = 'index.html';
      });
      document.addEventListener('click', function (event) {
        if (!link.parentElement.contains(event.target)) {
          menu.hidden = true;
          link.setAttribute('aria-expanded', 'false');
        }
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape') {
          menu.hidden = true;
          link.setAttribute('aria-expanded', 'false');
        }
      });
    } else {
      link.href = 'auth.html';
    }
  });

  function readCart() {
    try { return JSON.parse(localStorage.getItem('furniCartItems') || '[]'); }
    catch (error) { return []; }
  }

  function updateCartBadge() {
    var itemCount = readCart().reduce(function (total, item) { return total + (Number(item.quantity) || 0); }, 0);
    document.querySelectorAll('.custom-navbar-cta a[href="cart.html"]').forEach(function (link) {
      var badge = link.querySelector('.cart-count');
      if (!badge) {
        badge = document.createElement('span');
        badge.className = 'cart-count';
        link.appendChild(badge);
      }
      badge.textContent = itemCount > 99 ? '99+' : String(itemCount);
      badge.hidden = itemCount === 0;
      link.setAttribute('aria-label', itemCount ? 'Cart, ' + itemCount + ' items' : 'Cart');
    });
  }

  updateCartBadge();
  window.addEventListener('storage', updateCartBadge);
  window.addEventListener('furniCartUpdated', updateCartBadge);
  document.addEventListener('click', function (event) {
    var addButton = event.target.closest('.product-item .icon-cross');
    if (!addButton) return;

    event.preventDefault();
    event.stopPropagation();
    var product = addButton.closest('.product-item');
    if (!product) return;
    var name = product.querySelector('.product-title');
    var price = product.querySelector('.product-price');
    var image = product.querySelector('.product-thumbnail');
    var productName = name ? name.textContent.trim() : 'Furniture item';
    var imagePath = image ? image.getAttribute('src') : '';
    var productPrice = price ? price.textContent.trim() : '';
    var cart = readCart();
    var existing = cart.find(function (item) { return item.name === productName && item.image === imagePath && item.price === productPrice; });
    if (existing) existing.quantity += 1;
    else cart.push({ name: productName, image: imagePath, price: productPrice, quantity: 1 });
    localStorage.setItem('furniCartItems', JSON.stringify(cart));
    updateCartBadge();
    window.dispatchEvent(new Event('furniCartUpdated'));
  });

  var loginForm = document.getElementById('login-form');
  if (!loginForm) return;

  var registerForm = document.getElementById('register-form');
  var tabs = document.querySelectorAll('[data-auth-mode]');
  var title = document.getElementById('auth-title');
  var subtitle = document.getElementById('auth-subtitle');

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var isLogin = tab.dataset.authMode === 'login';
      loginForm.hidden = !isLogin;
      registerForm.hidden = isLogin;
      tabs.forEach(function (item) {
        var selected = item === tab;
        item.classList.toggle('active', selected);
        item.setAttribute('aria-selected', String(selected));
      });
      title.textContent = isLogin ? 'Welcome back' : 'Create your account';
      subtitle.textContent = isLogin ? 'Sign in to continue to your account.' : 'Join us and make room for good living.';
    });
  });

  loginForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var email = document.getElementById('login-email').value.trim().toLowerCase();
    var password = document.getElementById('login-password').value;
    var message = document.getElementById('login-message');
    var registeredUsers = JSON.parse(localStorage.getItem('furniUsers') || '[]');
    var registeredUser = registeredUsers.find(function (user) {
      return user.email === email && user.password === password;
    });

    if (email === 'admin@gmail.com' && password === '123456') {
      localStorage.setItem('furniUser', 'admin');
      window.location.href = 'index.html';
      return;
    }
    if (registeredUser) {
      localStorage.setItem('furniUser', registeredUser.email);
      window.location.href = 'index.html';
      return;
    }
    message.textContent = 'Email or password is incorrect. Please try again.';
    message.classList.add('is-error');
  });

  registerForm.addEventListener('submit', function (event) {
    event.preventDefault();
    var message = document.getElementById('register-message');
    var name = document.getElementById('register-name').value.trim();
    var email = document.getElementById('register-email').value.trim().toLowerCase();
    var password = document.getElementById('register-password').value;
    var registeredUsers = JSON.parse(localStorage.getItem('furniUsers') || '[]');

    if (registeredUsers.some(function (user) { return user.email === email; }) || email === 'admin@gmail.com') {
      message.textContent = 'An account with this email already exists. Please log in.';
      message.classList.add('is-error');
      return;
    }

    registeredUsers.push({ name: name, email: email, password: password });
    localStorage.setItem('furniUsers', JSON.stringify(registeredUsers));
    registerForm.reset();
    document.querySelector('[data-auth-mode="login"]').click();
    document.getElementById('login-email').value = email;
    document.getElementById('login-password').focus();

    var toast = document.createElement('div');
    toast.className = 'auth-toast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.innerHTML = '<span class="auth-toast-icon"><i class="fa-solid fa-check" aria-hidden="true"></i></span><span><strong>Account created successfully!</strong><small>You can now log in with your new account.</small></span><button class="auth-toast-close" type="button" aria-label="Dismiss notification">&times;</button>';
    document.body.appendChild(toast);
    requestAnimationFrame(function () { toast.classList.add('is-visible'); });
    toast.querySelector('.auth-toast-close').addEventListener('click', function () { toast.remove(); });
    window.setTimeout(function () { toast.remove(); }, 5000);
  });
})();
