
document.addEventListener("DOMContentLoaded", function () {
    const linkIdElement = document.querySelector('meta[name="link-id"]');
    if (!linkIdElement) return;

    const linkId = linkIdElement.content;
    if (!linkId) return;

    fetch("/api/v1/links/" + encodeURIComponent(linkId) + "/analytics")
        .then(function (response) {
            if (!response.ok) {
                throw new Error("Analytics request failed: " + response.status);
            }
            return response.json();
        })
        .then(function (data) {
            const totalClicks = document.getElementById("total-clicks");
            if (totalClicks) {
                totalClicks.textContent = data.total_clicks ?? 0;
            }

            if (typeof Chart === "undefined") {
                throw new Error("Chart.js is not loaded");
            }

            // Charts and referrer rendering will be added
            // after we confirm the analytics data loads.
        })
        .catch(function (error) {
            console.error("Link analytics error:", error);

            const totalClicks = document.getElementById("total-clicks");
            if (totalClicks) totalClicks.textContent = "ERR";
        });
});
