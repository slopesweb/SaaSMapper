function png(canvas) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error('Could not encode screenshot')), 'image/png');
  });
}

export async function captureFrame() {
  const stream = await navigator.mediaDevices.getDisplayMedia({video: true, audio: false});
  const video = document.createElement('video');
  video.muted = true;
  try {
    const track = stream.getVideoTracks()[0];
    if (!track || track.readyState !== 'live') throw new Error('No active capture source');
    const canvas = document.createElement('canvas');
    await new Promise((resolve, reject) => {
      const expired = setTimeout(() => finish(new Error('No capture frame received')), 5000);
      function finish(error) {
        clearTimeout(expired);
        track.removeEventListener('ended', ended);
        if (error) reject(error);
        else resolve();
      }
      function ended() {
        finish(new Error('Capture source closed'));
      }
      track.addEventListener('ended', ended, {once: true});
      video.srcObject = stream;
      video.play().then(() => finish(), finish);
    });
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);
    return png(canvas);
  } finally {
    for (const track of stream.getTracks()) track.stop();
    video.srcObject = null;
  }
}

async function edit(blob, draw) {
  const image = await createImageBitmap(blob);
  try {
    const canvas = document.createElement('canvas');
    canvas.width = image.width;
    canvas.height = image.height;
    const context = canvas.getContext('2d');
    context.drawImage(image, 0, 0);
    draw(context, image);
    return png(canvas);
  } finally {
    image.close();
  }
}

export function redact(blob, {x, y, width, height}) {
  return edit(blob, (context, image) => {
    if (![x, y, width, height].every(Number.isSafeInteger) || x < 0 || y < 0 ||
        width < 1 || height < 1 || x + width > image.width || y + height > image.height) {
      throw new Error('The mask must fit inside the screenshot.');
    }
    context.fillStyle = '#000';
    context.fillRect(x, y, width, height);
  });
}

export function annotate(blob, {x, y, text}) {
  return edit(blob, (context, image) => {
    const width = image.width - x;
    const height = Math.min(image.height - y, 24);
    if (![x, y].every(Number.isSafeInteger) || x < 0 || y < 0 || width < 24 || height < 12 || !text) {
      throw new Error('The annotation must fit inside the screenshot.');
    }
    context.font = `${Math.min(16, height - 4)}px system-ui`;
    context.fillStyle = '#172033';
    context.fillRect(x, y, Math.min(width, context.measureText(text).width + 10), height);
    context.fillStyle = '#fff';
    context.textBaseline = 'middle';
    context.fillText(text, x + 5, y + height / 2, width - 10);
  });
}
