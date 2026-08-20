const audioUpload = document.getElementById('audio-upload');
const audioPlayer = document.getElementById('audio-player');
const canvas = document.getElementById('visualizer');
const ctx = canvas.getContext('2d');

let audioCtx;
let analyser;
let source;

// Resize canvas resolution to fit element width
function resizeCanvas() {
  canvas.width = canvas.parentElement.clientWidth;
  canvas.height = canvas.parentElement.clientHeight;
}
window.addEventListener('resize', resizeCanvas);
resizeCanvas();

audioUpload.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (file) {
    audioPlayer.src = URL.createObjectURL(file);
    audioPlayer.load();
  }
});

audioPlayer.addEventListener('play', () => {
  // Initialize Web Audio API on user interaction
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    analyser = audioCtx.createAnalyser();
    source = audioCtx.createMediaElementSource(audioPlayer);
    
    source.connect(analyser);
    analyser.connect(audioCtx.destination);
    
    analyser.fftSize = 128;
    renderVisualizer();
  }
  
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
});

function renderVisualizer() {
  requestAnimationFrame(renderVisualizer);

  const bufferLength = analyser.frequencyBinCount;
  const dataArray = new Uint8Array(bufferLength);
  analyser.getByteFrequencyData(dataArray);

  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const barWidth = (canvas.width / bufferLength) * 1.5;
  let barHeight;
  let x = 0;

  for (let i = 0; i < bufferLength; i++) {
    barHeight = (dataArray[i] / 255) * canvas.height;

    // Soft color gradient tailored for neomorphic theme
    const r = barHeight + 80;
    const g = 100;
    const b = 200;

    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.beginPath();
    ctx.roundRect(x, canvas.height - barHeight, barWidth - 4, barHeight, [5, 5, 0, 0]);
    ctx.fill();

    x += barWidth;
  }
}
