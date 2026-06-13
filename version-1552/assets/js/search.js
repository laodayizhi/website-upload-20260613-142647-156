(function () {
  var list = window.SITE_MOVIES || [];
  var form = document.querySelector('[data-search-form]');
  var input = form ? form.querySelector('input[name="q"]') : null;
  var results = document.querySelector('[data-search-results]');
  var tagBar = document.querySelector('[data-search-tags]');

  var params = new URLSearchParams(window.location.search);
  var initialQuery = params.get('q') || '';
  if (input) {
    input.value = initialQuery;
  }

  var escapeText = function (value) {
    return String(value || '').replace(/[&<>"']/g, function (char) {
      return {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
      }[char];
    });
  };

  var render = function (query) {
    if (!results) {
      return;
    }
    var words = String(query || '').trim().toLowerCase().split(/\s+/).filter(Boolean);
    var pool = list;
    if (words.length) {
      pool = list.filter(function (item) {
        var haystack = [item.title, item.type, item.region, item.year, item.genre, item.tags, item.oneLine].join(' ').toLowerCase();
        return words.every(function (word) {
          return haystack.indexOf(word) !== -1;
        });
      });
    }
    var visible = pool.slice(0, 96);
    if (!visible.length) {
      results.innerHTML = '<div class="empty-state"><h2>未找到匹配内容</h2><p>可以尝试更换影片名称、年份、地区或类型关键词。</p></div>';
      return;
    }
    results.innerHTML = visible.map(function (item) {
      return '<article class="movie-card">' +
        '<a href="' + escapeText(item.url) + '" aria-label="' + escapeText(item.title) + '">' +
        '<div class="poster-frame"><img src="' + escapeText(item.poster) + '" alt="' + escapeText(item.title) + '" loading="lazy"><span class="score-pill">' + escapeText(item.score) + '</span></div>' +
        '<div class="card-content"><h3>' + escapeText(item.title) + '</h3>' +
        '<p class="card-line">' + escapeText(item.oneLine) + '</p>' +
        '<div class="meta-row"><span>' + escapeText(item.year) + '</span><span>' + escapeText(item.region) + '</span><span>' + escapeText(item.type) + '</span></div>' +
        '<div class="tag-row"><span>' + escapeText(item.genre) + '</span></div></div>' +
        '</a></article>';
    }).join('');
    results.querySelectorAll('img').forEach(function (image) {
      image.addEventListener('error', function () {
        image.classList.add('is-missing');
      }, { once: true });
    });
  };

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var query = input ? input.value : '';
      var nextUrl = new URL(window.location.href);
      if (query.trim()) {
        nextUrl.searchParams.set('q', query.trim());
      } else {
        nextUrl.searchParams.delete('q');
      }
      window.history.replaceState({}, '', nextUrl.toString());
      render(query);
    });
  }

  if (tagBar) {
    tagBar.addEventListener('click', function (event) {
      var button = event.target.closest('button[data-query]');
      if (!button) {
        return;
      }
      var query = button.getAttribute('data-query') || '';
      if (input) {
        input.value = query;
      }
      render(query);
    });
  }

  render(initialQuery);
})();
