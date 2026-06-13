(function () {
  var menuButton = document.querySelector('.menu-toggle');
  var mobilePanel = document.querySelector('.mobile-panel');
  if (menuButton && mobilePanel) {
    menuButton.addEventListener('click', function () {
      var expanded = menuButton.getAttribute('aria-expanded') === 'true';
      menuButton.setAttribute('aria-expanded', String(!expanded));
      mobilePanel.hidden = expanded;
      document.body.classList.toggle('menu-open', !expanded);
    });
  }

  document.querySelectorAll('img').forEach(function (image) {
    image.addEventListener('error', function () {
      image.classList.add('is-missing');
    }, { once: true });
  });

  document.querySelectorAll('[data-hero]').forEach(function (carousel) {
    var slides = Array.prototype.slice.call(carousel.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(carousel.querySelectorAll('.hero-dot'));
    if (slides.length < 2) {
      return;
    }
    var index = 0;
    var activate = function (next) {
      slides[index].classList.remove('is-active');
      dots[index].classList.remove('is-active');
      index = next;
      slides[index].classList.add('is-active');
      dots[index].classList.add('is-active');
    };
    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener('click', function () {
        activate(dotIndex);
      });
    });
    window.setInterval(function () {
      activate((index + 1) % slides.length);
    }, 5600);
  });

  document.querySelectorAll('[data-filter-area]').forEach(function (area) {
    var cards = Array.prototype.slice.call(area.querySelectorAll('.movie-card'));
    var buttons = Array.prototype.slice.call(area.querySelectorAll('.filter-bar button'));
    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        buttons.forEach(function (item) {
          item.classList.remove('is-active');
        });
        button.classList.add('is-active');
        var year = button.getAttribute('data-filter-year');
        var type = button.getAttribute('data-filter-type');
        cards.forEach(function (card) {
          var show = true;
          if (year) {
            show = card.getAttribute('data-year') === year;
          }
          if (type) {
            show = card.getAttribute('data-type') === type;
          }
          if (button.hasAttribute('data-filter-all')) {
            show = true;
          }
          card.hidden = !show;
        });
      });
    });
  });
})();
