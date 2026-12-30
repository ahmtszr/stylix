// Stylix Panel — örnek sayfanın kendi etkileşimleri.
// Stylix JS'i navbar, tabs, modal, offcanvas, toast, komut paneli ve
// vurgu temasını yönetir; bu dosya kullanıcı listesi, arama,
// sayfalama ve bildirim ayarları gibi sayfaya özel işleri yapar.

(function () {
  "use strict";

  var USERS = [
    { id: 1, name: "Elif Aydın", role: "Yönetici", status: "Aktif", statusClass: "success", lastSeen: "Şimdi", detail: "Panelin sahibi. Tüm bölümlere erişebilir." },
    { id: 2, name: "Mert Kaya", role: "Editör", status: "Aktif", statusClass: "success", lastSeen: "5 dk önce", detail: "İçerik düzenleme ve yayınlama yetkisi var." },
    { id: 3, name: "Ayşe Demir", role: "Yazar", status: "Aktif", statusClass: "success", lastSeen: "1 sa önce", detail: "Haftada iki yazı hedefi." },
    { id: 4, name: "Zeynep Arslan", role: "Okuyucu", status: "Aktif", statusClass: "success", lastSeen: "Dün", detail: "Çocuk kategorisinde en çok okuyan kullanıcı." },
    { id: 5, name: "Deniz Yılmaz", role: "Yazar", status: "Pasif", statusClass: "secondary", lastSeen: "3 gün önce", detail: "Tatil nedeniyle geçici olarak pasif." },
    { id: 6, name: "Can Öztürk", role: "Editör", status: "Aktif", statusClass: "success", lastSeen: "Şimdi", detail: "Bilim kategorisi editörü." },
    { id: 7, name: "Selin Koç", role: "Okuyucu", status: "Davet edildi", statusClass: "warning", lastSeen: "—", detail: "Davet e-postası gönderildi, henüz katılmadı." },
    { id: 8, name: "Emre Şahin", role: "Yönetici", status: "Aktif", statusClass: "success", lastSeen: "12 dk önce", detail: "Yedek yönetici." }
  ];

  var PAGE_SIZE = 4;
  var state = { query: "", page: 1 };

  function $(selector, scope) {
    return (scope || document).querySelector(selector);
  }

  function initials(name) {
    return name.split(" ").map(function (part) { return part.charAt(0); }).join("").slice(0, 2).toLocaleUpperCase("tr-TR");
  }

  function filteredUsers() {
    var query = state.query.trim().toLocaleLowerCase("tr-TR");
    if (!query) return USERS.slice();
    return USERS.filter(function (user) {
      return user.name.toLocaleLowerCase("tr-TR").indexOf(query) !== -1 ||
        user.role.toLocaleLowerCase("tr-TR").indexOf(query) !== -1;
    });
  }

  function renderUsers() {
    var results = filteredUsers();
    var totalPages = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
    if (state.page > totalPages) state.page = totalPages;
    var start = (state.page - 1) * PAGE_SIZE;
    var pageUsers = results.slice(start, start + PAGE_SIZE);

    $("#userEmpty").classList.toggle("d-none", results.length > 0);
    $("#userRows").innerHTML = pageUsers.map(function (user) {
      return (
        "<tr>" +
          '<td><span class="avatar" aria-hidden="true">' + initials(user.name) + "</span> " + user.name + "</td>" +
          "<td>" + user.role + "</td>" +
          '<td><span class="badge badge-' + user.statusClass + '">' + user.status + "</span></td>" +
          "<td>" + user.lastSeen + "</td>" +
          '<td><button class="btn btn-outline-primary btn-sm" type="button" data-modal-open="#userModal" data-user-id="' + user.id + '">Detay</button></td>' +
        "</tr>"
      );
    }).join("");

    var list = $("#userPagination");
    if (totalPages <= 1) {
      list.innerHTML = "";
      return;
    }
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

  function openUserModal(id) {
    var user = USERS.find(function (item) { return item.id === id; });
    if (!user) return;
    $("#userModalTitle").textContent = user.name;
    $("#userModalRole").textContent = user.role + " · " + user.status + " · Son görülme: " + user.lastSeen;
    $("#userModalDetail").textContent = user.detail;
  }

  document.addEventListener("click", function (event) {
    var pageEl = event.target.closest("[data-page]");
    if (pageEl) {
      var value = pageEl.getAttribute("data-page");
      if (value === "prev") state.page = Math.max(1, state.page - 1);
      else if (value === "next") state.page += 1;
      else state.page = parseInt(value, 10);
      renderUsers();
      return;
    }

    var detailEl = event.target.closest("[data-modal-open][data-user-id]");
    if (detailEl) {
      openUserModal(parseInt(detailEl.getAttribute("data-user-id"), 10));
      return;
    }

    // Mobil kenar menüde bağlantıya tıklayınca paneli kapat.
    var sideLink = event.target.closest("#sideOffcanvas a[href^='#']");
    if (sideLink && window.Stylix && window.Stylix.closeOffcanvas) {
      window.Stylix.closeOffcanvas();
    }
  });

  var searchTimer = null;
  $("#userSearch").addEventListener("input", function (event) {
    window.clearTimeout(searchTimer);
    searchTimer = window.setTimeout(function () {
      state.query = event.target.value;
      state.page = 1;
      renderUsers();
    }, 200);
  });

  $("#notifyRange").addEventListener("input", function (event) {
    var value = event.target.value;
    $("#notifyValue").textContent = "%" + value;
    $("#notifyBar").style.width = value + "%";
  });

  $("#settingsForm").addEventListener("submit", function (event) {
    event.preventDefault();
    $("#settingsSuccess").classList.remove("d-none");
  });

  renderUsers();
})();
