// Nokta Kitabevi — örnek sayfanın kendi etkileşimleri.
// Stylix JS'i (stylix.js) navbar, dropdown, modal, tabs, accordion,
// toast ve offcanvas'ı yönetir; bu dosya yalnızca kitap listesi,
// filtreleme, sepet ve form gibi sayfaya özel işleri yapar.
// Veri tamamen statik bir dizide; veritabanı/API yok.

(function () {
  "use strict";

  var BOOKS = [
    { id: 1, title: "Kışın Son Sayfası", author: "Elif Aydın", category: "roman", categoryLabel: "Roman", price: 189.9, rating: 4.8, pages: 320, cover: 1, description: "Kışın son gününde karşılaşılan bir mektup, iki hayatın kesişmesini anlatıyor. Sıcak, katmanlı bir roman." },
    { id: 2, title: "Sessiz Şehir", author: "Mert Kaya", category: "roman", categoryLabel: "Roman", price: 165.5, rating: 4.6, pages: 288, cover: 2, description: "Bir kasabada geçen, sessizlikle dolu günler ve beklenmedik bir dönüş." },
    { id: 3, title: "Gece Şiirleri", author: "Ayşe Demir", category: "siir", categoryLabel: "Şiir", price: 89.9, rating: 4.9, pages: 112, cover: 3, description: "Geceye dair kısa, yoğun şiirler. Her biri bir pencere kenarında yazılmış." },
    { id: 4, title: "Küçük Avcılar", author: "Zeynep Arslan", category: "cocuk", categoryLabel: "Çocuk", price: 119.9, rating: 4.7, pages: 96, cover: 4, description: "Doğa yürüyüşünde iz süren üç küçük arkadaşın macerası. 6-9 yaş için." },
    { id: 5, title: "Yıldızlararası", author: "Deniz Yılmaz", category: "bilim", categoryLabel: "Bilim", price: 210, rating: 4.5, pages: 410, cover: 1, description: "Uzay yolculuğunun bilimi ve sınırları üzerine, merak uyandıran bir gezi." },
    { id: 6, title: "Rüya Haritası", author: "Elif Aydın", category: "roman", categoryLabel: "Roman", price: 174, rating: 4.4, pages: 304, cover: 2, description: "Rüyalarını not eden bir haritacının, bir gün haritanın gerçek olduğunu keşfi." },
    { id: 7, title: "Denizin Öte Yolu", author: "Can Öztürk", category: "siir", categoryLabel: "Şiir", price: 95, rating: 4.8, pages: 128, cover: 3, description: "Kıyı ve yolculuk temalı şiirler; denizden esen rüzgârın dili." },
    { id: 8, title: "Minik Laboratuvar", author: "Deniz Yılmaz", category: "cocuk", categoryLabel: "Çocuk", price: 129.9, rating: 4.6, pages: 88, cover: 4, description: "Evde güvenli deneylerle bilime ilk adım. 7-11 yaş için." },
    { id: 9, title: "Zamanın Formülü", author: "Can Öztürk", category: "bilim", categoryLabel: "Bilim", price: 225, rating: 4.7, pages: 376, cover: 1, description: "Zaman, ölçüm ve ötesine dair anlaşılır bir anlatım; formüller korkutucu değil." }
  ];

  var PAGE_SIZE = 6;
  var state = { filter: "all", query: "", page: 1 };
  var cart = new Map(); // id -> adet
  var currentModalBookId = null;

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function formatPrice(value) {
    return value.toLocaleString("tr-TR", { style: "currency", currency: "TRY" });
  }

  function filteredBooks() {
    var query = state.query.trim().toLocaleLowerCase("tr-TR");
    return BOOKS.filter(function (book) {
      var byCategory = state.filter === "all" || book.category === state.filter;
      var byQuery = !query ||
        book.title.toLocaleLowerCase("tr-TR").indexOf(query) !== -1 ||
        book.author.toLocaleLowerCase("tr-TR").indexOf(query) !== -1;
      return byCategory && byQuery;
    });
  }

  function renderBooks() {
    var grid = $("#bookGrid");
    var results = filteredBooks();
    var totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;
    var start = (state.page - 1) * PAGE_SIZE;
    var pageBooks = results.slice(start, start + PAGE_SIZE);

    $("#resultCount").textContent = results.length + " kitap";
    $("#emptyState").classList.toggle("d-none", results.length > 0);

    if (!pageBooks.length) {
      grid.innerHTML = "";
      renderPagination(0);
      return;
    }

    grid.innerHTML = pageBooks.map(function (book) {
      return (
        '<article class="col-12 col-md-6 col-lg-4">' +
          '<div class="card card-hover">' +
            '<div class="book-cover cover-' + book.cover + '">' + book.title + "</div>" +
            '<div class="card-body">' +
              '<span class="badge badge-outline-primary mb-2">' + book.categoryLabel + "</span>" +
              '<h3 class="card-title">' + book.title + "</h3>" +
              '<p class="card-subtitle text-muted">' + book.author + "</p>" +
              '<p class="card-text">' + book.description + "</p>" +
              '<p class="text-sm mb-0">★ ' + book.rating.toLocaleString("tr-TR") + " · " + book.pages + " sayfa</p>" +
            "</div>" +
            '<div class="card-footer d-flex justify-content-between align-items-center gap-3">' +
              "<strong>" + formatPrice(book.price) + "</strong>" +
              '<div class="d-flex gap-2">' +
                '<button class="btn btn-outline-primary btn-sm" type="button" data-modal-open="#bookModal" data-book-id="' + book.id + '">Detay</button>' +
                '<button class="btn btn-primary btn-sm" type="button" data-add-to-cart="' + book.id + '">Sepete Ekle</button>' +
              "</div>" +
            "</div>" +
          "</div>" +
        "</article>"
      );
    }).join("");

    renderPagination(totalPages);
  }

  function renderPagination(totalPages) {
    var nav = $("#paginationNav");
    var list = $("#pagination");
    if (totalPages <= 1) {
      nav.classList.add("d-none");
      list.innerHTML = "";
      return;
    }
    nav.classList.remove("d-none");
    var html = "";
    html += '<li class="page-item' + (state.page === 1 ? " disabled" : "") + '">' +
      '<button class="page-link" type="button" data-page="prev">Önceki</button></li>';
    for (var page = 1; page <= totalPages; page++) {
      html += '<li class="page-item' + (page === state.page ? " active" : "") + '">' +
        '<button class="page-link" type="button" data-page="' + page + '">' + page + "</button></li>";
    }
    html += '<li class="page-item' + (state.page === totalPages ? " disabled" : "") + '">' +
      '<button class="page-link" type="button" data-page="next">Sonraki</button></li>';
    list.innerHTML = html;
  }

  function setFilter(filter) {
    state.filter = filter;
    state.page = 1;
    $("#categorySelect").value = filter;
    Array.prototype.forEach.call($("#filterChips").children, function (chip) {
      var active = chip.getAttribute("data-filter") === filter;
      chip.classList.toggle("btn-primary", active);
      chip.classList.toggle("btn-outline-secondary", !active);
    });
    renderBooks();
  }

  function showToast(id, message) {
    var toast = document.getElementById(id);
    if (!toast) return;
    if (message) {
      var body = toast.querySelector(".toast-body");
      if (body) body.textContent = message;
    }
    if (window.Stylix && window.Stylix.showToast) {
      window.Stylix.showToast(toast);
    } else {
      toast.classList.add("show");
    }
  }

  function renderCart() {
    var list = $("#cartItems");
    var total = 0;
    var count = 0;
    var rows = [];
    cart.forEach(function (qty, id) {
      var book = BOOKS.find(function (item) { return item.id === id; });
      if (!book) return;
      total += book.price * qty;
      count += qty;
      rows.push(
        '<li class="list-group-item d-flex justify-content-between align-items-center">' +
          "<span>" + book.title + ' <span class="text-muted text-sm">× ' + qty + "</span></span>" +
          '<span class="d-flex align-items-center gap-3"><strong>' + formatPrice(book.price * qty) + "</strong>" +
          '<button class="btn btn-ghost-secondary btn-sm" type="button" data-remove-from-cart="' + book.id + '" aria-label="' + book.title + ' sepetten çıkar">Çıkar</button></span>' +
        "</li>"
      );
    });
    list.innerHTML = rows.length
      ? rows.join("")
      : '<li class="list-group-item text-muted">Sepet boş.</li>';
    $("#cartTotal").textContent = formatPrice(total);
    $("#cartCount").textContent = String(count);
  }

  function addToCart(id) {
    cart.set(id, (cart.get(id) || 0) + 1);
    renderCart();
    var book = BOOKS.find(function (item) { return item.id === id; });
    showToast("cartToast", '"' + (book ? book.title : "Kitap") + '" sepete eklendi.');
  }

  function openBookModal(id) {
    var book = BOOKS.find(function (item) { return item.id === id; });
    if (!book) return;
    currentModalBookId = id;
    $("#bookModalTitle").textContent = book.title;
    $("#bookModalAuthor").textContent = book.author + " · " + book.categoryLabel + " · ★ " + book.rating.toLocaleString("tr-TR");
    $("#bookModalDescription").textContent = book.description;
    $("#bookModalPages").textContent = book.pages + " sayfa";
    $("#bookModalPrice").textContent = formatPrice(book.price);
  }

  document.addEventListener("click", function (event) {
    var filterEl = event.target.closest("[data-filter]");
    if (filterEl) {
      setFilter(filterEl.getAttribute("data-filter"));
      return;
    }

    var addEl = event.target.closest("[data-add-to-cart]");
    if (addEl) {
      addToCart(parseInt(addEl.getAttribute("data-add-to-cart"), 10));
      return;
    }

    var removeEl = event.target.closest("[data-remove-from-cart]");
    if (removeEl) {
      cart.delete(parseInt(removeEl.getAttribute("data-remove-from-cart"), 10));
      renderCart();
      return;
    }

    var pageEl = event.target.closest("[data-page]");
    if (pageEl) {
      var value = pageEl.getAttribute("data-page");
      if (value === "prev") state.page = Math.max(1, state.page - 1);
      else if (value === "next") state.page += 1;
      else state.page = parseInt(value, 10);
      renderBooks();
      $("#kitaplar").scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }

    var detailEl = event.target.closest("[data-modal-open][data-book-id]");
    if (detailEl) {
      openBookModal(parseInt(detailEl.getAttribute("data-book-id"), 10));
    }
  });

  $("#bookModalAdd").addEventListener("click", function () {
    if (currentModalBookId) addToCart(currentModalBookId);
    if (window.Stylix && window.Stylix.closeModal) window.Stylix.closeModal();
  });

  $("#checkoutButton").addEventListener("click", function () {
    if (!cart.size) {
      showToast("cartToast", "Sepet boş; önce bir kitap ekle.");
      return;
    }
    cart.clear();
    renderCart();
    showToast("cartToast", "Siparişin alındı. Teşekkürler!");
    if (window.Stylix && window.Stylix.closeOffcanvas) window.Stylix.closeOffcanvas();
  });

  $("#clearCartButton").addEventListener("click", function () {
    cart.clear();
    renderCart();
  });

  var searchTimer = null;
  $("#searchInput").addEventListener("input", function (event) {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(function () {
      state.query = event.target.value;
      state.page = 1;
      renderBooks();
    }, 200);
  });

  $("#categorySelect").addEventListener("change", function (event) {
    setFilter(event.target.value);
  });

  $("#searchForm").addEventListener("submit", function (event) {
    event.preventDefault();
    state.page = 1;
    renderBooks();
  });

  $("#newsletterForm").addEventListener("submit", function (event) {
    event.preventDefault();
    var form = event.target;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }
    $("#newsletterSuccess").classList.remove("d-none");
    form.reset();
  });

  renderBooks();
  renderCart();
})();
