(function () {
  const buildDashboardUi = (options = {}) => {
    const {
      sidebarSelector = '.sidebar',
      navSelector = '.sidebar li[data-view]',
      viewSelector = '.view',
      mobileNavToggleId = 'mobileNavToggle',
      themeToggleConfig = {},
      notificationConfig = {}
    } = options;

    const sidebar = document.querySelector(sidebarSelector);
    const navItems = document.querySelectorAll(navSelector);
    const views = document.querySelectorAll(viewSelector);
    const mobileNavToggle = document.getElementById(mobileNavToggleId);

    const setActiveView = (viewName) => {
      views.forEach((section) => {
        const matches = section.id === `view${viewName.charAt(0).toUpperCase()}${viewName.slice(1)}`;
        section.classList.toggle('active', matches);
        section.classList.toggle('hidden', !matches);
      });

      navItems.forEach((item) => {
        item.classList.toggle('active', item.dataset.view === viewName);
      });

      if (window.innerWidth <= 900 && sidebar) {
        sidebar.classList.remove('open');
      }
    };

    const bindNavigation = () => {
      navItems.forEach((item) => {
        item.addEventListener('click', () => setActiveView(item.dataset.view));
      });

      if (mobileNavToggle) {
        mobileNavToggle.addEventListener('click', () => sidebar?.classList.toggle('open'));
      }

      document.addEventListener('click', (event) => {
        if (!sidebar || !mobileNavToggle) return;
        const clickedInsideSidebar = sidebar.contains(event.target);
        const clickedToggle = event.target === mobileNavToggle || mobileNavToggle.contains(event.target);
        if (!clickedInsideSidebar && !clickedToggle && window.innerWidth <= 900) {
          sidebar.classList.remove('open');
        }
      });
    };

    const applyTheme = (theme) => {
      document.body.classList.toggle('dark-mode', theme === 'dark');
      document.body.setAttribute('data-theme', theme === 'dark' ? 'dark' : 'light');
    };

    const bindTheme = () => {
      const { lightId, darkId, defaultTheme = 'light' } = themeToggleConfig;
      const lightInput = lightId ? document.getElementById(lightId) : null;
      const darkInput = darkId ? document.getElementById(darkId) : null;

      if (lightInput && darkInput) {
        const update = (theme) => {
          applyTheme(theme);
          lightInput.checked = theme === 'light';
          darkInput.checked = theme === 'dark';
        };

        lightInput.addEventListener('change', () => update('light'));
        darkInput.addEventListener('change', () => update('dark'));
        update(defaultTheme);
      }
    };

    const bindNotificationState = () => {
      const { toggleId, labelId, cardId, defaultChecked = true } = notificationConfig;
      const toggle = toggleId ? document.getElementById(toggleId) : null;
      const label = labelId ? document.getElementById(labelId) : null;
      const card = cardId ? document.getElementById(cardId) : null;

      if (!toggle || !label) return;

      const update = () => {
        label.textContent = toggle.checked ? 'Ativo' : 'Desativado';
        label.style.color = toggle.checked ? '#2563EB' : '#6B7280';
      };

      toggle.addEventListener('change', () => {
        update();
        if (card) {
          card.classList.add('active');
          setTimeout(() => card.classList.remove('active'), 900);
        }
      });

      toggle.checked = defaultChecked;
      update();
    };

    bindNavigation();
    bindTheme();
    bindNotificationState();

    return {
      setActiveView,
      applyTheme
    };
  };

  window.dashboardUi = {
    buildDashboardUi
  };
})();
