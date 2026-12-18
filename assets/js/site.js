/* Lawtech · comportamiento común del prototipo
   - Estados de página (filtros de Noticias, logos color/verde, formulario de Contacto):
     cada estado está pre-renderizado en un <template data-state="..."> y los botones
     con data-goto-state="..." reemplazan el bloque marcado con [data-state-root]. */
(function () {
  'use strict';
  function go(name, trigger) {
    var tpl = document.querySelector('template[data-state="' + CSS.escape(name) + '"]');
    var root = document.querySelector('[data-state-root]');
    if (!tpl || !root) return;
    var next = tpl.content.firstElementChild.cloneNode(true);
    next.setAttribute('data-state-root', '');
    var y = window.scrollY;
    root.replaceWith(next);
    window.scrollTo(0, y);
    document.dispatchEvent(new CustomEvent('lt:state', { detail: { state: name } }));
    var again = next.querySelector('[data-goto-state="' + CSS.escape(name) + '"]');
    if (again && trigger && trigger.matches(':focus-visible')) again.focus({ preventScroll: true });
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-goto-state]');
    if (!t) return;
    e.preventDefault();
    go(t.getAttribute('data-goto-state'), t);
  });
  window.LT = { go: go };
})();
