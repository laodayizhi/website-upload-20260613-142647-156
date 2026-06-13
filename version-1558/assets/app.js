(function () {
    function onReady(callback) {
        if (document.readyState === "loading") {
            document.addEventListener("DOMContentLoaded", callback);
        } else {
            callback();
        }
    }

    function initializeMenu() {
        var toggle = document.querySelector("[data-menu-toggle]");
        var nav = document.querySelector("[data-mobile-nav]");
        if (!toggle || !nav) {
            return;
        }
        toggle.addEventListener("click", function () {
            nav.classList.toggle("is-open");
        });
    }

    function initializeHero() {
        var root = document.querySelector("[data-hero]");
        if (!root) {
            return;
        }
        var slides = Array.prototype.slice.call(root.querySelectorAll("[data-hero-slide]"));
        var prev = root.querySelector("[data-hero-prev]");
        var next = root.querySelector("[data-hero-next]");
        var dotsRoot = root.querySelector("[data-hero-dots]");
        var index = 0;
        var timer = null;

        function render() {
            slides.forEach(function (slide, slideIndex) {
                slide.classList.toggle("is-active", slideIndex === index);
            });
            if (dotsRoot) {
                Array.prototype.slice.call(dotsRoot.children).forEach(function (dot, dotIndex) {
                    dot.classList.toggle("is-active", dotIndex === index);
                });
            }
        }

        function go(step) {
            index = (index + step + slides.length) % slides.length;
            render();
        }

        function restart() {
            if (timer) {
                window.clearInterval(timer);
            }
            timer = window.setInterval(function () {
                go(1);
            }, 5600);
        }

        if (dotsRoot) {
            slides.forEach(function (_, dotIndex) {
                var dot = document.createElement("button");
                dot.type = "button";
                dot.setAttribute("aria-label", "切换到第 " + (dotIndex + 1) + " 部");
                dot.addEventListener("click", function () {
                    index = dotIndex;
                    render();
                    restart();
                });
                dotsRoot.appendChild(dot);
            });
        }

        if (prev) {
            prev.addEventListener("click", function () {
                go(-1);
                restart();
            });
        }
        if (next) {
            next.addEventListener("click", function () {
                go(1);
                restart();
            });
        }
        render();
        restart();
    }

    function normalize(value) {
        return String(value || "").trim().toLowerCase();
    }

    function initializeSearch() {
        var forms = Array.prototype.slice.call(document.querySelectorAll("[data-search-form]"));
        if (!forms.length || !window.SITE_MOVIES) {
            return;
        }
        forms.forEach(function (form) {
            var input = form.querySelector("input");
            var panel = form.querySelector("[data-search-panel]");
            if (!input || !panel) {
                return;
            }

            function buildResults(keyword) {
                var q = normalize(keyword);
                panel.innerHTML = "";
                if (!q) {
                    panel.classList.remove("is-open");
                    return [];
                }
                var results = window.SITE_MOVIES.filter(function (movie) {
                    return normalize(movie.title + " " + movie.region + " " + movie.type + " " + movie.year + " " + movie.tags).indexOf(q) !== -1;
                }).slice(0, 10);
                results.forEach(function (movie) {
                    var link = document.createElement("a");
                    var root = document.body.getAttribute("data-root") || "./";
                    link.className = "search-result";
                    link.href = root + movie.link;
                    link.innerHTML = "<img src=\"" + root + movie.cover + "\" alt=\"" + movie.title.replace(/\"/g, "&quot;") + "\"><span><strong>" + movie.title + "</strong><span>" + movie.region + " · " + movie.year + " · " + movie.type + "</span></span>";
                    panel.appendChild(link);
                });
                if (!results.length) {
                    var empty = document.createElement("div");
                    empty.className = "empty-state";
                    empty.textContent = "没有找到匹配影片";
                    panel.appendChild(empty);
                }
                panel.classList.add("is-open");
                return results;
            }

            input.addEventListener("input", function () {
                buildResults(input.value);
            });
            form.addEventListener("submit", function (event) {
                event.preventDefault();
                var results = buildResults(input.value);
                if (results.length) {
                    window.location.href = results[0].link;
                }
            });
            document.addEventListener("click", function (event) {
                if (!form.contains(event.target)) {
                    panel.classList.remove("is-open");
                }
            });
        });
    }

    function initializeLocalFilter() {
        var input = document.querySelector("[data-local-filter]");
        if (!input) {
            return;
        }
        var cards = Array.prototype.slice.call(document.querySelectorAll("[data-card]"));
        input.addEventListener("input", function () {
            var q = normalize(input.value);
            cards.forEach(function (card) {
                var text = normalize([
                    card.getAttribute("data-title"),
                    card.getAttribute("data-region"),
                    card.getAttribute("data-type"),
                    card.getAttribute("data-year"),
                    card.getAttribute("data-tags")
                ].join(" "));
                card.classList.toggle("is-filtered-out", q && text.indexOf(q) === -1);
            });
        });
    }

    function initializePlayers() {
        var players = Array.prototype.slice.call(document.querySelectorAll("[data-player]"));
        players.forEach(function (frame) {
            var video = frame.querySelector("video");
            var button = frame.querySelector(".play-overlay");
            var streamUrl = frame.getAttribute("data-stream");
            var hls = null;
            var requested = false;
            if (!video || !button || !streamUrl) {
                return;
            }

            function attachStream() {
                if (video.getAttribute("data-ready") === "1") {
                    return;
                }
                video.setAttribute("data-ready", "1");
                if (video.canPlayType("application/vnd.apple.mpegurl")) {
                    video.src = streamUrl;
                } else if (window.Hls && window.Hls.isSupported()) {
                    hls = new window.Hls({
                        enableWorker: true,
                        lowLatencyMode: true,
                        backBufferLength: 90
                    });
                    hls.loadSource(streamUrl);
                    hls.attachMedia(video);
                    hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
                        if (requested) {
                            video.play().catch(function () {});
                        }
                    });
                    hls.on(window.Hls.Events.ERROR, function (_, data) {
                        if (!data || !data.fatal || !hls) {
                            return;
                        }
                        if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
                            hls.startLoad();
                        } else if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
                            hls.recoverMediaError();
                        } else {
                            hls.destroy();
                        }
                    });
                } else {
                    video.src = streamUrl;
                }
            }

            function play() {
                requested = true;
                attachStream();
                button.classList.add("is-hidden");
                video.controls = true;
                video.play().catch(function () {});
            }

            button.addEventListener("click", play);
            video.addEventListener("click", function () {
                if (video.paused) {
                    play();
                }
            });
            window.addEventListener("beforeunload", function () {
                if (hls) {
                    hls.destroy();
                    hls = null;
                }
            });
        });
    }

    onReady(function () {
        initializeMenu();
        initializeHero();
        initializeSearch();
        initializeLocalFilter();
        initializePlayers();
    });
})();
