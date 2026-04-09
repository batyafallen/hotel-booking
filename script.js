let currentType = "all";
let currentRating = 0;
let currentPrice = 15000;
let bookings = JSON.parse(localStorage.getItem("bookings")) || [];

function renderCards() {
    const container = document.getElementById("cardsContainer");
    if (!container) return;

    let filtered = rooms.filter(room => {
        if (currentType !== "all" && room.type !== currentType) return false;
        if (room.price > currentPrice) return false;
        if (currentRating > 0 && room.rating < currentRating) return false;
        return true;
    });

    const sortBy = document.getElementById("sortSelect")?.value;
    if (sortBy === "price-asc") filtered.sort((a,b) => a.price - b.price);
    if (sortBy === "price-desc") filtered.sort((a,b) => b.price - a.price);
    if (sortBy === "rating") filtered.sort((a,b) => b.rating - a.rating);

    if (filtered.length === 0) {
        container.innerHTML = `<div style="text-align:center; padding:50px;">😕 Ничего не найдено. Попробуйте изменить фильтры.</div>`;
        return;
    }

    container.innerHTML = filtered.map(room => `
        <div class="card" onclick="viewRoom(${room.id})">
            <div class="card-img">${room.img}</div>
            <div class="card-info">
                <div class="card-title">${room.name}</div>
                <div class="card-rating">
                    <span class="stars">${"★".repeat(Math.floor(room.rating))}${"☆".repeat(5-Math.floor(room.rating))}</span>
                    <span>${room.rating}</span>
                </div>
                <div class="card-price">${room.price.toLocaleString()} ₽ / ночь</div>
                <div class="card-location"><i class="fas fa-map-marker-alt"></i> ${room.location}</div>
                <button class="book-btn" onclick="event.stopPropagation(); bookRoom(${room.id})">
                    ${bookings.some(b => b.id === room.id) ? '✅ Забронировано' : '📅 Забронировать'}
                </button>
            </div>
        </div>
    `).join("");
}

function viewRoom(id) {
    window.location.href = `room.html?id=${id}`;
}

function bookRoom(id) {
    const room = rooms.find(r => r.id === id);
    if (bookings.some(b => b.id === id)) {
        bookings = bookings.filter(b => b.id !== id);
        alert(`❌ Бронирование отменено: ${room.name}`);
    } else {
        bookings.push(room);
        alert(`✅ Забронировано: ${room.name}!`);
    }
    localStorage.setItem("bookings", JSON.stringify(bookings));
    renderCards();
}

function searchRooms() {
    const query = document.getElementById("searchInput")?.value.toLowerCase() || "";
    if (!query) {
        renderCards();
        return;
    }
    const filtered = rooms.filter(r => r.name.toLowerCase().includes(query) || r.location.toLowerCase().includes(query));
    const container = document.getElementById("cardsContainer");
    if (filtered.length === 0) {
        container.innerHTML = "<div style='text-align:center;padding:50px;'>😕 Ничего не найдено по вашему запросу</div>";
    } else {
        container.innerHTML = filtered.map(room => `
            <div class="card" onclick="viewRoom(${room.id})">
                <div class="card-img">${room.img}</div>
                <div class="card-info">
                    <div class="card-title">${room.name}</div>
                    <div class="card-price">${room.price.toLocaleString()} ₽</div>
                    <button class="book-btn" onclick="event.stopPropagation(); bookRoom(${room.id})">📅 Забронировать</button>
                </div>
            </div>
        `).join("");
    }
}

// Фильтры
document.querySelectorAll(".filter-btn").forEach(btn => {
    btn.addEventListener("click", function() {
        document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
        this.classList.add("active");
        currentType = this.getAttribute("data-type");
        renderCards();
    });
});

document.querySelectorAll(".rating-btn").forEach(btn => {
    btn.addEventListener("click", function() {
        document.querySelectorAll(".rating-btn").forEach(b => b.classList.remove("active"));
        this.classList.add("active");
        currentRating = parseFloat(this.getAttribute("data-rating"));
        renderCards();
    });
});

const priceSlider = document.getElementById("priceRange");
if (priceSlider) {
    priceSlider.addEventListener("input", function(e) {
        currentPrice = parseInt(e.target.value);
        document.getElementById("priceValue").innerText = currentPrice.toLocaleString();
        renderCards();
    });
}

const sortSelect = document.getElementById("sortSelect");
if (sortSelect) sortSelect.addEventListener("change", () => renderCards());

document.getElementById("searchBtn")?.addEventListener("click", searchRooms);
document.getElementById("homeBtn")?.addEventListener("click", () => location.reload());

// ЕДИНЫЙ обработчик для кнопки "Бронирования" - переход на страницу
document.getElementById("bookingsBtn")?.addEventListener("click", () => {
    window.location.href = "bookings.html";
});

document.addEventListener("DOMContentLoaded", () => renderCards());