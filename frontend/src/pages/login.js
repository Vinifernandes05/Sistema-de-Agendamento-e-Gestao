document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("loginForm");
  const errorElement = document.getElementById("erro");
  const loginMessageElement = document.getElementById("loginMessage");
  const emailInput = document.getElementById("email");
  const senhaInput = document.getElementById("senha");
  const submitButton = form ? form.querySelector('button[type="submit"]') : null;
  const resendConfirmationBtn = document.getElementById("resendConfirmationBtn");
  const forgotPasswordBtn = document.getElementById("forgotPasswordBtn");

  const isEmailValid = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  if (authService.isAuthenticated()) {
    const user = JSON.parse(localStorage.getItem("user"));
    authUi.redirectAfterLogin(user);
    return;
  }

  const showError = (message) => {
    authUi.setMessage(errorElement, message, "error");
    if (emailInput) {
      emailInput.classList.toggle("error-input", Boolean(message));
    }
    if (senhaInput) {
      senhaInput.classList.toggle("error-input", Boolean(message));
    }
  };

  const showLoginMessage = (message) => {
    if (loginMessageElement) {
      loginMessageElement.textContent = message || "";
      loginMessageElement.style.display = message ? "block" : "none";
    }
  };

  const toggleResendConfirmation = (visible) => {
    if (resendConfirmationBtn) {
      resendConfirmationBtn.style.display = visible ? "block" : "none";
    }
  };

  const resetSubmitButton = () => {
    if (submitButton) {
      authUi.resetBusy(submitButton, "Entrar");
    }
  };

  const pendingLoginMessage = sessionStorage.getItem("loginMessage");
  if (pendingLoginMessage) {
    showLoginMessage(pendingLoginMessage);
    sessionStorage.removeItem("loginMessage");
  }

  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    showError("");
    showLoginMessage("");
    toggleResendConfirmation(false);

    if (submitButton) {
      authUi.setBusy(submitButton, "Entrando...");
    }

    const email = emailInput ? emailInput.value.trim() : "";
    const senha = senhaInput ? senhaInput.value.trim() : "";

    if (!email || !senha) {
      showError("Por favor, preencha email e senha.");
      resetSubmitButton();
      return;
    }

    if (!isEmailValid(email)) {
      showError("Por favor, informe um email válido.");
      resetSubmitButton();
      return;
    }

    if (senha.length < 6) {
      showError("A senha deve ter pelo menos 6 caracteres.");
      resetSubmitButton();
      return;
    }

    try {
      await authService.login(email, senha);
      const user = JSON.parse(localStorage.getItem("user"));
      authUi.redirectAfterLogin(user);
    } catch (error) {
      showError(error.message || "Erro ao autenticar");
      toggleResendConfirmation(error.codigo === "EMAIL_NAO_CONFIRMADO");
    } finally {
      resetSubmitButton();
    }
  });

  if (resendConfirmationBtn) {
    resendConfirmationBtn.addEventListener("click", async () => {
      const email = emailInput ? emailInput.value.trim() : "";
      if (!isEmailValid(email)) {
        showError("Informe um email válido para reenviar a confirmação.");
        return;
      }

      try {
        authUi.setBusy(resendConfirmationBtn, "Reenviando...");
        const res = await authService.resendConfirmation(email);
        showError(res.mensagem || "Enviamos um novo link de confirmação para seu email.");
      } catch (error) {
        showError(error.message || "Não foi possível reenviar a confirmação.");
      } finally {
        authUi.resetBusy(resendConfirmationBtn, "Reenviar confirmação");
      }
    });
  }

  if (forgotPasswordBtn) {
    forgotPasswordBtn.addEventListener("click", async () => {
      showError("");
      const email = emailInput ? emailInput.value.trim() : "";
      if (!isEmailValid(email)) {
        showError("Digite seu email no campo acima para recuperar a senha.");
        return;
      }

      try {
        authUi.setBusy(forgotPasswordBtn, "Enviando...");
        const res = await authService.requestPasswordReset(email);
        showLoginMessage(res.mensagem || "Enviamos um link de redefinição de senha para seu email.");
      } catch (error) {
        showError(error.message || "Não foi possível enviar a recuperação de senha.");
      } finally {
        authUi.resetBusy(forgotPasswordBtn, "Esqueceu sua senha?");
      }
    });
  }
});
