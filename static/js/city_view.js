document.addEventListener('DOMContentLoaded', function() {
    // Initialize the map centered on India
    const map = L.map('map').setView([20.5937, 78.9629], 5);
    
    // OpenStreetMap tiles (no API key). city_view.css darkens them to match the theme.
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19
    }).addTo(map);
    
    // Add the legend
    addLegend(map);
    
    // Set up month selector
    const monthSelector = document.getElementById('month-selector');
    monthSelector.addEventListener('change', function() {
        loadCityData(this.value);
    });
    
    // Load initial data (January by default)
    loadCityData('Jan');
    
    const getMarkerColor = aqi => AQI.color(aqi);
    const getAQICategory = aqi => AQI.label(aqi);
    
    function loadCityData(month) {
        // Clear existing markers
        map.eachLayer(function(layer) {
            if (layer instanceof L.CircleMarker || layer instanceof L.Marker) {
                map.removeLayer(layer);
            }
        });
        
        // Update loading indicator
        document.getElementById('data-status').textContent = 'Loading city data...';
        
        // Fetch city data for the selected month
        fetch(`/api/city-aqi?month=${month}`)
            .then(response => response.json())
            .then(data => {
                // Update data status
                const monthName = document.querySelector(`#month-selector option[value="${month}"]`).textContent;
                document.getElementById('data-status').textContent =
                    `${data.length} cities · ${monthName} 2024`;
                
                data.forEach(city => {
                    const markerColor = getMarkerColor(city.aqi);
                    const aqiCategory = getAQICategory(city.aqi);
                    
                    // Create a custom marker
                    const marker = L.circleMarker([city.lat, city.lon], {
                        radius: Math.min(Math.max(city.aqi / 15, 5), 15), // Scale size with AQI
                        fillColor: markerColor,
                        color: 'rgba(0, 0, 0, 0.6)',
                        weight: 1,
                        opacity: 1,
                        fillOpacity: 0.8
                    }).addTo(map);
                    
                    // Add a popup with city information
                    marker.bindPopup(`
                        <strong>${city.city}</strong><br>
                        <span style="color: var(--text-muted)">${city.state}</span><br>
                        AQI <b style="color:${markerColor}">${city.aqi}</b> &middot; ${aqiCategory}
                    `);
                });
            })
            .catch(error => {
                console.error('Error fetching city data:', error);
                document.getElementById('data-status').textContent = 
                    'Error loading data. Please try again.';
            });
    }
    
    function addLegend(map) {
        const legend = L.control({position: 'bottomright'});
        
        legend.onAdd = function(map) {
            const div = L.DomUtil.create('div', 'map-legend');
            div.innerHTML = '<h4>AQI</h4>' + AQI.scale.map((lvl, i) => {
                const min = i === 0 ? 0 : AQI.scale[i - 1].max + 1;
                const range = lvl.max === Infinity ? `${min}+` : `${min}–${lvl.max}`;
                return `<i style="background:${lvl.color}"></i>${range} ${lvl.label}`;
            }).join('<br>');
            
            return div;
        };
        
        legend.addTo(map);
    }
});