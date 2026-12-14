
(function () {
    function addCsrfHeader(event) {
        const match = document.cookie.match(
            /(?:^|;\s*)zly_csrf_token=([^;]*)/
        );

        if (match) {
            event.detail.headers["X-CSRF-Token"] =
                decodeURIComponent(match[1]);
        }
    }

    document.addEventListener("htmx:configRequest", addCsrfHeader);
})();
