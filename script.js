
const CONFIG = {
  youtubeChannelId: "UCzehOWroVqWjjjNiwot1-HQ",

  instagramUrl: "https://www.instagram.com/_tcz.nz/",

  // ADICIONE SUAS PUBLICAÇÕES AQUI
  instagramPosts: [
    "https://www.instagram.com/reel/DgKk7RjhCzD/"
    "https://www.instagram.com/reel/DgfrdBQtMG2/"

    // Exemplos para adicionar outras:
    // ,"https://www.instagram.com/reel/ID_DA_PUBLICACAO/"
    // ,"https://www.instagram.com/p/ID_DA_FOTO/"
  ]
};

// ANO AUTOMÁTICO
document.getElementById("year").textContent =
  new Date().getFullYear();

// MENU PARA CELULAR
const menuToggle = document.getElementById("menuToggle");
const nav = document.getElementById("nav");

menuToggle.addEventListener("click", () => {
  const opened = nav.classList.toggle("open");

  menuToggle.setAttribute("aria-expanded", opened);
  menuToggle.setAttribute(
    "aria-label",
    opened ? "Fechar menu" : "Abrir menu"
  );
});

// FECHAR MENU AO CLICAR
document.querySelectorAll("#nav a").forEach(link => {
  link.addEventListener("click", () => {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  });
});

// CARREGAR VÍDEOS DO YOUTUBE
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

    status.textContent =
      "Vídeos atualizados ao abrir a página.";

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

// CARREGAR PUBLICAÇÕES DO INSTAGRAM
function loadInstagram() {
  const gallery = document.getElementById("instagramGallery");

  const posts = CONFIG.instagramPosts
    .map(link => {
      try {
        const url = new URL(link);

        if (
          url.hostname !== "www.instagram.com" &&
          url.hostname !== "instagram.com"
        ) {
          return null;
        }

        if (!/^\/(p|reel|tv)\//.test(url.pathname)) {
          return null;
        }

        return url.origin + url.pathname.replace(/\/?$/, "/");
      } catch {
        return null;
      }
    })
    .filter(Boolean);

  if (posts.length === 0) {
    gallery.innerHTML = `
      <div class="empty">
        Nenhuma publicação cadastrada ainda.
      </div>
    `;
    return;
  }

  gallery.innerHTML = posts.map((link, index) => `
    <article class="instagram-card">
      <div class="instagram-embed-wrap">
        <blockquote
          class="instagram-media"
          data-instgrm-permalink="${link}"
          data-instgrm-version="14">
        </blockquote>
      </div>

      <a class="instagram-open"
         href="${link}"
         target="_blank"
         rel="noopener noreferrer">
        PUBLICAÇÃO ${String(index + 1).padStart(2, "0")}
        <span>ABRIR NO INSTAGRAM ↗</span>
      </a>
    </article>
  `).join("");

  processInstagramEmbeds();
}

// PROCESSAR INCORPORAÇÕES OFICIAIS
function processInstagramEmbeds() {
  if (window.instgrm && window.instgrm.Embeds) {
    window.instgrm.Embeds.process();
    return;
  }

  const embedScript =
    document.getElementById("instagram-embed-script");

  if (embedScript) {
    embedScript.addEventListener(
      "load",
      () => {
        if (window.instgrm) {
          window.instgrm.Embeds.process();
        }
      },
      { once: true }
    );
  }
}

// PROTEGER TEXTO HTML
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

// INICIAR
loadVideos();
loadInstagram();
