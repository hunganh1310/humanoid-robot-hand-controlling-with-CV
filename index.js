// Initialize MediaPipe Hands
const hands = new Hands({
  locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
});

hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5,
});

// Set up the webcam
const videoElement = document.getElementById("webcam");
const canvasElement = document.getElementById("outputCanvas");
const canvasCtx = canvasElement.getContext("2d");
const constraints = {
  video: true,
};

// Initialize min and max curl values for each finger, including the thumb
let fingerCurlMin = [Infinity, Infinity, Infinity, Infinity, Infinity];
let fingerCurlMax = [-Infinity, -Infinity, -Infinity, -Infinity, -Infinity];

// Function to reset min and max curl values
function resetMinMax() {
  fingerCurlMin = [Infinity, Infinity, Infinity, Infinity, Infinity];
  fingerCurlMax = [-Infinity, -Infinity, -Infinity, -Infinity, -Infinity];
  console.log("Min/Max values reset");
}

// Add event listener for the reset button
document.getElementById("resetMinMax").addEventListener("click", resetMinMax);

async function startDetection() {
  if (videoElement.srcObject) {
    await hands.send({ image: videoElement });

    // Add a delay before the next detection cycle
    await new Promise((resolve) => setTimeout(resolve, 50)); // 50 ms delay

    requestAnimationFrame(startDetection);
  }
}

let cameraEnabled = false;
let serialEnabled = false;

document.getElementById("enableCamera").addEventListener("click", () => {
  navigator.mediaDevices
    .getUserMedia(constraints)
    .then((stream) => {
      videoElement.srcObject = stream;
      videoElement.onloadedmetadata = () => {
        canvasElement.width = videoElement.videoWidth;
        canvasElement.height = videoElement.videoHeight;
        startDetection(); // Start detection when the video is ready
        cameraEnabled = true;
        updateButtonStates();
      };
    })
    .catch((error) => {
      console.error("Error accessing webcam:", error);
    });
});

document.getElementById("enableSerial").addEventListener("click", async () => {
  try {
    const port = await navigator.serial.requestPort();
    await port.open({ baudRate: 9600 });
    window.port = port; // Store the port globally
    console.log("Serial connection established");
    serialEnabled = true;
    updateButtonStates();
  } catch (error) {
    console.error("Error with Web Serial:", error);
  }
});

function updateButtonStates() {
  const cameraButton = document.getElementById("enableCamera");
  const serialButton = document.getElementById("enableSerial");

  cameraButton.classList.toggle("enabled", cameraEnabled);
  cameraButton.classList.toggle("disabled", !cameraEnabled);

  serialButton.classList.toggle("enabled", serialEnabled);
  serialButton.classList.toggle("disabled", !serialEnabled);
}

async function sendToSerial(data) {
  if (window.port) {
    try {
      const writer = window.port.writable.getWriter();
      const encoder = new TextEncoder();
      await writer.write(encoder.encode(data.toString()));
      writer.releaseLock(); // Ensure the lock is released after writing

      // Add a delay before the next operation
      await new Promise((resolve) => setTimeout(resolve, 50)); // 100 ms delay
    } catch (error) {
      console.error("Error writing to serial:", error);
    }
  } else {
    console.warn("Serial port not enabled");
  }
}

// Thay thế hàm cũ bằng hàm này
function mapCurlToDegrees(normalizedCurl, isThumb) {
  let degrees = (1 - normalizedCurl) * 180;

  if (degrees > 140) { 
    degrees = 180; 
  }
  
  if (degrees < 30) {
    degrees = 0;
  }

  return Math.round(degrees);
}

// Function to calculate and normalize finger curl
function calculateFingerCurl(landmarks) {
  const fingerIndices = [
    [1, 2, 3, 4], // Thumb
    [5, 6, 7, 8], // Index finger
    [9, 10, 11, 12], // Middle finger
    [13, 14, 15, 16], // Ring finger
    [17, 18, 19, 20], // Pinky finger
  ];

  const curls = fingerIndices.map((indices, fingerIndex) => {
    const finger = indices.map((i) => landmarks[i]);
    const curl =
      Math.abs(finger[0].x - finger[3].x) + Math.abs(finger[0].y - finger[3].y);

    // Update min and max curl values
    fingerCurlMin[fingerIndex] = Math.min(fingerCurlMin[fingerIndex], curl);
    fingerCurlMax[fingerIndex] = Math.max(fingerCurlMax[fingerIndex], curl);

    // Normalize the curl value between 0 and 1
    const range = fingerCurlMax[fingerIndex] - fingerCurlMin[fingerIndex];
    const normalizedCurl =
      range > 0 ? (curl - fingerCurlMin[fingerIndex]) / range : 0;

    return normalizedCurl;
  });

  console.log("Normalized Finger Curls:", curls);
  return curls;
}

// Handle results from MediaPipe Hands
hands.onResults((results) => {
  if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
    const landmarks = results.multiHandLandmarks[0];
    const normalizedCurls = calculateFingerCurl(landmarks);

    // Map normalized curls to degrees
    const degrees = normalizedCurls.map((curl, index) =>
      mapCurlToDegrees(curl, index === 0)
    );

    // Format the string for the serial port
    const serialData = `#${degrees[0]} ${degrees[1]} ${degrees[2]} ${degrees[3]} ${degrees[4]}\n`;
    console.log(serialData);

    sendToSerial(serialData);
    console.log("Min Curls:", fingerCurlMin);
    console.log("Max Curls:", fingerCurlMax);

    // Draw the landmarks
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);
    canvasCtx.drawImage(
      videoElement,
      0,
      0,
      canvasElement.width,
      canvasElement.height
    );
    for (const landmark of landmarks) {
      canvasCtx.beginPath();
      canvasCtx.arc(
        landmark.x * canvasElement.width,
        landmark.y * canvasElement.height,
        5,
        0,
        2 * Math.PI
      );
      canvasCtx.fillStyle = "red";
      canvasCtx.fill();
    }
  }
});
