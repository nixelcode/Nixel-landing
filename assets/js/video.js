// اینجا ویدئو و پیام نبودنش هست

const video = document.getElementById("demoVideo");
const empty = document.getElementById("videoEmpty");

const id = new URLSearchParams(window.location.search).get("v") || "1";
const name = `./assets/videos/video-${id.replace(/[^0-9]/g, "") || "1"}`;

[
  ["webm", "video/webm"],
  ["mp4", "video/mp4"],
].forEach(([ext, type]) => {
  const source = document.createElement("source");
  source.src = `${name}.${ext}`;
  source.type = type;
  video.append(source);
});

const showEmpty = () => {
  video.hidden = true;
  empty.hidden = false;
};

video.addEventListener("error", showEmpty, true);
video.load();
