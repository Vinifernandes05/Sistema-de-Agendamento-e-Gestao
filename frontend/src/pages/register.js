document.addEventListener("DOMContentLoaded", () => {
  const form = document.getElementById("registerForm");
  const nomeInput = document.getElementById("nome");
  const emailInput = document.getElementById("email");
  const telefoneInput = document.getElementById("telefone");
  const nascimentoInput = document.getElementById("data_nascimento");
  const senhaInput = document.getElementById("senha");
  const confirmSenhaInput = document.getElementById("confirmSenha");
  const fotoBase64Input = document.getElementById("fotoBase64");
  const emailValidation = document.getElementById("emailValidation");
  const telefoneValidation = document.getElementById("telefoneValidation");
  const birthValidation = document.getElementById("birthValidation");
  const submitButton = form ? form.querySelector('button[type="submit"]') : null;
  
  const themeToggle = document.getElementById("themeToggle");
  const errorElement = document.getElementById("registerError");
  const body = document.body;

  const updateTheme = (dark) => {
    body.classList.toggle("dark-mode", dark);
    body.setAttribute("data-theme", dark ? "dark" : "light");
  };

  const isEmailValid = (email) => {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  };

  const normalizePhone = (value) => value.replace(/\D/g, "");

  const isBrazilianMobileValid = (value) => {
    let digits = normalizePhone(value);
    if (digits.startsWith("55") && digits.length === 13) digits = digits.slice(2);
    if (digits.length !== 11) return false;
    const ddd = Number(digits.slice(0, 2));
    return ddd >= 11 && ddd <= 99 && digits[2] === "9";
  };

  const calculateAge = (dateValue) => {
    if (!dateValue || dateValue.length !== 10) return null;
    const birth = new Date(`${dateValue}T00:00:00`);
    if (Number.isNaN(birth.getTime())) return null;

    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) age -= 1;
    return age;
  };

  const setFieldState = (input, element, message, success = false) => {
    element.textContent = message;
    element.classList.toggle("success", Boolean(success && message));
    input.classList.toggle("invalid-input", Boolean(message && !success));
    input.classList.toggle("valid-input", Boolean(message && success));
  };

  const showError = (message) => {
    authUi.setMessage(errorElement, message, "error");
  };

  const resetSubmitButton = () => {
    if (submitButton) {
      authUi.resetBusy(submitButton, "Criar conta");
    }
  };

  const setProfilePicError = (isError) => {
    const profilePicPreview = document.getElementById("profilePicPreview");
    if (profilePicPreview) {
      profilePicPreview.style.borderColor = isError ? "#dc2626" : "#e5e7eb";
    }
  };

  const validateEmailField = () => {
    const email = emailInput.value.trim();
    if (!email) {
      setFieldState(emailInput, emailValidation, "");
      return false;
    }
    if (!isEmailValid(email)) {
      setFieldState(emailInput, emailValidation, "Insira um email válido.");
      return false;
    }
    setFieldState(emailInput, emailValidation, "Email válido.", true);
    return true;
  };

  const validatePhoneField = () => {
    const telefone = telefoneInput.value.trim();
    if (!telefone) {
      setFieldState(telefoneInput, telefoneValidation, "");
      return false;
    }
    if (!isBrazilianMobileValid(telefone)) {
      setFieldState(telefoneInput, telefoneValidation, "Insira um número de celular válido.");
      return false;
    }
    setFieldState(telefoneInput, telefoneValidation, "Celular válido.", true);
    return true;
  };

  const validateBirthField = () => {
    const age = calculateAge(nascimentoInput.value);
    if (age === null) {
      setFieldState(nascimentoInput, birthValidation, "");
      return false;
    }
    if (age < 18) {
      setFieldState(nascimentoInput, birthValidation, "Plataforma valida apenas para maiores de 18 anos!");
      return false;
    }
    if (age > 100) {
      setFieldState(nascimentoInput, birthValidation, "Data inválida");
      return false;
    }
    setFieldState(nascimentoInput, birthValidation, "Data válida.", true);
    return true;
  };

  if (themeToggle) {
    themeToggle.addEventListener("change", (event) => {
      updateTheme(event.target.checked);
    });
  }

  if (emailInput) emailInput.addEventListener("input", validateEmailField);
  if (telefoneInput) telefoneInput.addEventListener("input", validatePhoneField);
  if (nascimentoInput) {
    nascimentoInput.addEventListener("input", validateBirthField);
    nascimentoInput.addEventListener("change", validateBirthField);
  }

  if (!form) return;

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    showError("");
    setProfilePicError(false);

    const nome = nomeInput ? nomeInput.value.trim() : "";
    const email = emailInput ? emailInput.value.trim() : "";
    const telefone = telefoneInput ? telefoneInput.value.trim() : "";
    const data_nascimento = nascimentoInput ? nascimentoInput.value : "";
    const senha = senhaInput ? senhaInput.value.trim() : "";
    const confirmSenha = confirmSenhaInput ? confirmSenhaInput.value.trim() : "";
    const foto_perfil = fotoBase64Input ? fotoBase64Input.value : "";

    if (!foto_perfil) {
      setProfilePicError(true);
      showError("Atenção: Você precisa escolher uma Foto de Perfil!");
      return;
    }

    if (!nome) {
      showError("Atenção: Falta preencher o seu Nome Completo!");
      return;
    }
    if (!email) {
      showError("Atenção: Falta preencher o seu Email!");
      return;
    }
    if (!telefone) {
      showError("Atenção: Falta preencher o seu Telefone!");
      return;
    }
    if (!data_nascimento) {
      showError("Atenção: Falta preencher a sua Data de Nascimento!");
      return;
    }
    if (!senha) {
      showError("Atenção: Falta preencher a Senha!");
      return;
    }
    if (!confirmSenha) {
      showError("Atenção: Falta Confirmar a Senha!");
      return;
    }

    if (!validateEmailField()) {
      showError("Atenção: Informe um email válido.");
      return;
    }
    if (!validatePhoneField()) {
      showError("Atenção: Informe um número de celular válido.");
      return;
    }
    if (!validateBirthField()) {
      showError(birthValidation.textContent || "Atenção: Informe uma data de nascimento válida.");
      return;
    }

    if (senha.length < 6) {
      showError("Atenção: A senha deve ter pelo menos 6 caracteres.");
      return;
    }

    if (senha !== confirmSenha) {
      showError("Atenção: As senhas não coincidem.");
      return;
    }

    try {
      if (submitButton) {
        authUi.setBusy(submitButton, "Criando conta...");
      }

      await authService.register({ nome, email, senha, telefone, data_nascimento, foto_perfil });

      sessionStorage.setItem(
        "loginMessage",
        "Enviamos um email de confirmação para o email cadastrado, por favor, confirme para realizar seu login!"
      );
      window.location.href = "./login.html";
    } catch (error) {
      console.error("Erro no cadastro:", {
        message: error.message,
        codigo: error.codigo,
        detalhe: error.detalhe,
        error
      });
      showError("Erro ao cadastrar: " + error.message);
    } finally {
      resetSubmitButton();
    }
  });

  // Lógica de Captura e Redimensionamento da Foto de Perfil
  const fotoInput = document.getElementById("fotoInput");
  const previewImg = document.getElementById("previewImg");
  const placeholderIcon = document.getElementById("placeholderIcon");
  const profilePicPreview = document.getElementById("profilePicPreview");

  fotoInput.addEventListener("change", (e) => {
    const file = e.target.files[0];
    if (file) {
      profilePicPreview.style.borderColor = "#e5e7eb"; // Reseta a cor de erro
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 300;
          const MAX_HEIGHT = 300;
          let width = img.width;
          let height = img.height;

          if (width > height) {
            if (width > MAX_WIDTH) {
              height *= MAX_WIDTH / width;
              width = MAX_WIDTH;
            }
          } else {
            if (height > MAX_HEIGHT) {
              width *= MAX_HEIGHT / height;
              height = MAX_HEIGHT;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          
          const base64 = canvas.toDataURL('image/jpeg', 0.8);
          
          fotoBase64Input.value = base64;
          previewImg.src = base64;
          previewImg.style.display = "block";
          placeholderIcon.style.display = "none";
        };
        img.src = event.target.result;
      };
      reader.readAsDataURL(file);
    }
  });
});
