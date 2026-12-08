/* Deliciosos Manjares — datos de DEMO compartidos entre la web (index.html) y el panel (admin/).
   Todo vive en localStorage del navegador (clave DM.KEY). No hay base de datos real.
   Contrato:
     DM.load()            -> objeto de datos (o los valores por defecto)
     DM.save(data)        -> guarda y avisa a otras pestañas/páginas
     DM.reset()           -> vuelve a los datos de ejemplo
     DM.onChange(fn)      -> fn(data) cuando cambian los datos (misma pestaña u otra)
     DM.placeOrder(o)     -> crea un pedido, descuenta stock, devuelve el pedido
     DM.addSubscriber(email), DM.addCatering(req)
     DM.isAvailable(item) -> true si está activo y con stock > 0
     DM.bowlSVG(item)     -> ilustración SVG del plato (string)
     DM.money(n)          -> "$12.50"
*/
(function () {
  var KEY = 'dm_demo_v1';

  function d(daysAgo, h, m) {
    var t = new Date(); t.setDate(t.getDate() - daysAgo); t.setHours(h, m || 0, 0, 0); return t.getTime();
  }

  var defaults = {
    version: 1,
    brand: {
      name: 'Deliciosos Manjares',
      tagline: 'Latin bowls, made from scratch',
      phone: '(555) 014-2290',
      email: 'hola@deliciososmanjares.com',
      address: '1200 Main Street, Suite 101',
      city: 'Your City, ST 00000',
      hours: [
        { days: 'Mon – Thu', time: '11:00 AM – 9:00 PM' },
        { days: 'Fri – Sat', time: '11:00 AM – 10:00 PM' },
        { days: 'Sunday', time: '11:00 AM – 8:00 PM' }
      ],
      social: { instagram: '#', tiktok: '#', facebook: '#', x: '#' },
      kidsEatFree: true,
      promo: { active: true, kicker: 'Back by popular demand', title: 'Carne asada is back!', itemId: 'carne-asada' }
    },
    categories: ['Bowls', 'Salads', 'Sides', 'Drinks'],
    menu: [
      { id: 'carne-asada', name: 'Carne Asada', category: 'Bowls', price: 14.95, popular: true, available: true, stock: 40, lowStock: 8,
        desc: 'Grilled flank steak, cilantro-lime rice, black beans, pico, queso fresco and chimichurri.',
        art: { base: '#efe2c4', parts: ['#7a3b22', '#2b2420', '#e8542b', '#f6f0e2'], garnish: '#4f9a3a' } },
      { id: 'el-patron', name: 'El Patrón', category: 'Bowls', price: 13.95, popular: true, available: true, stock: 32, lowStock: 8,
        desc: 'Chipotle chicken, yellow rice, sweet plantains, roasted corn, avocado and crema.',
        art: { base: '#f3cf6a', parts: ['#c0682c', '#f2b33d', '#8cc152', '#f6f0e2'], garnish: '#e8542b' } },
      { id: 'pastor', name: 'Al Pastor', category: 'Bowls', price: 13.5, popular: false, available: true, stock: 26, lowStock: 6,
        desc: 'Achiote pork with grilled pineapple, rice, pinto beans, onion, cilantro and salsa roja.',
        art: { base: '#efe2c4', parts: ['#c4452b', '#f2c94c', '#6b4a2b', '#ffffff'], garnish: '#3d8b37' } },
      { id: 'verde-vegano', name: 'Verde Vegano', category: 'Bowls', price: 12.5, popular: false, available: true, stock: 18, lowStock: 6,
        desc: 'Roasted sweet potato, quinoa, kale, black beans, pickled onion and green tomatillo sauce.',
        art: { base: '#5c9e3f', parts: ['#e88a3a', '#d9c9a3', '#2b2420', '#c2437a'], garnish: '#f2b33d' } },
      { id: 'camaron', name: 'Camarón Cítrico', category: 'Bowls', price: 15.5, popular: true, available: true, stock: 5, lowStock: 6,
        desc: 'Citrus-garlic shrimp, coconut rice, mango salsa, cabbage slaw and jalapeño aioli.',
        art: { base: '#f6f0e2', parts: ['#f08a5d', '#f2b33d', '#b9d98a', '#e8542b'], garnish: '#4f9a3a' } },
      { id: 'cesar-latino', name: 'César Latino', category: 'Salads', price: 11.95, popular: false, available: true, stock: 22, lowStock: 6,
        desc: 'Romaine and kale, cotija, toasted pepitas, tortilla crunch and creamy cilantro dressing.',
        art: { base: '#7bb661', parts: ['#a7d07a', '#f6f0e2', '#d8a24a', '#3d8b37'], garnish: '#f6f0e2' } },
      { id: 'cobb-ranchero', name: 'Cobb Ranchero', category: 'Salads', price: 13.25, popular: false, available: true, stock: 0, lowStock: 6,
        desc: 'Grilled chicken, egg, avocado, bacon, corn, tomato and smoky ranch over mixed greens.',
        art: { base: '#8cc152', parts: ['#f2c94c', '#c4452b', '#6aa84f', '#f6f0e2'], garnish: '#7a3b22' } },
      { id: 'maduros', name: 'Maduros Bowl', category: 'Bowls', price: 11.5, popular: false, available: true, stock: 14, lowStock: 6,
        desc: 'Sweet fried plantains, red beans, white rice, avocado, queso fresco and crema.',
        art: { base: '#f6f0e2', parts: ['#e0902f', '#8a2f2a', '#8cc152', '#ffffff'], garnish: '#e8542b' } },
      { id: 'chips-guac', name: 'Chips & Guac', category: 'Sides', price: 5.5, popular: false, available: true, stock: 50, lowStock: 10,
        desc: 'House tortilla chips with fresh guacamole.',
        art: { base: '#f2c94c', parts: ['#8cc152', '#f2c94c', '#e8542b', '#6aa84f'], garnish: '#f6f0e2' } },
      { id: 'horchata', name: 'Horchata', category: 'Drinks', price: 3.95, popular: false, available: true, stock: 60, lowStock: 12,
        desc: 'Rice, cinnamon and vanilla, made in house daily.',
        art: { base: '#f6f0e2', parts: ['#efe2c4', '#d8b98a', '#f6f0e2', '#c58b4a'], garnish: '#8a5a2b' } }
    ],
    inventory: [
      { id: 'steak', name: 'Flank steak', unit: 'lb', qty: 18, min: 10, cost: 9.8, supplier: 'Prime Meats Co.' },
      { id: 'chicken', name: 'Chicken thigh', unit: 'lb', qty: 34, min: 15, cost: 3.4, supplier: 'Prime Meats Co.' },
      { id: 'pork', name: 'Pork shoulder', unit: 'lb', qty: 12, min: 10, cost: 3.9, supplier: 'Prime Meats Co.' },
      { id: 'shrimp', name: 'Shrimp 21/25', unit: 'lb', qty: 4, min: 8, cost: 11.5, supplier: 'Coast Seafood' },
      { id: 'rice', name: 'Long-grain rice', unit: 'lb', qty: 80, min: 25, cost: 0.9, supplier: 'Restaurant Depot' },
      { id: 'beans', name: 'Black beans', unit: 'lb', qty: 22, min: 15, cost: 1.3, supplier: 'Restaurant Depot' },
      { id: 'avocado', name: 'Avocados', unit: 'case', qty: 2, min: 3, cost: 52, supplier: 'Fresh Farms' },
      { id: 'plantain', name: 'Plantains', unit: 'case', qty: 3, min: 2, cost: 28, supplier: 'Fresh Farms' },
      { id: 'kale', name: 'Kale', unit: 'case', qty: 1, min: 2, cost: 31, supplier: 'Fresh Farms' },
      { id: 'tortilla', name: 'Corn tortillas', unit: 'pack', qty: 40, min: 20, cost: 2.2, supplier: 'La Molienda' },
      { id: 'cups', name: 'Bowls 32oz (to-go)', unit: 'sleeve', qty: 9, min: 6, cost: 14, supplier: 'PackPro' }
    ],
    orders: [
      { id: 'DM-1042', createdAt: d(0, 12, 14), customer: 'Ana R.', phone: '(555) 210-3344', type: 'Pickup', status: 'preparing',
        items: [{ id: 'carne-asada', name: 'Carne Asada', qty: 2, price: 14.95 }, { id: 'horchata', name: 'Horchata', qty: 2, price: 3.95 }], note: 'Extra salsa' },
      { id: 'DM-1041', createdAt: d(0, 11, 52), customer: 'Mike T.', phone: '(555) 880-1200', type: 'Delivery', status: 'new',
        items: [{ id: 'el-patron', name: 'El Patrón', qty: 1, price: 13.95 }, { id: 'chips-guac', name: 'Chips & Guac', qty: 1, price: 5.5 }], note: '' },
      { id: 'DM-1040', createdAt: d(0, 11, 20), customer: 'Lucía M.', phone: '(555) 442-9001', type: 'Pickup', status: 'ready',
        items: [{ id: 'verde-vegano', name: 'Verde Vegano', qty: 1, price: 12.5 }], note: 'No onion' },
      { id: 'DM-1039', createdAt: d(1, 19, 5), customer: 'James P.', phone: '(555) 333-1188', type: 'Delivery', status: 'completed',
        items: [{ id: 'camaron', name: 'Camarón Cítrico', qty: 2, price: 15.5 }], note: '' },
      { id: 'DM-1038', createdAt: d(1, 13, 40), customer: 'Sofía G.', phone: '(555) 700-4521', type: 'Pickup', status: 'completed',
        items: [{ id: 'pastor', name: 'Al Pastor', qty: 3, price: 13.5 }, { id: 'horchata', name: 'Horchata', qty: 3, price: 3.95 }], note: '' },
      { id: 'DM-1037', createdAt: d(2, 18, 15), customer: 'Daniel K.', phone: '(555) 600-7781', type: 'Pickup', status: 'completed',
        items: [{ id: 'maduros', name: 'Maduros Bowl', qty: 1, price: 11.5 }], note: '' },
      { id: 'DM-1036', createdAt: d(3, 12, 30), customer: 'Office Lunch', phone: '(555) 101-2020', type: 'Catering', status: 'completed',
        items: [{ id: 'carne-asada', name: 'Carne Asada', qty: 8, price: 14.95 }, { id: 'el-patron', name: 'El Patrón', qty: 8, price: 13.95 }], note: '' },
      { id: 'DM-1035', createdAt: d(4, 20, 10), customer: 'Rosa V.', phone: '(555) 909-1212', type: 'Delivery', status: 'cancelled',
        items: [{ id: 'cesar-latino', name: 'César Latino', qty: 1, price: 11.95 }], note: '' }
    ],
    subscribers: [
      { email: 'ana.r@example.com', createdAt: d(1, 10) },
      { email: 'mike.t@example.com', createdAt: d(3, 16) },
      { email: 'lucia.m@example.com', createdAt: d(6, 9) }
    ],
    catering: [
      { id: 'CT-12', createdAt: d(1, 15, 20), name: 'Karen L.', email: 'karen@example.com', phone: '(555) 404-1000', date: '', guests: 40, note: 'Office lunch, mostly bowls', status: 'new' }
    ]
  };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  var listeners = [];
  var DM = {
    KEY: KEY,
    defaults: defaults,
    load: function () {
      try {
        var raw = localStorage.getItem(KEY);
        if (raw) { var data = JSON.parse(raw); if (data && data.version === 1) return data; }
      } catch (e) {}
      return clone(defaults);
    },
    save: function (data) {
      try { localStorage.setItem(KEY, JSON.stringify(data)); } catch (e) {}
      listeners.forEach(function (fn) { try { fn(data); } catch (e) {} });
      return data;
    },
    reset: function () {
      try { localStorage.removeItem(KEY); } catch (e) {}
      var data = clone(defaults);
      listeners.forEach(function (fn) { try { fn(data); } catch (e) {} });
      return data;
    },
    onChange: function (fn) { listeners.push(fn); },
    isAvailable: function (item) { return !!item && item.available !== false && item.stock > 0; },
    money: function (n) { return '$' + (Math.round(n * 100) / 100).toFixed(2); },
    orderTotal: function (o) { return o.items.reduce(function (s, i) { return s + i.qty * i.price; }, 0); },
    placeOrder: function (order) {
      var data = DM.load();
      var max = data.orders.reduce(function (m, o) { var n = parseInt(String(o.id).replace(/\D/g, ''), 10) || 0; return Math.max(m, n); }, 1000);
      var o = {
        id: 'DM-' + (max + 1), createdAt: Date.now(), customer: order.customer || 'Guest', phone: order.phone || '',
        type: order.type || 'Pickup', status: 'new', items: order.items || [], note: order.note || ''
      };
      o.items.forEach(function (li) {
        var m = data.menu.find(function (x) { return x.id === li.id; });
        if (m) m.stock = Math.max(0, m.stock - li.qty);
      });
      data.orders.unshift(o);
      DM.save(data);
      return o;
    },
    addSubscriber: function (email) {
      var data = DM.load();
      if (!data.subscribers.some(function (s) { return s.email === email; })) data.subscribers.unshift({ email: email, createdAt: Date.now() });
      DM.save(data);
    },
    addCatering: function (req) {
      var data = DM.load();
      req.id = 'CT-' + (data.catering.length + 12 + 1); req.createdAt = Date.now(); req.status = 'new';
      data.catering.unshift(req); DM.save(data); return req;
    },
    /* Ilustración de un bowl visto desde arriba, generada a partir de item.art */
    bowlSVG: function (item) {
      var a = (item && item.art) || defaults.menu[0].art;
      var seed = 0, s = String(item && item.id || 'x');
      for (var i = 0; i < s.length; i++) seed = (seed * 31 + s.charCodeAt(i)) >>> 0;
      function rnd() { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }
      var cx = 100, cy = 100, r = 66, parts = a.parts, n = parts.length, out = '';
      var start = rnd() * Math.PI * 2;
      for (var k = 0; k < n; k++) {
        var a0 = start + k * (Math.PI * 2 / n), a1 = a0 + Math.PI * 2 / n;
        var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1);
        out += '<path d="M' + cx + ' ' + cy + 'L' + x0.toFixed(1) + ' ' + y0.toFixed(1) + 'A' + r + ' ' + r + ' 0 0 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'Z" fill="' + parts[k] + '"/>';
        for (var j = 0; j < 7; j++) {
          var aa = a0 + rnd() * (a1 - a0), rr = 14 + rnd() * (r - 22);
          var px = cx + rr * Math.cos(aa), py = cy + rr * Math.sin(aa), sz = 3 + rnd() * 6;
          out += '<ellipse cx="' + px.toFixed(1) + '" cy="' + py.toFixed(1) + '" rx="' + sz.toFixed(1) + '" ry="' + (sz * 0.7).toFixed(1) + '" transform="rotate(' + Math.round(rnd() * 180) + ' ' + px.toFixed(1) + ' ' + py.toFixed(1) + ')" fill="rgba(0,0,0,.14)"/>';
        }
      }
      var g = '';
      for (var q = 0; q < 9; q++) {
        var ga = rnd() * Math.PI * 2, gr = rnd() * 22, gx = cx + gr * Math.cos(ga), gy = cy + gr * Math.sin(ga);
        g += '<path d="M' + gx.toFixed(1) + ' ' + gy.toFixed(1) + 'q5 -8 10 0q-5 6 -10 0z" fill="' + a.garnish + '" transform="rotate(' + Math.round(rnd() * 360) + ' ' + gx.toFixed(1) + ' ' + gy.toFixed(1) + ')"/>';
      }
      return '<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + (item ? String(item.name).replace(/[<>"&]/g, '') : 'Bowl') + '">' +
        '<ellipse cx="104" cy="110" rx="92" ry="90" fill="rgba(0,0,0,.18)"/>' +
        '<circle cx="100" cy="100" r="90" fill="#fffaf0"/><circle cx="100" cy="100" r="90" fill="none" stroke="rgba(0,0,0,.08)" stroke-width="2"/>' +
        '<circle cx="100" cy="100" r="76" fill="' + a.base + '"/>' + out +
        '<circle cx="100" cy="100" r="66" fill="none" stroke="rgba(0,0,0,.10)" stroke-width="3"/>' + g +
        '<path d="M40 52a78 78 0 0 1 60-34" fill="none" stroke="rgba(255,255,255,.7)" stroke-width="5" stroke-linecap="round"/></svg>';
    }
  };

  window.addEventListener('storage', function (e) {
    if (e.key === KEY) { var data = DM.load(); listeners.forEach(function (fn) { try { fn(data); } catch (er) {} }); }
  });

  window.DM = DM;
})();
