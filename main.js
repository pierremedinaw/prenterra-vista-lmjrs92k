const menu = document.getElementById('menu');
const hamburguesa = document.querySelector('.hamburguesa');
const grupos = [...document.querySelectorAll('.grupo')];
const escritorio = matchMedia('(min-width:1101px) and (hover:hover)');

const abrir = (g, si) => {
  g.classList.toggle('abierto', si);
  g.firstElementChild.setAttribute('aria-expanded', si);
  // En escritorio solo queda abierto un desplegable.
  if (si && escritorio.matches) grupos.forEach(x => x !== g && abrir(x, false));
};
document.addEventListener('click', ev => escritorio.matches && grupos.forEach(g => g.contains(ev.target) || abrir(g, false)));
const alternarMenu = si => {
  menu.classList.toggle('abierto', si);
  hamburguesa.setAttribute('aria-expanded', si);
};
hamburguesa.addEventListener('click', () => alternarMenu(!menu.classList.contains('abierto')));

for (const g of grupos) {
  // Con ratón se abre al pasar por encima; el clic sirve para táctil y teclado.
  g.addEventListener('mouseenter', () => escritorio.matches && abrir(g, true));
  g.addEventListener('mouseleave', () => escritorio.matches && abrir(g, false));
  g.firstElementChild.addEventListener('click', ev => {
    const conRaton = escritorio.matches && ev.detail > 0;
    abrir(g, conRaton || !g.classList.contains('abierto'));
  });
  g.addEventListener('focusout', ev => {
    if (escritorio.matches && ev.relatedTarget && !g.contains(ev.relatedTarget)) abrir(g, false);
  });
}
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') {
    grupos.forEach(g => abrir(g, false));
    alternarMenu(false);
  }
});

const puntos = [...document.querySelectorAll('.puntos a')];
if (puntos.length) {
  const obs = new IntersectionObserver(entradas => entradas.forEach(x => {
    if (!x.isIntersecting) return;
    puntos.forEach(p => {
      const si = p.hash === '#' + x.target.id;
      p.classList.toggle('actual', si);
      if (si) p.setAttribute('aria-current', 'true');
      else p.removeAttribute('aria-current');
    });
  }), { threshold: 0.6 });
  document.querySelectorAll('.panel').forEach(s => obs.observe(s));
}

// Vídeo de la portada (spec 003): no arranca si se pide menos movimiento o ahorro de datos.
const video = document.querySelector('#video video');
const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches || navigator.connection?.saveData;
if (video && !quieto) {
  const pausa = video.nextElementSibling;
  const t = JSON.parse(pausa.dataset.textos);
  const marcar = () => {
    pausa.classList.toggle('parado', video.paused);
    pausa.setAttribute('aria-label', video.paused ? t.reanudar : t.pausar);
  };
  video.addEventListener('play', marcar);
  video.addEventListener('pause', marcar);
  pausa.addEventListener('click', () => video.paused ? video.play() : video.pause());
  video.play().then(() => { pausa.hidden = false; }, () => {});
}

const form = document.getElementById('formulario');
form?.addEventListener('submit', ev => {
  ev.preventDefault();
  const estado = form.querySelector('[role=status]');
  const email = form.dataset.email;
  const t = JSON.parse(form.dataset.textos);
  if (!email) {
    estado.textContent = t.inactivo;
    return;
  }
  const d = Object.fromEntries(new FormData(form));
  const cuerpo = `${t.nombre}: ${d.nombre}\n${t.contacto}: ${d.contacto}\n${t.tipo}: ${d.tipo}\n\n${d.mensaje}`;
  location.href = `mailto:${email}?subject=${encodeURIComponent(`${t.asunto}: ${d.tipo}`)}&body=${encodeURIComponent(cuerpo)}`;
  estado.textContent = t.abierto;
});

// Visor de la galería de proyectos (spec 009): sin JavaScript, el enlace abre la foto.
const visor = document.querySelector('.visor');
if (visor) {
  const [cerrar, foto, pie] = visor.children;
  document.querySelectorAll('.galeria a').forEach(a => a.addEventListener('click', ev => {
    ev.preventDefault();
    foto.src = a.href;
    foto.alt = a.firstElementChild.alt;
    pie.textContent = a.nextElementSibling.textContent;
    visor.showModal();
  }));
  cerrar.addEventListener('click', () => visor.close());
  visor.addEventListener('click', ev => ev.target === visor && visor.close());
}
