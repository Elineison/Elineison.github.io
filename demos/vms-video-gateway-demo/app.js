const cameras = [
  { id: "demo-entrance", name: "Entrada principal", zone: "Acesso" },
  { id: "demo-loading-bay", name: "Área de carga", zone: "Operação" },
  { id: "demo-hall", name: "Hall interno", zone: "Ambiente comum" },
];

const clips = [
  { label: "Janela demonstrativa A", range: "08:00–08:05" },
  { label: "Janela demonstrativa B", range: "14:30–14:35" },
  { label: "Janela demonstrativa C", range: "19:10–19:15" },
];

const state = { camera: cameras[0], timer: null, sequence: 0 };
const view = {
  cameraList: document.querySelector("#camera-list"),
  cameraName: document.querySelector("#camera-name"),
  cameraZone: document.querySelector("#camera-zone"),
  connection: document.querySelector("#connection"),
  frame: document.querySelector("#frame"),
  live: document.querySelector("#live"),
  stop: document.querySelector("#stop"),
  frameInfo: document.querySelector("#frame-info"),
  status: document.querySelector("#status"),
  recordings: document.querySelector("#recordings"),
};

function frameUrl(mode, sequence, position) {
  const accent = mode === "AO VIVO" ? "#50e3c2" : "#74b9ff";
  const timestamp = new Date().toLocaleTimeString("pt-BR");
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="960" height="540" viewBox="0 0 960 540">' +
    '<defs><linearGradient id="b" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#071a2b"/><stop offset="1" stop-color="#132b48"/></linearGradient></defs>' +
    '<rect width="960" height="540" fill="url(#b)"/><path d="M0 420L220 280 410 360 610 170 960 330V540H0Z" fill="#0d243a"/>' +
    '<path d="M0 455L250 325 430 415 655 240 960 385" fill="none" stroke="' + accent + '" stroke-width="3" opacity=".7"/>' +
    '<rect x="34" y="34" width="892" height="472" fill="none" stroke="#a4d0ef" stroke-opacity=".48" stroke-width="2"/>' +
    '<rect x="62" y="82" width="208" height="154" rx="8" fill="none" stroke="' + accent + '" stroke-width="4"/>' +
    '<circle cx="83" cy="57" r="8" fill="' + accent + '"/><text x="101" y="64" fill="#eff8ff" font-family="Arial" font-size="20" font-weight="700">' + mode + ' — SIMULADO</text>' +
    '<text x="62" y="282" fill="#eff8ff" font-family="Arial" font-size="30" font-weight="700">' + state.camera.name + '</text>' +
    '<text x="62" y="315" fill="#b9cde0" font-family="Arial" font-size="19">Zona: ' + state.camera.zone + ' · frame ' + String(sequence).padStart(3, "0") + ' · posição ' + position + '</text>' +
    '<text x="62" y="474" fill="#b9cde0" font-family="Arial" font-size="18">Mídia sintética gerada no navegador</text>' +
    '<text x="812" y="474" fill="#eff8ff" font-family="Arial" font-size="18">' + timestamp + '</text></svg>';
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

function setConnection(online) {
  view.connection.textContent = online ? "conectado" : "offline";
  view.connection.classList.toggle("online", online);
  view.stop.disabled = !online;
}

function stop(message) {
  if (state.timer) window.clearInterval(state.timer);
  state.timer = null;
  setConnection(false);
  if (message) view.status.textContent = message;
}

function renderFrame(mode, position) {
  state.sequence += 1;
  view.frame.src = frameUrl(mode, state.sequence, position);
  view.frameInfo.textContent = "Frame " + state.sequence + " recebido";
}

function play(mode, maxFrames) {
  stop();
  state.sequence = 0;
  setConnection(true);
  view.status.textContent = mode === "AO VIVO" ? "Sessão simulada iniciada. O contrato real usa WebSocket." : "Reproduzindo trecho demonstrativo.";
  renderFrame(mode, mode === "AO VIVO" ? "ao vivo" : "01/" + maxFrames);
  state.timer = window.setInterval(() => {
    if (maxFrames && state.sequence >= maxFrames) {
      stop("Fim do trecho demonstrativo.");
      return;
    }
    const position = maxFrames ? String(state.sequence + 1).padStart(2, "0") + "/" + maxFrames : "ao vivo";
    renderFrame(mode, position);
  }, mode === "AO VIVO" ? 900 : 420);
}

function renderCameras() {
  view.cameraList.replaceChildren();
  cameras.forEach((camera) => {
    const button = document.createElement("button");
    button.className = "camera" + (camera.id === state.camera.id ? " active" : "");
    button.type = "button";
    button.innerHTML = "<strong>" + camera.name + "</strong><span>" + camera.zone + " · dispositivo sintético</span>";
    button.addEventListener("click", () => {
      stop("Câmera demonstrativa selecionada.");
      state.camera = camera;
      view.cameraName.textContent = camera.name;
      view.cameraZone.textContent = camera.zone + " · dispositivo sintético";
      renderCameras();
      renderFrame("PRONTO", "prévia");
    });
    view.cameraList.append(button);
  });
}

function renderClips() {
  clips.forEach((clip) => {
    const card = document.createElement("article");
    card.className = "recording";
    card.innerHTML = "<strong>" + clip.label + "</strong><p>" + clip.range + " · mídia local e sintética</p>";
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = "Reproduzir em 1x";
    button.addEventListener("click", () => play("PLAYBACK", 30));
    card.append(button);
    view.recordings.append(card);
  });
}

view.live.addEventListener("click", () => play("AO VIVO", 0));
view.stop.addEventListener("click", () => stop("Sessão encerrada pelo operador."));
window.addEventListener("beforeunload", () => stop());

renderCameras();
renderClips();
renderFrame("PRONTO", "prévia");

