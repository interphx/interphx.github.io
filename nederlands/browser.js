/* oxlint-disable no-var, no-unused-vars, unicorn/prefer-query-selector -- This file tells what an old browser is missing, so it only uses what every browser has. */
(function () {
  function has(object, names) {
    return names.every(function (name) {
      return typeof object[name] === 'function';
    });
  }

  function isPattern(source, flags) {
    try {
      return Boolean(new RegExp(source, flags));
    } catch (_) {
      return false;
    }
  }

  function canStore() {
    try {
      window.localStorage.setItem('test', 'test');
      window.localStorage.removeItem('test');
      return true;
    } catch (_) {
      return false;
    }
  }

  function draws(property, value) {
    return Boolean(window.CSS && CSS.supports && CSS.supports(property, value));
  }

  /** What the app uses: the name, whether the app can start without it, and whether this browser has it */
  function features() {
    var list = Array.prototype;
    return [
      ['Modules', true, 'noModule' in document.createElement('script')],
      ['Array: at, findLast', true, has(list, ['at', 'findLast', 'findLastIndex'])],
      [
        'Array: toSorted, toReversed, toSpliced, with',
        true,
        has(list, ['toSorted', 'toReversed', 'toSpliced', 'with'])
      ],
      ['Object.fromEntries, Object.hasOwn', true, has(Object, ['fromEntries', 'hasOwn'])],
      ['String: replaceAll, matchAll', true, has(String.prototype, ['replaceAll', 'matchAll'])],
      ['RegExp: (?<=…), \\p{Letter}', true, isPattern('(?<=a)\\p{Letter}', 'u')],
      ['Intl.ListFormat', true, Boolean(window.Intl && Intl.ListFormat)],
      ['localStorage', true, canStore()],
      ['popover', false, 'popover' in HTMLElement.prototype],
      ['inert', false, 'inert' in HTMLElement.prototype],
      ['CSS: color-mix()', false, draws('color', 'color-mix(in srgb, red 50%, blue)')],
      ['CSS: svh, dvh', false, draws('height', '100svh') && draws('height', '100dvh')],
      [
        'CSS: :has()',
        false,
        Boolean(window.CSS && CSS.supports && CSS.supports('selector(:has(a))'))
      ],
      ['CSS: inset', false, draws('inset', '0')],
      ['CSS: @media (width < …)', false, window.matchMedia('(width > 1px)').matches],
      ['CSS: text-wrap', false, draws('text-wrap', 'balance')],
      ['speechSynthesis', false, 'speechSynthesis' in window]
    ];
  }

  function add(parent, tag, text) {
    var element = document.createElement(tag);
    element.textContent = text;
    parent.appendChild(element);
    return element;
  }

  function showFeatures(parent) {
    var list = add(parent, 'ul', '');
    features().forEach(function (feature) {
      var ending = feature[2]
        ? ''
        : feature[1]
          ? ' (nodig)'
          : ' (alleen voor het uiterlijk of de hulp)';
      add(list, 'li', (feature[2] ? '✓ ' : '✗ ') + feature[0] + ending);
    });
    add(parent, 'p', 'Scherm: ' + window.innerWidth + ' × ' + window.innerHeight);
    add(parent, 'p', 'Browser: ' + navigator.userAgent);
  }

  function pageIn(parent, title) {
    var page = add(parent, 'main', '');
    page.style.cssText = 'max-width: 40rem; padding: 1.5rem; overflow-wrap: anywhere;';
    add(page, 'h1', title);
    return page;
  }

  /** Instead of an empty screen, when the app has drawn nothing */
  function watch(root) {
    var errors = [];

    function showProblem() {
      if (root.firstChild) return;
      var page = pageIn(root, 'De app start niet');
      add(
        page,
        'p',
        'Misschien is deze browser te oud. Probeer een nieuwere versie, of een andere browser.'
      );
      errors.forEach(function (error) {
        add(page, 'p', 'Fout: ' + error);
      });
      showFeatures(page);
    }

    function note(message) {
      errors.push(message);
      window.setTimeout(showProblem, 500);
    }

    window.addEventListener(
      'error',
      function (event) {
        var target = event.target;
        if (event.message) note(event.message + ' (' + event.lineno + ':' + event.colno + ')');
        else if (target && target.src) note(target.src);
      },
      true
    );
    window.addEventListener('load', function () {
      window.setTimeout(showProblem, 5000);
    });
  }

  var root = document.getElementById('root');
  if (root) watch(root);
  else showFeatures(pageIn(document.body, 'Test van de browser'));
})();
