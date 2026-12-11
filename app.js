const rooms = [
  {
    id: 101, name: "Azure Pool Villa", category: "Pool Villa", roomNumber: "V-101",
    baseRate: 6800, maxGuests: 6, status: "Available",
    image: "https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=900&q=85",
    description: "A serene private villa with a sunlit pool, lush garden, and spacious indoor-outdoor living.",
    amenities: ["Private pool", "Breakfast", "Ocean view", "Wi-Fi", "King bed", "Butler service"]
  },
  {
    id: 102, name: "The Coastal Suite", category: "Suite", roomNumber: "S-204",
    baseRate: 5200, maxGuests: 4, status: "Available",
    image: "https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&w=900&q=85",
    description: "Wake to sweeping coastal views in this elegantly appointed suite designed for effortless comfort.",
    amenities: ["Sea view", "Breakfast", "Balcony", "Wi-Fi", "King bed", "Mini bar"]
  },
  {
    id: 103, name: "Garden Deluxe Room", category: "Deluxe Room", roomNumber: "D-118",
    baseRate: 3100, maxGuests: 2, status: "Available",
    image: "https://images.unsplash.com/photo-1566665797739-1674de7a421a?auto=format&fit=crop&w=900&q=85",
    description: "A warm and tranquil room overlooking our tropical gardens, with thoughtful details for rest.",
    amenities: ["Garden view", "Breakfast", "Wi-Fi", "Rain shower", "Queen bed", "Coffee maker"]
  },
  {
    id: 104, name: "Palm Courtyard Villa", category: "Pool Villa", roomNumber: "V-102",
    baseRate: 5900, maxGuests: 5, status: "Available",
    image: "https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=900&q=85",
    description: "A secluded villa with a private courtyard pool and relaxed modern interiors.",
    amenities: ["Private pool", "Garden patio", "Wi-Fi", "King bed", "Kitchenette", "Breakfast"]
  },
  {
    id: 105, name: "Sunset Family Suite", category: "Suite", roomNumber: "S-305",
    baseRate: 4500, maxGuests: 4, status: "Available",
    image: "https://images.unsplash.com/photo-1590490360182-c33d57733427?auto=format&fit=crop&w=900&q=85",
    description: "Generous living space and sunset views make this suite ideal for families and longer escapes.",
    amenities: ["Sunset view", "Breakfast", "Sofa bed", "Wi-Fi", "Balcony", "Mini bar"]
  },
  {
    id: 106, name: "Minimalist Deluxe", category: "Deluxe Room", roomNumber: "D-121",
    baseRate: 2800, maxGuests: 2, status: "Available",
    image: "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=85",
    description: "Clean lines, natural textures, and peaceful garden views for an understated stay.",
    amenities: ["Garden view", "Breakfast", "Wi-Fi", "Queen bed", "Work desk", "Rain shower"]
  }
];

let bookings = [];

let currentCategory = "All";
let selectedRoom = null;
let authMode = "signin";
let selectedPayment = "GCash";

const pesos = value => new Intl.NumberFormat("en-PH", { style: "currency", currency: "PHP", maximumFractionDigits: 0 }).format(value);
const nightsBetween = (start, end) => {
  if (!start || !end) return 1;
  return Math.max(1, Math.round((new Date(end) - new Date(start)) / 86400000));
};
const formatDate = date => new Date(date + "T00:00:00").toLocaleDateFormat
  ? new Date(date + "T00:00:00").toLocaleFormat()
  : new Date(date + "T00:00:00").toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

function setDefaultDates() {
  const today = new Date();
  const checkIn = new Date(today); checkIn.setDate(today.getDate() + 7);
  const checkOut = new Date(today); checkOut.setDate(today.getDate() + 10);
  document.getElementById("checkIn").value = checkIn.toISOString().slice(0, 10);
  document.getElementById("checkOut").value = checkOut.toISOString().slice(0, 10);
  document.getElementById("checkIn").min = today.toISOString().slice(0, 10);
  document.getElementById("checkOut").min = checkIn.toISOString().slice(0, 10);
}

function renderCategories() {
  const categories = ["All", ...new Set(rooms.map(room => room.category))];
  document.getElementById("categoryPills").innerHTML = categories.map(category =>
    `<button class="category-pill ${category === currentCategory ? "active" : ""}" data-category="${category}">${category}</button>`
  ).join("");
}

function renderRooms() {
  const guestCount = Number(document.getElementById("guestCount").value);
  const visible = rooms.filter(room =>
    (currentCategory === "All" || room.category === currentCategory) && room.status === "Available" && room.maxGuests >= guestCount
  );
  const grid = document.getElementById("roomGrid");
  grid.innerHTML = visible.length ? visible.map(room => `
    <article class="room-card">
      <div class="room-image-wrap">
        <img src="${room.image}" alt="${room.name}" />
        <span class="status-badge">${room.status}</span>
        <button class="room-favorite" aria-label="Save ${room.name}">
          <svg viewBox="0 0 24 24"><path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8l1.1 1.1L12 21l7.8-7.5 1.1-1.1a5.5 5.5 0 0 0-.1-7.8Z" /></svg>
        </button>
      </div>
      <div class="room-content">
        <div class="room-meta">
          <div><p class="room-category">${room.category}</p><h3>${room.name}</h3></div>
          <div class="room-price"><strong>${pesos(room.baseRate)}</strong><br />/ night</div>
        </div>
        <div class="room-details">
          <span><svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" /></svg>${room.maxGuests} guests</span>
          <span><svg viewBox="0 0 24 24"><path d="M3 12h18M5 12V7h14v5M7 16h10" /></svg>King bed</span>
        </div>
        <div class="room-card-footer">
          <button class="view-room-button" data-room-id="${room.id}">View details →</button>
        </div>
      </div>
    </article>
  `).join("") : `<div class="empty-state">No stays match these filters.</div>`;
}

function openRoom(roomId) {
  selectedRoom = rooms.find(room => room.id === roomId);
  if (!selectedRoom) return;
  const checkIn = document.getElementById("checkIn").value;
  const checkOut = document.getElementById("checkOut").value;
  const nights = nightsBetween(checkIn, checkOut);
  document.getElementById("roomModalContent").innerHTML = `
    <div class="room-detail">
      <div class="room-detail-image"><img src="${selectedRoom.image}" alt="${selectedRoom.name}" /></div>
      <div class="room-detail-info">
        <p class="room-category">${selectedRoom.category}</p>
        <h2 id="roomModalTitle">${selectedRoom.name}</h2>
        <p class="room-description">${selectedRoom.description}</p>
        <div class="amenity-list">${selectedRoom.amenities.map(item => `<span>${item}</span>`).join("")}</div>
        <div class="room-detail-form">
          <label>Check in<input id="detailCheckIn" type="date" value="${checkIn}" /></label>
          <label>Check out<input id="detailCheckOut" type="date" value="${checkOut}" /></label>
          <div class="detail-total"><span>${nights} night${nights === 1 ? "" : "s"} × ${pesos(selectedRoom.baseRate)}</span><strong id="detailTotal">${pesos(nights * selectedRoom.baseRate)}</strong></div>
          <button class="primary-button" id="reserveButton">Reserve now</button>
        </div>
      </div>
    </div>`;
  openModal("roomModal");
  document.getElementById("detailCheckIn").addEventListener("change", updateDetailTotal);
  document.getElementById("detailCheckOut").addEventListener("change", updateDetailTotal);
  document.getElementById("reserveButton").addEventListener("click", openBooking);
}

function updateDetailTotal() {
  const start = document.getElementById("detailCheckIn").value;
  const end = document.getElementById("detailCheckOut").value;
  const nights = nightsBetween(start, end);
  document.querySelector(".detail-total span").textContent = `${nights} night${nights === 1 ? "" : "s"} × ${pesos(selectedRoom.baseRate)}`;
  document.getElementById("detailTotal").textContent = pesos(nights * selectedRoom.baseRate);
}

function openBooking() {
  const checkIn = document.getElementById("detailCheckIn")?.value || document.getElementById("checkIn").value;
  const checkOut = document.getElementById("detailCheckOut")?.value || document.getElementById("checkOut").value;
  if (!checkIn || !checkOut || new Date(checkOut) <= new Date(checkIn)) {
    showToast("Please select valid check-in and check-out dates.");
    return;
  }
  const nights = nightsBetween(checkIn, checkOut);
  const total = nights * selectedRoom.baseRate;
  closeModal("roomModal");
  document.getElementById("bookingSteps").innerHTML = `
    <div class="booking-layout">
      <form class="booking-form" id="paymentForm">
        <p class="eyebrow">SECURE BOOKING</p>
        <h2 id="bookingTitle">Complete your stay</h2>
        <label class="form-field"><span>Guest name</span><input id="bookingGuestName" value="Maria Santos" required /></label>
        <label class="form-field"><span>Payment reference</span><input id="paymentReference" placeholder="Reference number" required /></label>
        <span style="display:block;font-size:12px;font-weight:800;margin:14px 0 8px">Payment method</span>
        <div class="payment-options">
          ${["GCash","Bank Transfer","Credit Card","Cash"].map(method =>
            `<button type="button" class="payment-option ${method === selectedPayment ? "selected" : ""}" data-payment="${method}">${method}</button>`
          ).join("")}
        </div>
        <button type="submit" class="primary-button full-width">Confirm & pay ${pesos(total)}</button>
      </form>
      <div class="booking-summary">
        <img src="${selectedRoom.image}" alt="${selectedRoom.name}" />
        <h3>${selectedRoom.name}</h3>
        <p class="room-category">${selectedRoom.category}</p>
        <div class="summary-line"><span>Check-in</span><strong>${formatDate(checkIn)}</strong></div>
        <div class="summary-line"><span>Check-out</span><strong>${formatDate(checkOut)}</strong></div>
        <div class="summary-line"><span>${nights} night${nights === 1 ? "" : "s"}</span><strong>${pesos(total)}</strong></div>
        <div class="summary-line total"><span>Total</span><strong>${pesos(total)}</strong></div>
      </div>
    </div>`;
  openModal("bookingModal");
  document.querySelectorAll(".payment-option").forEach(button => button.addEventListener("click", () => {
    selectedPayment = button.dataset.payment;
    document.querySelectorAll(".payment-option").forEach(item => item.classList.remove("selected"));
    button.classList.add("selected");
  }));
  document.getElementById("paymentForm").addEventListener("submit", event => {
    event.preventDefault();
    const guest = document.getElementById("bookingGuestName").value.trim();
    fetch("api.php?action=create_booking", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        roomId: selectedRoom.id,
        guest,
        checkIn,
        checkOut,
        paymentMethod: selectedPayment
      })
    })
      .then(response => response.json())
      .then(result => {
        if (!result.success) throw new Error(result.message || "Unable to create booking.");
        closeModal("bookingModal");
        loadBookings();
        showToast("Booking confirmed! We look forward to welcoming you.");
      })
      .catch(error => showToast(error.message));
  });
}

function renderGuestBookings() {
  const list = document.getElementById("bookingList");
  if (!bookings.length) {
    list.innerHTML = `<div class="empty-state"><h3>No bookings yet</h3><p>Start your next stay by exploring available rooms.</p></div>`;
    return;
  }
  list.innerHTML = bookings.map(booking => {
    const room = rooms.find(item => item.id === booking.roomId) || rooms[0];
    return `
      <article class="booking-card">
        <img src="${room.image}" alt="${room.name}" />
        <div>
          <h3>${room.name}</h3>
          <p>${formatDate(booking.checkIn)} — ${formatDate(booking.checkOut)}</p>
          <p><strong>${pesos(booking.total)}</strong> · Booking #${booking.id}</p>
        </div>
        <div>
          <span class="booking-status status-${booking.status.toLowerCase().replace(" ", "-")}">${booking.status}</span>
          ${booking.status === "Pending" ? `<button class="cancel-button" data-cancel="${booking.id}" style="display:block;margin-top:10px">Cancel</button>` : ""}
        </div>
      </article>`;
  }).join("");
  document.querySelectorAll("[data-cancel]").forEach(button => button.addEventListener("click", () => {
    fetch("api.php?action=update_status", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookingId: Number(button.dataset.cancel), status: "Cancelled" })
    })
      .then(response => response.json())
      .then(result => {
        if (!result.success) throw new Error(result.message || "Unable to cancel booking.");
        loadBookings();
        showToast("Booking cancelled.");
      })
      .catch(error => showToast(error.message));
  }));
}

function renderAdmin() {
  const totalRooms = rooms.length;
  const occupied = bookings.filter(item => item.status === "Checked-In").length;
  const pending = bookings.filter(item => item.status === "Pending").length;
  const revenue = bookings.filter(item => ["Confirmed","Checked-In","Completed"].includes(item.status)).reduce((sum, item) => sum + item.total, 0);
  document.getElementById("statsGrid").innerHTML = `
    ${statCard("Total rooms", totalRooms)}
    ${statCard("Available units", totalRooms - occupied)}
    ${statCard("Pending bookings", pending)}
    ${statCard("Confirmed revenue", pesos(revenue))}
  `;
  const filter = document.getElementById("statusFilter").value;
  const visible = filter === "All" ? bookings : bookings.filter(booking => booking.status === filter);
  document.getElementById("adminBookingRows").innerHTML = visible.length ? visible.map(booking => {
    const room = rooms.find(item => item.id === booking.roomId) || rooms[0];
    const nextAction = booking.status === "Pending" ? "Confirm" : booking.status === "Confirmed" ? "Check In" : booking.status === "Checked-In" ? "Check Out" : "";
    return `<tr>
      <td><strong>${booking.guest}</strong></td>
      <td>${room.roomNumber} · ${room.name}</td>
      <td>${formatDate(booking.checkIn)}<br>${formatDate(booking.checkOut)}</td>
      <td>${pesos(booking.total)}</td>
      <td><span class="booking-status status-${booking.status.toLowerCase().replace(" ", "-")}">${booking.status}</span></td>
      <td>${nextAction ? `<button class="table-action" data-booking-action="${booking.id}">${nextAction}</button>` : "—"}</td>
    </tr>`;
  }).join("") : `<tr><td colspan="6" style="text-align:center;color:var(--muted)">No reservations found</td></tr>`;
  document.querySelectorAll("[data-booking-action]").forEach(button => button.addEventListener("click", () => updateBookingStatus(Number(button.dataset.bookingAction))));
}

function statCard(label, value) {
  return `<article class="stat-card"><span>${label}</span><strong>${value}</strong></article>`;
}

function updateBookingStatus(id) {
  const booking = bookings.find(item => item.id === id);
  if (!booking) return;
  let status = booking.status;
  if (status === "Pending") status = "Confirmed";
  else if (status === "Confirmed") status = "Checked-In";
  else if (status === "Checked-In") status = "Completed";

  fetch("api.php?action=update_status", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bookingId: id, status })
  })
    .then(response => response.json())
    .then(result => {
      if (!result.success) throw new Error(result.message || "Unable to update booking.");
      loadBookings();
      showToast("Booking status updated.");
    })
    .catch(error => showToast(error.message));
}

function switchView(viewName) {
  document.querySelectorAll(".view").forEach(view => view.classList.remove("active"));
  document.querySelectorAll(".nav-link").forEach(link => link.classList.remove("active"));
  document.getElementById(`${viewName}View`)?.classList.add("active");
  if (viewName === "home") document.querySelector('[data-view="home"].nav-link')?.classList.add("active");
  if (viewName === "guest") document.querySelector('[data-view="guest"].nav-link')?.classList.add("active");
  if (viewName === "admin") renderAdmin();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function openModal(id) {
  document.getElementById(id).classList.add("open");
  document.getElementById(id).setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
}
function closeModal(id) {
  document.getElementById(id).classList.remove("open");
  document.getElementById(id).setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
}
function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  setTimeout(() => toast.classList.remove("show"), 2600);
}

async function loadBookings() {
  try {
    const response = await fetch("api.php?action=bookings");
    const result = await response.json();
    if (result.success) {
      bookings = result.bookings;
      renderGuestBookings();
      renderAdmin();
    } else {
      showToast(result.message);
    }
  } catch (error) {
    showToast("Database unavailable. Start MySQL and import database.sql.");
  }
}

document.addEventListener("click", event => {
  const viewButton = event.target.closest("[data-view]");
  if (viewButton) switchView(viewButton.dataset.view);
  const roomButton = event.target.closest("[data-room-id]");
  if (roomButton) openRoom(Number(roomButton.dataset.roomId));
  const categoryButton = event.target.closest("[data-category]");
  if (categoryButton) {
    currentCategory = categoryButton.dataset.category;
    renderCategories();
    renderRooms();
  }
  const favorite = event.target.closest(".room-favorite");
  if (favorite) favorite.classList.toggle("saved");
  if (event.target.matches("[data-close-modal]")) closeModal(event.target.closest(".modal-backdrop").id);
  if (event.target.classList.contains("modal-backdrop")) closeModal(event.target.id);
});

document.getElementById("searchButton").addEventListener("click", () => {
  renderRooms();
  document.querySelector(".catalog-section").scrollIntoView({ behavior: "smooth" });
  showToast("Showing stays that match your search.");
});
document.getElementById("guestCount").addEventListener("change", renderRooms);
document.getElementById("statusFilter").addEventListener("change", renderAdmin);
document.getElementById("themeButton").addEventListener("click", () => document.body.classList.toggle("dark"));

document.getElementById("accountButton").addEventListener("click", openAuth);
function openAuth() {
  authMode = "signin";
  updateAuthMode();
  openModal("authModal");
}
function updateAuthMode() {
  const isRegister = authMode === "register";
  document.getElementById("authEyebrow").textContent = isRegister ? "JOIN STAYCATION" : "WELCOME BACK";
  document.getElementById("authTitle").textContent = isRegister ? "Create account" : "Sign in";
  document.getElementById("fullNameField").hidden = !isRegister;
  document.getElementById("authSubmit").textContent = isRegister ? "Create account" : "Sign in";
  document.getElementById("authSwitchText").textContent = isRegister ? "Already a member?" : "New here?";
  document.getElementById("authSwitch").textContent = isRegister ? "Sign in" : "Create an account";
}
document.getElementById("authSwitch").addEventListener("click", () => {
  authMode = authMode === "signin" ? "register" : "signin";
  updateAuthMode();
});
document.getElementById("authForm").addEventListener("submit", event => {
  event.preventDefault();
  closeModal("authModal");
  const email = document.getElementById("emailInput").value.toLowerCase();
  if (email.includes("admin")) {
    switchView("admin");
  }
  showToast(authMode === "signin" ? "Welcome back!" : "Account created successfully!");
});
document.getElementById("addRoomButton").addEventListener("click", () => {
  showToast("Room management form is ready for property staff.");
});

setDefaultDates();
renderCategories();
renderRooms();
loadBookings();
