import "./style.css";

document.querySelector("#app").innerHTML = `
  <main class="container">
    <section class="card">
      <span class="eyebrow">PROJETO INTEGRADOR EXTENSIONISTA II</span>
      <h1>ONG Projeto Unimar</h1>
      <p class="intro">
        Conectando pessoas e promovendo transformação na comunidade.
      </p>

      <section class="status-panel">
        <h2>Conexão com a API</h2>
        <p id="api-status" class="status loading">
          Verificando status da API...
        </p>
        <p id="api-date" class="date"></p>
      </section>
    </section>
    <footer>Projeto acadêmico · Atividade 1</footer>
  </main>
`;

async function checkApi() {
  const status = document.querySelector("#api-status");
  const date = document.querySelector("#api-date");

  try {
    const response = await fetch("/api/health");
    if (!response.ok) throw new Error("Erro na API");

    const data = await response.json();

    status.textContent = `Status da API: ${data.status}`;
    status.className = "status success";

    date.textContent = `Data e hora: ${new Date(data.timestamp).toLocaleString("pt-BR")}`;
  } catch (error) {
    status.textContent = "Status da API: indisponível";
    status.className = "status error";
    date.textContent = "Não foi possível conectar à API.";
    console.error(error);
  }
}

checkApi();
