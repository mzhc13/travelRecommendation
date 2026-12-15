let travelData = {};

// Fetch the travel data
fetch('travel_recommendation_api.json')
    .then(response => response.json())
    .then(data => {
        travelData = data;
        console.log(travelData);
    })
    .catch(error => {
        console.error("Error loading travel data:", error);
    });


// Display recommendations
function displayRecommendations(recommendations) {
    const resultsContainer = document.getElementById("resultsContainer");
    const resultsSection = document.getElementById("recommendationResults");

    resultsContainer.innerHTML = "";

    if (recommendations.length === 0) {
        resultsContainer.innerHTML = `
        <p class="no-results">
        No recommendations found. Try "beach", "temple", "country" or a country name like "Japan".
    </p>
        `;
    }

    recommendations.forEach(place => {
        const card = document.createElement("div");
        card.classList.add("result-card");
    
        const tz = getTimeZone(place.name);
        const timeHtml = tz ? `<p class="local-time" data-tz="${tz}"></p>` : "";
    
        card.innerHTML = `
            <img src="${place.imageUrl}" alt="${place.name}">
            <div class="result-card-content">
                <h3>${place.name}</h3>
                <p>${place.description}</p>
                ${timeHtml}
            </div>
        `;
    
        resultsContainer.appendChild(card);
    });
    
    resultsSection.style.display = "block";
    updateTimes(); // show the time immediately, without waiting 1 second
    resultsSection.style.display = "block";
}


// Decide which recommendations match the keyword
function getRecommendations(keyword) {
    if (keyword === "beach" || keyword === "beaches") {
        return travelData.beaches || [];
    }

    if (keyword === "temple" || keyword === "temples") {
        return travelData.temples || [];
    }

    if (keyword === "country" || keyword === "countries") {
        return (travelData.countries || []).flatMap(country => country.cities);
    }

    // Search by country name (e.g. "japan", "australia")
    const matchedCountries = (travelData.countries || []).filter(country =>
        country.name.toLowerCase().includes(keyword)
    );

    return matchedCountries.flatMap(country => country.cities);
}


// Search functionality
const searchInput = document.getElementById("searchInput");
const searchButton = document.getElementById("searchButton");
const resetButton = document.getElementById("resetButton");

function runSearch() {
    const keyword = searchInput.value.toLowerCase().trim();

    if (keyword === "") {
        return;
    }

    displayRecommendations(getRecommendations(keyword));
}

searchButton.addEventListener("click", runSearch);

// Reset: clear input and results
resetButton.addEventListener("click", function () {
    searchInput.value = "";
    document.getElementById("resultsContainer").innerHTML = "";
    document.getElementById("recommendationResults").style.display = "none";
});
// Time zone by country (the country is the text after the comma in the place name)
const timeZones = {
    "switzerland": "Europe/Zurich",
    "norway": "Europe/Oslo",
    "new zealand": "Pacific/Auckland",
    "bhutan": "Asia/Thimphu",
    "japan": "Asia/Tokyo"
};

function getTimeZone(placeName) {
    const country = placeName.split(",").pop().trim().toLowerCase();
    return timeZones[country] || null;
}

// Update every clock on screen
function updateTimes() {
    document.querySelectorAll(".local-time[data-tz]").forEach(el => {
        const options = {
            timeZone: el.dataset.tz,
            hour12: true,
            hour: "numeric",
            minute: "numeric",
            second: "numeric"
        };
        el.textContent = "Local time: " + new Date().toLocaleTimeString("en-US", options);
    });
}

setInterval(updateTimes, 1000);