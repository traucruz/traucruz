
// ==========================================
// TRAUCRUZ | CONFIGURAÇÕES DO SITE
// ==========================================

const CONFIG = {
  youtubeHandle: "tcz_oficial",
  youtubeChannelId: "UCzehOWroVqWjjjNiwot1-HQ",

  instagramUrl: "https://www.instagram.com/SEU_USUARIO/",
  tiktokUrl: "https://www.tiktok.com/@SEU_USUARIO",

  maxVideos: 6
};

// ==========================================
// ELEMENTOS DO SITE
// ==========================================

const $ = (id) => document.getElementById(id);

// ==========================================
// LINKS E INFORMAÇÕES
// ==========================================

if ($("year")) {
  $("year").textContent = new Date().getFullYear();
}

[
  "instagramLink",
  "instagramButton",
  "instagramSocial"
].forEach(id => {
  if ($(id)) $(id).href = CONFIG.instagramUrl;
});

if ($("tiktokSocial")) {
  $("tiktokSocial").href = CONFIG.tiktokUrl;
}

// ==========================================
// MENU DE NAVEGAÇÃO
// ==========================================

if ($("menuToggle") && $("nav")) {
  $("menuToggle").addEventListener("click", () => {
    $("nav").classList.toggle("open");
  });

  document.querySelectorAll("#nav a").forEach(link => {
    link.addEventListener("click", () => {
      $("nav").classList.remove("open");
    });
  });
}

// ==========================================
// SEGURANÇA: TEXTO HTML
// ==========================================

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// ==========================================
// YOUTUBE: CARREGAMENTO AUTOMÁTICO
// ==========================================

async function loadVideos() {
  const grid = $("videoGrid");
  const status = $("videoStatus");

  if (!grid || !status) return;

  if (!CONFIG.youtubeChannelId) {
    status.textContent = "ID do canal não configurado.";
    return;
  }

  grid.innerHTML = `
    <div class="empty">Carregando os vídeos mais recentes...</div>
  `;

  status.textContent = "Conectando ao YouTube...";

  try {
    const feed =
      "https://www.youtube.com/feeds/videos.xml?channel_id=" +
      encodeURIComponent(CONFIG.youtubeChannelId);

    const api =
      "https://api.rss2json.com/v1/api.json?rss_url=" +
      encodeURIComponent(feed);

    const response = await fetch(api);

    if (!response.ok) {
      throw new Error("Falha na conexão com o serviço de vídeos.");
    }

    const data = await response.json();

    if (data.status !== "ok" || !data.items?.length) {
      throw new Error("Nenhum vídeo encontrado.");
    }

    const videos = data.items.slice(0, CONFIG.maxVideos);

    grid.innerHTML = videos.map(video => {
      const id = video.guid.split(":").pop();
      const title = escapeHTML(video.title);

      const date = new Date(video.pubDate)
        .toLocaleDateString("pt-BR");

      return `
        <a
          class="video-card"
          href="https://www.youtube.com/watch?v=${encodeURIComponent(id)}"
          target="_blank"
          rel="noopener noreferrer"
        >
          <img
            src="https://i.ytimg.com/vi/${encodeURIComponent(id)}/hqdefault.jpg"
            alt="${title}"
            loading="lazy"
          >

          <div class="video-info">
            <h3>${title}</h3>
            <p>${date} · ASSISTIR NO YOUTUBE ↗</p>
          </div>
        </a>
      `;
    }).join("");

    status.textContent =
      "Últimos vídeos do canal TRAUCRUZ.";

  } catch (error) {
    console.error("Erro ao carregar YouTube:", error);

    grid.innerHTML = `
      <div class="empty">
        Não foi possível carregar os vídeos agora.
        <a
          href="https://www.youtube.com/@${CONFIG.youtubeHandle}"
          target="_blank"
          rel="noopener"
        >
          ASSISTIR NO CANAL TRAUCRUZ
        </a>
      </div>
    `;

    status.textContent = "Não foi possível atualizar os vídeos.";
  }
}

// ==========================================
// INICIALIZAÇÃO
// ==========================================

loadVideos();
