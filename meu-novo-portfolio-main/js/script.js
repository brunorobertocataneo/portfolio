document.addEventListener('DOMContentLoaded', () => {
	const root = document.documentElement;
	const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

	const yearEl = document.querySelector('[data-year]');
	if (yearEl) yearEl.textContent = new Date().getFullYear();

	const themeToggle = document.querySelector('[data-theme-toggle]');

	const updateThemeIcon = theme => {
		if (!themeToggle) return;
		const icon = themeToggle.querySelector('i');
		if (!icon) return;
		if (theme === 'light') {
			icon.classList.remove('fa-moon');
			icon.classList.add('fa-sun');
		} else {
			icon.classList.remove('fa-sun');
			icon.classList.add('fa-moon');
		}
	};

	if (themeToggle) {
		const current = root.getAttribute('data-theme') || 'dark';
		updateThemeIcon(current);

		themeToggle.addEventListener('click', () => {
			const next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
			root.setAttribute('data-theme', next);
			localStorage.setItem('theme', next);
			updateThemeIcon(next);
		});
	}

	const subtitle = document.querySelector('[data-typing]');
	if (subtitle && !prefersReducedMotion) {
		const text = subtitle.textContent.trim();
		subtitle.textContent = '';
		text.split('').forEach((letter, index) => {
			setTimeout(() => {
				subtitle.textContent += letter;
			}, 80 * index);
		});
	}

	const hamburger = document.querySelector('[data-toggle="nav"]');
	const nav = document.querySelector('[data-nav]');

	if (hamburger && nav) {
		hamburger.addEventListener('click', () => {
			const isOpen = nav.classList.toggle('is-open');
			hamburger.classList.toggle('is-open', isOpen);
			hamburger.setAttribute('aria-expanded', String(isOpen));
		});

		nav.querySelectorAll('a[href^="#"]').forEach(link => {
			link.addEventListener('click', () => {
				nav.classList.remove('is-open');
				hamburger.classList.remove('is-open');
				hamburger.setAttribute('aria-expanded', 'false');
			});
		});
	}

	const projectCards = [...document.querySelectorAll('.project-card')];
	const projectFilters = [...document.querySelectorAll('.project-filter')];
	const projectsMore = document.querySelector('.projects-more');
	const projectsMoreBtn = document.querySelector('.projects-more-btn');
	const projectsStatus = document.querySelector('.projects-status');
	const PROJECTS_PREVIEW = 6;
	let projectFilter = 'todos';
	let projectsExpanded = false;

	const renderProjects = () => {
		const matches = projectCards.filter(card => projectFilter === 'todos' || card.dataset.category === projectFilter);
		// Prévia só em "Todos": nas categorias há poucos itens, então mostra tudo
		const limit = projectFilter === 'todos' && !projectsExpanded ? PROJECTS_PREVIEW : Infinity;
		projectCards.forEach(card => { card.hidden = true; });
		matches.forEach((card, i) => { card.hidden = i >= limit; });

		if (projectsMore && projectsMoreBtn) {
			projectsMore.hidden = matches.length <= PROJECTS_PREVIEW || projectFilter !== 'todos';
			projectsMoreBtn.setAttribute('aria-expanded', String(projectsExpanded));
			projectsMoreBtn.textContent = projectsExpanded ? 'Mostrar menos' : `Ver todos os projetos (${matches.length})`;
		}
		if (projectsStatus) {
			projectsStatus.textContent = `${Math.min(matches.length, limit)} projetos exibidos`;
		}
	};

	projectFilters.forEach(button => {
		button.addEventListener('click', () => {
			projectFilter = button.dataset.filter;
			projectFilters.forEach(b => {
				const active = b === button;
				b.classList.toggle('is-active', active);
				b.setAttribute('aria-pressed', String(active));
			});
			renderProjects();
		});
	});

	projectsMoreBtn?.addEventListener('click', () => {
		const wasExpanded = projectsExpanded;
		projectsExpanded = !projectsExpanded;
		renderProjects();
		if (wasExpanded) {
			document.getElementById('projetos')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
		} else {
			projectCards[PROJECTS_PREVIEW]?.querySelector('.project-link')?.focus({ preventScroll: true });
		}
	});

	if (projectCards.length) renderProjects();

	const hobbiesViewport = document.querySelector('.hobbies-viewport');
	const hobbiesTrack = document.querySelector('.hobbies-track');
	const hobbiesPrev = document.querySelector('.hobbies-control-prev');
	const hobbiesNext = document.querySelector('.hobbies-control-next');

	if (hobbiesViewport && hobbiesTrack && hobbiesPrev && hobbiesNext) {
		const cards = Array.from(hobbiesTrack.querySelectorAll('.hobby-card'));
		if (cards.length > 0) {
			const behavior = prefersReducedMotion ? 'auto' : 'smooth';
			const getStep = () => cards.length < 2
				? cards[0].getBoundingClientRect().width
				: cards[1].getBoundingClientRect().left - cards[0].getBoundingClientRect().left;

			// Rola a partir da posição atual, então funciona mesmo depois de a pessoa rolar com o mouse ou o dedo.
			const scrollHobbies = direction => {
				const max = hobbiesViewport.scrollWidth - hobbiesViewport.clientWidth;
				const left = hobbiesViewport.scrollLeft;
				if (direction > 0 && left >= max - 1) return hobbiesViewport.scrollTo({ left: 0, behavior });
				if (direction < 0 && left <= 1) return hobbiesViewport.scrollTo({ left: max, behavior });
				hobbiesViewport.scrollBy({ left: direction * getStep(), behavior });
			};

			hobbiesNext.addEventListener('click', () => scrollHobbies(1));
			hobbiesPrev.addEventListener('click', () => scrollHobbies(-1));
		}
	}

	// Habilidades: cards entram em sequência ao aparecer na tela.
	const skillsGrid = document.querySelector('#habilidades .skills-columns');
	if (skillsGrid && 'IntersectionObserver' in window && !prefersReducedMotion) {
		skillsGrid.classList.add('skills-animate');
		const skillObserver = new IntersectionObserver((entries, observer) => {
			entries.forEach(entry => {
				if (!entry.isIntersecting) return;
				entry.target.classList.add('is-visible');
				observer.unobserve(entry.target);
			});
		}, { threshold: 0.15 });
		skillsGrid.querySelectorAll('.skill-card').forEach((card, i) => {
			card.style.setProperty('--delay', `${(i % 3) * 0.12}s`);
			skillObserver.observe(card);
		});
	}
});
