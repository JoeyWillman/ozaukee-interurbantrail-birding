// Initialize map with controls hidden at first
const map = L.map('map', { zoomControl: true }).setView([43.38, -87.88], 11); // Ozaukee County

// Hide controls until splash is closed
map.getContainer().classList.add("hidden-controls");

// Basemap
L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
  attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
  subdomains: 'abcd',
  maxZoom: 19
}).addTo(map);

// Custom Kingfisher icons
const onTrailIcon = L.icon({
  iconUrl: 'assets/images/icon.png',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
  className: 'icon-blue'
});

const offTrailIcon = L.icon({
  iconUrl: 'assets/images/icon.png',
  iconSize: [32, 32],
  iconAnchor: [16, 16],
  popupAnchor: [0, -16],
  className: 'icon-red'
});

// Splash screen logic
document.getElementById("enter-btn").addEventListener("click", () => {
  document.getElementById("splash").style.display = "none";

  // Show controls after splash
  map.getContainer().classList.remove("hidden-controls");
});

// Load trail GeoJSON
fetch("data/trail.geojson")
  .then(res => res.json())
  .then(data => {
    // White outline for visibility
    L.geoJSON(data, {
      style: {
        color: "#ffffff",
        weight: 8,
        opacity: 0.6,
        className: "trail-outline"
      }
    }).addTo(map);

    // Orange trail line
    const trailLayer = L.geoJSON(data, {
      style: {
        color: "#e67e22",
        weight: 5,
        opacity: 0.9,
        className: "trail-line"
      }
    }).addTo(map);

    map.fitBounds(trailLayer.getBounds());
  });

// Load sites.csv
Papa.parse("data/sites.csv", {
  download: true,
  header: true,
  complete: function(results) {
    results.data.forEach(site => {
      if (site.lat && site.lon) {
        // Pick the right icon based on type
        const icon = site.type && site.type.toLowerCase() === "on-trail" 
          ? onTrailIcon 
          : offTrailIcon;

        const marker = L.marker([+site.lat, +site.lon], { icon }).addTo(map);

        // Decide popup border class based on habitat
        let habitatClass = "popup-other";
        if (site.habitat) {
          const h = site.habitat.toLowerCase();
          if (h.includes("lake michigan")) habitatClass = "popup-lakemichigan";
          else if (h.includes("river") || h.includes("riverine")) habitatClass = "popup-riverine";
          else if (h.includes("woodland") || h.includes("forest")) habitatClass = "popup-woodland";
          else if (h.includes("wetland")) habitatClass = "popup-wetland";
          else if (h.includes("grass")) habitatClass = "popup-grassland";
        }

        // Popup content
        let popupContent = `
          <div class="popup-card">
            <h3>${site.name || ""}</h3>
            <p><strong>Type:</strong> ${site.type || ""}</p>
            <p><strong>Habitat:</strong> ${site.habitat || ""}</p>
            <p><strong>Town:</strong> ${site.town || ""}</p>
            <p><strong>Species:</strong> ${site.species || ""}</p>
            <p><strong>Directions:</strong> ${site.directions || ""}</p>
            <p><strong>Amenities:</strong> ${site.amenities || ""}</p>
            <p>${site.site_desc || ""}</p>
          </div>
        `;

        marker.bindPopup(popupContent, { className: habitatClass });
      }
    });
  }
});

// Legend
const legend = L.control({ position: "bottomright" });

legend.onAdd = function (map) {
  const div = L.DomUtil.create("div", "legend");

  div.innerHTML = `
    <h4>Legend</h4>
    <div class="legend-item">
      <span class="legend-line" style="background:#e67e22;"></span> Interurban Trail
    </div>
    <div class="legend-item">
      <img src="assets/images/icon.png" class="legend-icon icon-blue"> On-Trail Birding Site
    </div>
    <div class="legend-item">
      <img src="assets/images/icon.png" class="legend-icon icon-red"> Off-Trail Birding Site
    </div>
  `;

  return div;
};

legend.addTo(map);
// Mobile hamburger menu toggle
const hamburger = document.getElementById("hamburger");
const navLinks = document.getElementById("nav-links");

if (hamburger && navLinks) {
  hamburger.addEventListener("click", () => {
    navLinks.classList.toggle("show");
  });
}
