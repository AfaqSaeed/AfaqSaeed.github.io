const videos = document.querySelectorAll("video");

for (const video of videos) {
  video.addEventListener("play", () => {
    for (const other of videos) {
      if (other !== video && !other.paused) other.pause();
    }
  });

  const showError = () => {
    const message = document.createElement("p");
    message.className = "video-error";
    message.setAttribute("role", "status");
    message.textContent = "Video unavailable. Check that the experiment MP4 is in the media folder.";
    video.closest("article").querySelector(".video-info").append(message);
  };

  if (video.error) showError();
  else video.addEventListener("error", showError, { once: true });
}
