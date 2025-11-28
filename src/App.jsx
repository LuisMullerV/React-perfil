import { useState } from "react";
import "./App.css";

function App() {
  const [username, setUsername] = useState("");
  const [user, setUser] = useState(null);
  const [repos, setRepos] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSearch(e) {
    e.preventDefault();
    const trimmed = username.trim();

    if (!trimmed) {
      setError("Digite um nome de usuário.");
      setUser(null);
      setRepos([]);
      return;
    }

    setLoading(true);
    setError("");
    setUser(null);
    setRepos([]);

    try {
      // Buscar dados do usuário
      const userResponse = await fetch(
        `https://api.github.com/users/${trimmed}`
      );

      if (userResponse.status === 404) {
        setError("Perfil não existente no GitHub.");
        return;
      }

      const userData = await userResponse.json();
      setUser(userData);

      // Buscar repositórios
      const reposResponse = await fetch(
        `https://api.github.com/users/${trimmed}/repos?per_page=200&sort=updated`
      );

      const reposData = await reposResponse.json();
      setRepos(reposData);

    } catch (err) {
      console.error(err);
      setError("Erro ao conectar com o GitHub.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <h1>Buscador de Perfil do GitHub</h1>

      <form className="search-form" onSubmit={handleSearch}>
        <input
          type="text"
          placeholder="Digite o usuário (ex: torvalds)"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />
        <button type="submit" disabled={loading}>
          {loading ? "Buscando..." : "Buscar"}
        </button>
      </form>

      {error && <div className="error">{error}</div>}

      {/* CARD DO PERFIL */}
      {user && (
        <div className="card">
          <img className="avatar" src={user.avatar_url} alt="avatar" />
          <h2>{user.name || user.login}</h2>

          <ul className="info-list">
            <li><strong>Usuário:</strong> {user.login}</li>
            <li><strong>Repositórios públicos:</strong> {user.public_repos}</li>
            <li><strong>Seguidores:</strong> {user.followers}</li>
            <li><strong>Seguindo:</strong> {user.following}</li>
          </ul>

          <a
            href={user.html_url}
            target="_blank"
            rel="noreferrer"
            className="profile-link"
          >
            Ver perfil no GitHub
          </a>
        </div>
      )}

      {/* LISTA DE REPOSITÓRIOS */}
      {repos.length > 0 && (
        <div className="repos-section">
          <h2>Repositórios</h2>

          <ul className="repo-list">
            {repos.map((repo) => (
              <li key={repo.id} className="repo-item">
                <a
                  href={repo.html_url}
                  target="_blank"
                  rel="noreferrer"
                  className="repo-link"
                >
                  {repo.name}
                </a>
                <span className="repo-lang">
                  {repo.language || "Sem linguagem definida"}
                </span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default App;
