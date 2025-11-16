$(function(){
  // Footer year
  $('#yearCopy').text(new Date().getFullYear());

  // Newsletter
  function addSubscriber(email){
    const subs = JSON.parse(localStorage.getItem('subs')||'[]');
    if(!subs.includes(email)){ subs.push(email); localStorage.setItem('subs', JSON.stringify(subs)); }
  }
  $('.newsletter-form').on('submit', function(e){
    e.preventDefault();
    const input = $(this).find('input[type=email]')[0];
    if(input.checkValidity()){
      addSubscriber(input.value.trim());
      $(this).get(0).reset();
      alert('Thanks for subscribing!');
    }else{
      e.stopPropagation();
      $(this).addClass('was-validated');
    }
  });

  // Shop (if on shop page)
  if($('#productGrid').length){
    const products=[
      {id:1, name:'Seviyan (1kg)', cat:'seviyan', price:180, img:'https://images.unsplash.com/photo-1618214111128-7fff22507e2e?q=80&w=1200&auto=format&fit=crop'},
      {id:2, name:'Papad (Classic)', cat:'papad', price:110, img:'https://images.unsplash.com/photo-1559620183-50b74609a9ad?q=80&w=1200&auto=format&fit=crop'},
      {id:3, name:'Papad (Masala)', cat:'papad', price:120, img:'https://images.unsplash.com/photo-1559620183-50b74609a9ad?q=80&w=1200&auto=format&fit=crop'},
      {id:4, name:'Mango Pickle (500g)', cat:'pickles', price:220, img:'https://images.unsplash.com/photo-1604908815413-7b2f56c7fdde?q=80&w=1200&auto=format&fit=crop'},
      {id:5, name:'Lemon Pickle (500g)', cat:'pickles', price:210, img:'https://images.unsplash.com/photo-1604908814926-8f7313cfd2e3?q=80&w=1200&auto=format&fit=crop'},
      {id:6, name:'Masala Seviyan (500g)', cat:'seviyan', price:120, img:'https://images.unsplash.com/photo-1618214111128-7fff22507e2e?q=80&w=1200&auto=format&fit=crop'},
      {id:7, name:'Namkeen Mix (400g)', cat:'snacks', price:140, img:'https://images.unsplash.com/photo-1512058564366-18510be2db19?q=80&w=1200&auto=format&fit=crop'}
    ];

    function renderProducts(list){
      const q = ($('#searchInput').val()||'').toLowerCase();
      const cat = $('#categoryFilter').val();
      const filtered = list.filter(p => 
        (cat==='all' || p.cat===cat) &&
        (p.name.toLowerCase().includes(q))
      );
      $('#productGrid').html(filtered.map(p => `
        <div class="col-sm-6 col-lg-4">
          <div class="card h-100 lift">
            <img class="card-img-top" src="${p.img}" alt="${p.name}">
            <div class="card-body d-flex flex-column">
              <h5 class="card-title">${p.name}</h5>
              <div class="mt-auto d-flex justify-content-between align-items-center">
                <span class="fw-semibold">₹${p.price}</span>
                <button class="btn btn-gradient-red btn-sm addToCart" data-id="${p.id}">Add</button>
              </div>
              <div class="small text-muted mt-1 text-uppercase">${p.cat}</div>
            </div>
          </div>
        </div>
      `).join(''));
    }
    renderProducts(products);
    $('#searchInput, #categoryFilter').on('input change', ()=>renderProducts(products));

    // Login
    function isLoggedIn(){ return localStorage.getItem('loggedIn')==='1'; }
    function updateLoginText(){ $('#loginText').text(isLoggedIn() ? 'Logout' : 'Login'); }
    updateLoginText();

    $('#loginBtn').on('click', function(e){
      e.preventDefault();
      if(isLoggedIn()){
        localStorage.removeItem('loggedIn'); updateLoginText(); alert('Logged out.');
      }else{
        new bootstrap.Modal('#loginModal').show();
      }
    });
    $('#loginForm').on('submit', function(e){
      e.preventDefault();
      const form = this;
      if(form.checkValidity()){
        localStorage.setItem('loggedIn','1');
        bootstrap.Modal.getInstance(document.getElementById('loginModal')).hide();
        updateLoginText();
        alert('Logged in!');
      }else{
        e.stopPropagation();
        form.classList.add('was-validated');
      }
    });

    // Cart
    function getCart(){ return JSON.parse(localStorage.getItem('cart')||'[]'); }
    function saveCart(c){ localStorage.setItem('cart', JSON.stringify(c)); updateCartCount(); }
    function updateCartCount(){ $('#cartCount').text(getCart().length); }
    updateCartCount();

    $(document).on('click','.addToCart', function(){
      const id = +$(this).data('id');
      const p = products.find(x=>x.id===id);
      const cart = getCart(); cart.push({...p, qty:1}); saveCart(cart);
      const toast = document.createElement('div');
      toast.className='toast position-fixed bottom-0 end-0 m-3 show';
      toast.innerHTML=`<div class="toast-header"><strong class="me-auto">Added</strong><button class="btn-close" data-bs-dismiss="toast"></button></div><div class="toast-body">${p.name} added to cart.</div>`;
      document.body.appendChild(toast); setTimeout(()=>toast.remove(),2500);
    });

    $('#cartBtn').on('click', function(e){
      e.preventDefault();
      const canvas = new bootstrap.Offcanvas('#cartCanvas'); canvas.show();
      renderCart();
    });
    $('#clearCart').on('click', function(){ saveCart([]); renderCart(); });
    $('#checkoutBtn').on('click', function(){
      if(!isLoggedIn()){ alert('Please login to checkout.'); return; }
      if(getCart().length===0){ alert('Your cart is empty.'); return; }
      alert('Checkout successful (demo)!'); saveCart([]); renderCart();
    });

    function renderCart(){
      const cart = getCart();
      if(!cart.length){ $('#cartItems').html('<div class="text-muted small">Your cart is empty.</div>'); updateCartCount(); return; }
      const total = cart.reduce((s,i)=>s+i.price*i.qty,0);
      $('#cartItems').html(`
        ${cart.map((i,idx)=>`
          <div class="d-flex justify-content-between align-items-center border-bottom py-2">
            <div class="small">${i.name}</div>
            <div class="small">₹${i.price}</div>
          </div>`).join('')}
        <div class="d-flex justify-content-between fw-semibold pt-2">
          <div>Total</div><div>₹${total}</div>
        </div>
      `);
      updateCartCount();
    }
  }

  // Comments (blog single) — stored locally
  if($('#commentForm').length){
    function loadComments(){
      const list = JSON.parse(localStorage.getItem('comments')||'[]');
      $('#comments').html(list.map(c=>`
        <div class="border rounded-3 p-3 mb-2">
          <div class="fw-semibold">${c.name}</div>
          <div class="small text-muted">${new Date(c.ts).toLocaleString()}</div>
          <div class="mt-1">${$('<div>').text(c.msg).html()}</div>
        </div>
      `).join(''));
    }
    loadComments();
    $('#commentForm').on('submit', function(e){
      e.preventDefault();
      const form=this;
      if(form.checkValidity()){
        const list = JSON.parse(localStorage.getItem('comments')||'[]');
        list.unshift({name:$('#cName').val(), msg:$('#cMsg').val(), ts:Date.now()});
        localStorage.setItem('comments', JSON.stringify(list));
        form.reset(); loadComments();
      }else{
        e.stopPropagation(); form.classList.add('was-validated');
      }
    });
  }

  // Admin demo pulls subscribers & comments
  if($('#subsList').length){
    const subs = JSON.parse(localStorage.getItem('subs')||'[]');
    $('#subsCount').text(subs.length);
    $('#subsList').html(subs.length ? '<ul>'+subs.map(s=>`<li>${s}</li>`).join('')+'</ul>' : '<div class="text-muted">No subscribers yet.</div>');
    const comments = JSON.parse(localStorage.getItem('comments')||'[]');
    $('#adminComments').html(comments.length ? comments.map(c=>`<div class="border rounded-3 p-2 mb-2"><b>${c.name}</b><br><span class="small text-muted">${new Date(c.ts).toLocaleString()}</span><div>${$('<div>').text(c.msg).html()}</div></div>`).join('') : '<div class="text-muted">No comments yet.</div>');
  }
});
