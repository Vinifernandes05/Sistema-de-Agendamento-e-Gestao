const authUi = (() => {
  const setMessage = (element, message, type = 'error') => {
    if (!element) return;
    element.textContent = message || '';
    element.classList.remove('error', 'success');
    if (message) element.classList.add(type);
  };

  const setBusy = (button, label) => {
    if (!button) return;
    button.disabled = true;
    button.textContent = label;
  };

  const resetBusy = (button, label) => {
    if (!button) return;
    button.disabled = false;
    button.textContent = label;
  };

  const redirectAfterLogin = (user) => {
    if (!user) return;
    if (user.role_id === 1) {
      window.location.href = './client-dashboard.html';
    } else if (user.role_id === 2) {
      window.location.href = './professional-dashboard.html';
    } else {
      window.location.href = './dashboard.html';
    }
  };

  return {
    setMessage,
    setBusy,
    resetBusy,
    redirectAfterLogin
  };
})();

window.authUi = authUi;
