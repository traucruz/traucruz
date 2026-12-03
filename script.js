
const CONFIG = {
  youtubeChannelId: "UCzehOWroVqWjjjNiwot1-HQ",
  instagramUrl: "https://www.instagram.com/_tcz.nz/"
};

// Ano automático no rodapé
document.getElementById("year").textContent =
  new Date().getFullYear();

// Menu para celular
document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("nav").classList.toggle("open");
});

// Fechar menu ao clicar em um link
document.querySelectorAll("#nav a").forEach(link => {
  link.addEventListener("click", () => {
    document.getElementById("nav").classList.remove("open");
  });
});

// Carregar vídeos do YouTube
async function loadVideos() {
  const grid = document.getElementById("videoGrid");
  const status = document.getElementById("videoStatus");

  try {
    const feed =
      `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(CONFIG.youtubeChannelId)}`;

    const response = await fetch(
      `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed)}`
    );

    if (!response.ok) {
      throw new Error("Não foi possível consultar o feed.");
    }

    const data = await response.json();

    if (!data.items || data.items.length === 0) {
      throw new Error("Nenhum vídeo encontrado.");
    }

    grid.innerHTML = data.items.slice(0, 6).map(video => {
      const id = video.guid.split(":").pop();
      const title = escapeHTML(video.title);
      const date = new Date(video.pubDate).toLocaleDateString("pt-BR");

      return `
        <a class="video-card"
           href="https://www.youtube.com/watch?v=${encodeURIComponent(id)}"
           target="_blank"
           rel="noopener noreferrer">

          <img
            src="https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg"
            alt="${title}"
            loading="lazy">

          <div class="video-info">
            <h3>${title}</h3>
            <p>${date} · ASSISTIR NO YOUTUBE ↗</p>
          </div>

        </a>
      `;
    }).join("");

    status.textContent = "Vídeos atualizados ao abrir a página.";

  } catch (error) {
    grid.innerHTML = `
      <div class="empty">
        Não foi possível carregar os vídeos agora.
        Visite o canal para conferir as novidades.
      </div>
    `;

    status.textContent = error.message;
  }
}

// Evitar inserir caracteres HTML vindos do feed
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

loadVideos();
