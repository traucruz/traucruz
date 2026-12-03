
/* ==========================================
   TRAUCRUZ - CONFIGURAÇÕES PRINCIPAIS
========================================== */

const CONFIG = {
  youtube: {
    handle: "tcz_oficial",
    channelId: "UCzehOWroVqWjjjNiwot1-HQ",
    maxVideos: 6
  },

  instagram: {
    username: "traucruz_ofc",
    url: "https://www.instagram.com/traucruz_ofc/",
    posts: [
      // Cole aqui os links das publicações públicas.
      // Exemplo: "https://www.instagram.com/p/CODIGO/"
    ]
  },

  tiktok: {
    url: "https://www.tiktok.com/@SEU_USUARIO"
  }
};

/* ==========================================
   FUNÇÕES AUXILIARES
========================================== */

const getElement = (id) => document.getElementById(id);

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

/* ==========================================
   LINKS E ANO
========================================== */

function setupSite() {
  if (getElement("year")) {
    getElement("year").textContent =
      new Date().getFullYear();
  }

  [
    "instagramLink",
    "instagramButton",
    "instagramSocial"
  ].forEach(id => {
    if (getElement(id)) {
      getElement(id).href = CONFIG.instagram.url;
    }
  });

  if (getElement("tiktokSocial")) {
    getElement("tiktokSocial").href =
      CONFIG.tiktok.url;
  }
}

/* ==========================================
   MENU DE NAVEGAÇÃO
========================================== */

function setupMenu() {
  const toggle = getElement("menuToggle");
  const nav = getElement("nav");

  if (!toggle || !nav) return;

  toggle.addEventListener("click", () => {
    nav.classList.toggle("open");
  });

  nav.querySelectorAll("a").forEach(link => {
    link.addEventListener("click", () => {
      nav.classList.remove("open");
    });
  });
}

/* ==========================================
   YOUTUBE - VÍDEOS AUTOMÁTICOS
========================================== */

async function loadVideos() {
  const grid = getElement("videoGrid");
  const status = getElement("videoStatus");

  if (!grid || !status) return;

  grid.innerHTML =
    '<div class="empty">Carregando vídeos do TRAUCRUZ...</div>';

  status.textContent = "Conectando ao YouTube...";

  try {
    const feed =
      `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(CONFIG.youtube.channelId)}`;

    const api =
      `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed)}`;

    const response = await fetch(api);

    if (!response.ok) {
      throw new Error("Falha na conexão com o YouTube.");
    }

    const data = await response.json();

    if (data.status !== "ok" || !data.items?.length) {
      throw new Error("Nenhum vídeo encontrado.");
    }

    const videos = data.items.slice(
      0,
      CONFIG.youtube.maxVideos
    );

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
    console.error("YouTube:", error);

    grid.innerHTML = `
      <div class="empty">
        Não foi possível carregar os vídeos.
        <a
          href="https://www.youtube.com/@${CONFIG.youtube.handle}"
          target="_blank"
          rel="noopener noreferrer"
        >
          VISITAR CANAL
        </a>
      </div>
    `;

    status.textContent = "Erro ao atualizar vídeos.";
  }
}

/* ==========================================
   INSTAGRAM - GALERIA DE PUBLICAÇÕES
========================================== */

function loadInstagram() {
  const container = getElement("instagramGrid");

  if (!container) return;

  if (!CONFIG.instagram.posts.length) {
    container.innerHTML = `
      <div class="empty">
        <h3>MEU MUNDO NO INSTAGRAM</h3>
        <p>Fotos, bastidores, momentos e novidades da TRAUCRUZ.</p>
        <a
          href="${CONFIG.instagram.url}"
          target="_blank"
          rel="noopener noreferrer"
        >
          ACOMPANHAR @${CONFIG.instagram.username} ↗
        </a>
      </div>
    `;
    return;
  }

  container.innerHTML = CONFIG.instagram.posts.map(url => `
    <div class="instagram-card">
      <blockquote
        class="instagram-media"
        data-instgrm-permalink="${escapeHTML(url)}"
        data-instgrm-version="14"
      ></blockquote>
    </div>
  `).join("");

  if (!document.getElementById("instagram-embed-script")) {
    const script = document.createElement("script");
    script.id = "instagram-embed-script";
    script.src = "https://www.instagram.com/embed.js";
    script.async = true;

    document.body.appendChild(script);

    script.onload = () => {
      if (window.instgrm) {
        window.instgrm.Embeds.process();
      }
    };
  } else if (window.instgrm) {
    window.instgrm.Embeds.process();
  }
}

/* ==========================================
   INICIALIZAÇÃO
========================================== */

function initSite() {
  setupSite();
  setupMenu();
  loadInstagram();
  loadVideos();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSite);
} else {
  initSite();
}
