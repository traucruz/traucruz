// CONFIGURAÇÃO DO SITE TRAUCRUZ
const CONFIG = {
  youtubeHandle: "tcz_oficial",
  // Para carregar os vídeos automaticamente, informe o ID do canal (começa com UC...).
  // Você encontra o ID nas informações/código do canal ou usando a página do canal.
  youtubeChannelId: "UCzehOWroVqWjjjNiwot1-HQ",
  instagramUrl: "https://www.instagram.com/SEU_USUARIO/",
  tiktokUrl: "https://www.tiktok.com/@SEU_USUARIO",
  // Cole aqui os links públicos dos posts do Instagram que deseja exibir.
  instagramPosts: []
};

document.getElementById("year").textContent = new Date().getFullYear();
document.getElementById("instagramLink").href = CONFIG.instagramUrl;
document.getElementById("instagramButton").href = CONFIG.instagramUrl;
document.getElementById("instagramSocial").href = CONFIG.instagramUrl;
document.getElementById("tiktokSocial").href = CONFIG.tiktokUrl;

document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("nav").classList.toggle("open");
});
document.querySelectorAll("#nav a").forEach(link => link.addEventListener("click", () => {
  document.getElementById("nav").classList.remove("open");
}));

async function loadVideos() {
  const grid = document.getElementById("videoGrid");
  const status = document.getElementById("videoStatus");
  if (!CONFIG.youtubeChannelId) {
    grid.innerHTML = '<div class="empty">O visual do site já está pronto! Para ativar os vídeos automáticos, falta configurar o ID do canal do YouTube.</div>';
    status.textContent = "Canal: youtube.com/@" + CONFIG.youtubeHandle;
    return;
  }
  try {
    // Feed RSS público do YouTube convertido para JSON por um serviço de terceiros.
    const feed = `https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(CONFIG.youtubeChannelId)}`;
    const response = await fetch(`https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feed)}`);
    if (!response.ok) throw new Error("Não foi possível consultar o feed.");
    const data = await response.json();
    if (!data.items || !data.items.length) throw new Error("Nenhum vídeo encontrado.");
    grid.innerHTML = data.items.slice(0, 6).map(video => {
      const id = video.guid.split(":").pop();
      const title = escapeHTML(video.title);
      const date = new Date(video.pubDate).toLocaleDateString("pt-BR");
      return `<a class="video-card" href="https://www.youtube.com/watch?v=${id}" target="_blank" rel="noopener">
        <img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="${title}" loading="lazy">
        <div class="video-info"><h3>${title}</h3><p>${date} · ASSISTIR NO YOUTUBE ↗</p></div>
      </a>`;
    }).join("");
    status.textContent = "Atualizado automaticamente ao abrir a página.";
  } catch (error) {
    grid.innerHTML = '<div class="empty">Não foi possível carregar os vídeos agora. Visite o canal para ver as novidades.</div>';
    status.textContent = error.message;
  }
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
loadVideos();
