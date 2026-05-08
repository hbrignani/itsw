const phrases = ["te amo", "lo siento", "por favor perdóname", "gracias"];
const input = document.querySelector("#photo-input");
const cleanButton = document.querySelector("#clean-button");
const canvas = document.querySelector("#photo-canvas");
const context = canvas.getContext("2d", { willReadFrequently: true });
const emptyState = document.querySelector("#empty-state");
const phraseCloud = document.querySelector("#phrase-cloud");
const completionMessage = document.querySelector("#completion-message");
const progressBar = document.querySelector("#progress-bar");
const progressPercent = document.querySelector("#progress-percent");
const statusText = document.querySelector("#status-text");

let loadedImage = null;
let animationFrame = null;
let cleanRun = 0;

input.addEventListener("change", handlePhotoUpload);
cleanButton.addEventListener("click", startCleaning);

function handlePhotoUpload(event) {
  const [file] = event.target.files;

  if (!file) {
    return;
  }

  const image = new Image();
  image.onload = () => {
    loadedImage = image;
    drawImageToCanvas(image);
    resetProgress("Foto lista para limpiar", false);
    emptyState.classList.add("hidden");
    completionMessage.classList.remove("visible");
    cleanButton.disabled = false;
  };
  image.src = URL.createObjectURL(file);
}

function drawImageToCanvas(image) {
  const { width, height } = fitImageInside(image, canvas.width, canvas.height);
  const x = (canvas.width - width) / 2;
  const y = (canvas.height - height) / 2;

  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "#080a14";
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, x, y, width, height);
}

function fitImageInside(image, maxWidth, maxHeight) {
  const scale = Math.min(maxWidth / image.width, maxHeight / image.height);

  return {
    width: image.width * scale,
    height: image.height * scale,
  };
}

function startCleaning() {
  if (!loadedImage) {
    return;
  }

  cleanRun += 1;
  const currentRun = cleanRun;
  const totalSteps = 220;
  let step = 0;

  cancelAnimationFrame(animationFrame);
  drawImageToCanvas(loadedImage);
  resetProgress("Limpiando…", true);
  cleanButton.disabled = true;
  completionMessage.classList.remove("visible");
  phraseCloud.replaceChildren();

  const cleanChunk = () => {
    if (currentRun !== cleanRun) {
      return;
    }

    for (let i = 0; i < 9; i += 1) {
      eraseRandomPart(step / totalSteps);
    }

    if (step % 4 === 0) {
      showPhrase(phrases[Math.floor(step / 4) % phrases.length]);
    }

    step += 1;
    updateProgress(Math.min(step / totalSteps, 1));

    if (step <= totalSteps) {
      animationFrame = requestAnimationFrame(cleanChunk);
      return;
    }

    finishCleaning();
  };

  animationFrame = requestAnimationFrame(cleanChunk);
}

function eraseRandomPart(progress) {
  const maxSize = 86;
  const minSize = 8;
  const size = minSize + (maxSize - minSize) * progress;
  const x = Math.random() * canvas.width;
  const y = Math.random() * canvas.height;

  context.save();
  context.globalCompositeOperation = "destination-out";
  context.beginPath();

  if (Math.random() > 0.44) {
    context.arc(x, y, size * (0.45 + Math.random() * 0.75), 0, Math.PI * 2);
  } else {
    context.rect(x - size / 2, y - size / 2, size * (0.7 + Math.random()), size * (0.7 + Math.random()));
  }

  context.fill();
  context.restore();
}

function showPhrase(phrase) {
  const element = document.createElement("span");
  element.className = "floating-phrase";
  element.textContent = phrase;
  element.style.setProperty("--x", `${8 + Math.random() * 84}%`);
  element.style.setProperty("--y", `${18 + Math.random() * 64}%`);
  element.style.fontSize = `${1 + Math.random() * 1.2}rem`;

  phraseCloud.append(element);
  window.setTimeout(() => element.remove(), 950);
}

function updateProgress(progress) {
  const percent = Math.round(progress * 100);
  progressBar.style.width = `${percent}%`;
  progressPercent.textContent = `${percent}%`;
}

function resetProgress(message, isCleaning) {
  statusText.textContent = message;
  progressBar.style.width = "0%";
  progressPercent.textContent = "0%";
  cleanButton.textContent = isCleaning ? "Limpiando…" : "Iniciar limpieza";
}

function finishCleaning() {
  context.clearRect(0, 0, canvas.width, canvas.height);
  updateProgress(100);
  statusText.textContent = "Proceso completado";
  cleanButton.textContent = "Limpiar de nuevo";
  cleanButton.disabled = false;
  completionMessage.classList.add("visible");
}
