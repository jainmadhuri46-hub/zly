
document.addEventListener("DOMContentLoaded", function () {
    // Tab switching
    document.querySelectorAll("[data-tab]").forEach(function (button) {
        button.addEventListener("click", function () {
            const tabId = button.dataset.tab;

            document.querySelectorAll(".tab-panel").forEach(function (panel) {
                panel.classList.remove("active-panel");
            });

            document.querySelectorAll(".tab-btn").forEach(function (tab) {
                tab.classList.remove("active-tab");
            });

            const panel = document.getElementById("tab-" + tabId);
            if (panel) panel.classList.add("active-panel");
            button.classList.add("active-tab");
        });
    });

    // QR code download
    document.querySelectorAll("[data-download-qr]").forEach(function (button) {
        button.addEventListener("click", function () {
            const linkId = button.dataset.linkId;
            const filename = button.dataset.filename || "qr-code";

            fetch("/api/v1/links/" + encodeURIComponent(linkId) + "/qrcode", {
                credentials: "same-origin"
            })
                .then(function (response) {
                    if (!response.ok) throw new Error("QR download failed");
                    return response.blob();
                })
                .then(function (blob) {
                    const url = URL.createObjectURL(blob);
                    const anchor = document.createElement("a");
                    anchor.href = url;
                    anchor.download = filename + ".png";
                    document.body.appendChild(anchor);
                    anchor.click();
                    anchor.remove();
                    URL.revokeObjectURL(url);
                })
                .catch(function (error) {
                    console.error(error);
                    alert("Failed to download QR code");
                });
        });
    });

    // Copy short code
    document.querySelectorAll("[data-copy-code]").forEach(function (button) {
        button.addEventListener("click", function () {
            const code = button.dataset.copyCode;

            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(code)
                    .then(function () {
                        button.textContent = "Copied!";
                    })
                    .catch(function () {
                        alert("Unable to copy. Please copy manually: " + code);
                    });
            } else {
                alert("Please copy this code: " + code);
            }
        });
    });

    // Load link analytics
    const linkIdElement = document.querySelector('meta[name="link-id"]');
    if (!linkIdElement) return;

    const linkId = linkIdElement.content;
    if (!linkId) return;

    fetch("/api/v1/links/" + encodeURIComponent(linkId) + "/analytics", {
        credentials: "same-origin"
    })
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

            const clicks = data.clicks_over_time || [];
            const browsers = data.browsers || [];
            const devices = data.devices || [];
            const referrers = data.top_referrers || [];

            // Clicks over time
            new Chart(document.getElementById("clicksChart"), {
                type: "line",
                data: {
                    labels: clicks.map(function (item) {
                        return item.date;
                    }),
                    datasets: [{
                        label: "Clicks",
                        data: clicks.map(function (item) {
                            return item.count;
                        }),
                        borderColor: "#22c55e",
                        backgroundColor: "rgba(34,197,94,0.08)",
                        fill: true,
                        tension: 0.4
                    }]
                },
                options: {
                    responsive: true,
                    plugins: { legend: { display: false } },
                    scales: {
                        x: { ticks: { color: "#9a968f" } },
                        y: { ticks: { color: "#9a968f" } }
                    }
                }
            });

            // Browsers
            new Chart(document.getElementById("browsersChart"), {
                type: "doughnut",
                data: {
                    labels: browsers.map(function (item) {
                        return item.browser;
                    }),
                    datasets: [{
                        data: browsers.map(function (item) {
                            return item.count;
                        }),
                        backgroundColor: [
                            "#22c55e",
                            "#16a34a",
                            "#4ade80",
                            "#86efac",
                            "#bbf7d0"
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: "bottom",
                            labels: { color: "#9a968f" }
                        }
                    }
                }
            });

            // Devices
            new Chart(document.getElementById("devicesChart"), {
                type: "doughnut",
                data: {
                    labels: devices.map(function (item) {
                        return item.device;
                    }),
                    datasets: [{
                        data: devices.map(function (item) {
                            return item.count;
                        }),
                        backgroundColor: [
                            "#22c55e",
                            "#4ade80",
                            "#86efac"
                        ]
                    }]
                },
                options: {
                    responsive: true,
                    plugins: {
                        legend: {
                            position: "bottom",
                            labels: { color: "#9a968f" }
                        }
                    }
                }
            });

            // Top referrers
            const refList = document.getElementById("referrers-list");
            if (!refList) return;

            refList.textContent = "";

            if (referrers.length === 0) {
                const message = document.createElement("p");
                message.style.cssText =
                    "color:var(--zly-muted);font-family:'Space Grotesk',sans-serif;font-size:0.65rem;letter-spacing:0.05em;";
                message.textContent = "NO REFERRER DATA YET";
                refList.appendChild(message);
            } else {
                referrers.forEach(function (item) {
                    const row = document.createElement("div");
                    row.style.cssText =
                        "display:flex;justify-content:space-between;padding:0.375rem 0;border-bottom:1px solid rgba(244,240,234,0.06);";

                    const domain = document.createElement("span");
                    domain.textContent = item.domain;

                    const count = document.createElement("span");
                    count.style.cssText =
                        "color:var(--zly-muted);font-family:'Space Mono',monospace;font-size:0.7rem;";
                    count.textContent = String(item.count);

                    row.appendChild(domain);
                    row.appendChild(count);
                    refList.appendChild(row);
                });
            }
        })
        .catch(function (error) {
            console.error("Link analytics error:", error);

            const totalClicks = document.getElementById("total-clicks");
            if (totalClicks) totalClicks.textContent = "ERR";

            document.querySelectorAll("#stats-cards .zly-card").forEach(function (card) {
                card.style.borderColor = "rgba(239,68,68,0.3)";
            });
        });
});
