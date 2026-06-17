const socket = io();

const map = L.map("map").setView([0, 0], 10);

L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "Sihag Projects"
}).addTo(map);

const markers = {};

// Update UI fields
function updateUI(latitude, longitude) {
    document.getElementById("lat-display").textContent = latitude.toFixed(6);
    document.getElementById("lng-display").textContent = longitude.toFixed(6);

    // Reverse geocode using OpenStreetMap Nominatim (free, no key needed)
    fetch(`https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`)
        .then(res => res.json())
        .then(data => {
            const addr = data.display_name || "Address not found";
            document.getElementById("address").textContent = addr;
        })
        .catch(() => {
            document.getElementById("address").textContent = "Could not fetch address";
        });
}

// Called by the button
function detectLocation() {
    if (navigator.geolocation) {
        document.getElementById("detect-btn").textContent = "DETECTING...";
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                socket.emit("send-location", { latitude, longitude });
                map.setView([latitude, longitude], 16);
                updateUI(latitude, longitude);
                document.getElementById("detect-btn").textContent = "DETECT CURRENT LOCATION";
            },
            (error) => {
                console.error(error);
                document.getElementById("detect-btn").textContent = "DETECT CURRENT LOCATION";
                alert("Could not get location. Please allow location access.");
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0
            }
        );
    } else {
        alert("Geolocation is not supported by your browser.");
    }
}

// Real-time: receive other users' locations
socket.on("recieve-location", (data) => {
    const { id, latitude, longitude } = data;
    map.setView([latitude, longitude], 16);
    if (markers[id]) {
        markers[id].setLatLng([latitude, longitude]);  // fixed typo from original
    } else {
        markers[id] = L.marker([latitude, longitude]).addTo(map);
    }
});

socket.on("user-disconnect", (id) => {
    if (markers[id]) {
        map.removeLayer(markers[id]);
        delete markers[id];
    }
});