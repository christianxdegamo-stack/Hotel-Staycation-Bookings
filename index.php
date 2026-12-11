<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Hotel Staycation Booking</title>
    <meta name="description" content="Hotel Staycation Booking — reserve rooms and private villas." />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Manrope:wght@600;700;800&display=swap" rel="stylesheet" />
    <link rel="stylesheet" href="styles.css" />
  </head>
  <body>
    <header class="topbar">
      <button class="brand" data-view="home" aria-label="Go to home">
        <span class="brand-mark"><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 15.5 16 8l9 7.5v10h-6v-7h-6v7H7z" /><path d="M4.5 17.5 16 7l11.5 10.5" /></svg></span>
        <span>HOTEL STAYCATION</span>
      </button>
      <nav class="nav-links" aria-label="Primary navigation">
        <button class="nav-link active" data-view="home">Explore</button>
        <button class="nav-link" data-view="guest">My Bookings</button>
      </nav>
      <div class="header-actions">
        <button class="icon-button" id="themeButton" aria-label="Toggle theme">
          <svg viewBox="0 0 24 24"><path d="M12 3a9 9 0 1 0 9 9c0-.5-.04-1-.12-1.5A7 7 0 0 1 13.5 3.12C13 3.04 12.5 3 12 3Z" /></svg>
        </button>
        <button class="avatar-button" id="accountButton" aria-label="Open account menu">G</button>
      </div>
    </header>

    <main id="mainContent">
      <section id="homeView" class="view active">
        <div class="hero">
          <div class="hero-copy">
            <p class="eyebrow">YOUR PERFECT ESCAPE</p>
            <h1>Find a place<br />to feel alive.</h1>
            <p>Discover beautiful stays made for slow mornings,<br />shared stories, and memorable escapes.</p>
          </div>
          <div class="search-card">
            <div class="search-field">
              <label for="checkIn">Check in</label>
              <input id="checkIn" type="date" />
            </div>
            <div class="search-divider"></div>
            <div class="search-field">
              <label for="checkOut">Check out</label>
              <input id="checkOut" type="date" />
            </div>
            <div class="search-divider"></div>
            <div class="search-field">
              <label for="guestCount">Guests</label>
              <select id="guestCount">
                <option value="1">1 guest</option>
                <option value="2" selected>2 guests</option>
                <option value="3">3 guests</option>
                <option value="4">4 guests</option>
                <option value="6">6 guests</option>
              </select>
            </div>
            <button class="search-button" id="searchButton" aria-label="Search stays">
              <svg viewBox="0 0 24 24"><circle cx="11" cy="11" r="6" /><path d="m16 16 4 4" /></svg>
            </button>
          </div>
        </div>

        <section class="catalog-section">
          <div class="section-heading">
            <div>
              <p class="eyebrow">CURATED FOR YOU</p>
              <h2>Popular stays</h2>
            </div>
            <div class="category-pills" id="categoryPills"></div>
          </div>
          <div class="room-grid" id="roomGrid"></div>
        </section>
      </section>

      <section id="guestView" class="view">
        <div class="dashboard-shell">
          <div class="dashboard-heading">
            <div>
              <p class="eyebrow">YOUR JOURNEY</p>
              <h2>My bookings</h2>
            </div>
            <button class="outline-button" data-view="home">Explore stays</button>
          </div>
          <div class="booking-list" id="bookingList"></div>
        </div>
      </section>

      <section id="adminView" class="view">
        <div class="dashboard-shell">
          <div class="dashboard-heading">
            <div>
              <p class="eyebrow">PROPERTY MANAGEMENT</p>
              <h2>Admin dashboard</h2>
            </div>
            <button class="primary-button" id="addRoomButton">Add new room</button>
          </div>
          <div class="stats-grid" id="statsGrid"></div>
          <div class="admin-table-card">
            <div class="table-toolbar">
              <h3>Reservations</h3>
              <select id="statusFilter" aria-label="Filter bookings">
                <option value="All">All statuses</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed">Confirmed</option>
                <option value="Checked-In">Checked-In</option>
                <option value="Completed">Completed</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>
            <div class="table-wrap">
              <table>
                <thead><tr><th>Guest</th><th>Room</th><th>Dates</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead>
                <tbody id="adminBookingRows"></tbody>
              </table>
            </div>
          </div>
        </div>
      </section>
    </main>

    <div class="modal-backdrop" id="roomModal" aria-hidden="true">
      <div class="modal room-modal" role="dialog" aria-modal="true" aria-labelledby="roomModalTitle">
        <button class="modal-close" data-close-modal aria-label="Close">&times;</button>
        <div id="roomModalContent"></div>
      </div>
    </div>

    <div class="modal-backdrop" id="authModal" aria-hidden="true">
      <div class="modal auth-modal" role="dialog" aria-modal="true" aria-labelledby="authTitle">
        <button class="modal-close" data-close-modal aria-label="Close">&times;</button>
        <p class="eyebrow" id="authEyebrow">WELCOME BACK</p>
        <h2 id="authTitle">Sign in</h2>
        <form id="authForm">
          <label class="form-field" id="fullNameField" hidden><span>Full name</span><input id="fullNameInput" type="text" placeholder="Juan Dela Cruz" /></label>
          <label class="form-field"><span>Email address</span><input id="emailInput" type="email" placeholder="guest@example.com" required /></label>
          <label class="form-field"><span>Password</span><input id="passwordInput" type="password" placeholder="Enter your password" required /></label>
          <button class="primary-button full-width" type="submit" id="authSubmit">Sign in</button>
        </form>
        <p class="auth-switch"><span id="authSwitchText">New here?</span> <button id="authSwitch">Create an account</button></p>
      </div>
    </div>

    <div class="modal-backdrop" id="bookingModal" aria-hidden="true">
      <div class="modal booking-modal" role="dialog" aria-modal="true" aria-labelledby="bookingTitle">
        <button class="modal-close" data-close-modal aria-label="Close">&times;</button>
        <div id="bookingSteps"></div>
      </div>
    </div>

    <div class="toast" id="toast" role="status"></div>
    <script src="app.js"></script>
  </body>
</html>
