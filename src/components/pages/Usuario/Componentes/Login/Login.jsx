import { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import "./Login.css";
import logo from "../../../../../img/logov2-fotor.png";
import useAuth from "../../../../../hooks/useAuth";

// Espaços Unicode + caracteres invisíveis (zero-width, BOM) comuns em copiar/colar
const INVISIVEIS = "\\s\\u200B-\\u200D\\u2060\\uFEFF";
const REGEX_BORDAS = new RegExp(`^[${INVISIVEIS}]+|[${INVISIVEIS}]+$`, "g");
const REGEX_INVISIVEIS = new RegExp(`[\\u200B-\\u200D\\u2060\\uFEFF]`, "g");

// E-mail nunca contém espaço/invisível: remove invisíveis e apara as pontas
const normalizarEmail = (valor) =>
  valor.replace(REGEX_INVISIVEIS, "").replace(REGEX_BORDAS, "");

// Senha: remove apenas as pontas (espaços internos são preservados)
const aparaPontas = (valor) => valor.replace(REGEX_BORDAS, "");

const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (loading) return; // evita duplo envio
    setError("");

    const emailLimpo = normalizarEmail(email);
    const senhaLimpa = aparaPontas(password);

    if (!emailLimpo || !senhaLimpa) {
      setError("Preencha todos os campos");
      return;
    }

    setLoading(true);

    // 1ª tentativa: senha sem espaços nas pontas
    let errorMessage = await login(emailLimpo, senhaLimpa);

    // 2ª tentativa (compatibilidade): senha exatamente como digitada,
    // apenas se for diferente — cobre senhas antigas com espaço nas pontas
    if (errorMessage && senhaLimpa !== password) {
      errorMessage = await login(emailLimpo, password);
    }

    if (errorMessage) {
      setError(errorMessage);
      setLoading(false);
      return;
    }

    navigate("/");
    window.location.reload();
  };

  return (
    <div className="login-page">
      <h1 className="brand-logo">
        <img style={{ width: "100%" }} src={logo} alt="Logo" />
      </h1>

      <div className="login-card">
        <h2>Iniciar sessão</h2>

        <form onSubmit={handleSubmit}>
          {error && <div className="error-message">{error}</div>}

          {/* Input Email */}
          <div className="input-group">
            <label htmlFor="email">Endereço de e-mail <span className="required">*</span></label>
            <input
              id="email"
              type="email"
              autoComplete="username"
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setEmail((atual) => normalizarEmail(atual))}
              disabled={loading}
              required
            />
          </div>

          {/* Input Senha */}
          <div className="input-group">
            <label htmlFor="password">Senha <span className="required">*</span></label>
            <div className="password-wrapper">
              <input
                id="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
              />
              <button
                type="button"
                className="toggle-password"
                onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </div>
          </div>

          {/* Botão Principal */}
          <button type="submit" className="login-btn" disabled={loading}>
            {loading ? "Entrando..." : "Iniciar sessão"}
          </button>
        </form>
      </div>

      {/* Links do Rodapé (Fora do Card) */}
      <div className="login-footer-links">
        <Link to="/register">Crie uma conta</Link>
        <Link to="/forgot-password">Esqueci minha senha</Link>
      </div>
    </div>
  );
};

export default Login;