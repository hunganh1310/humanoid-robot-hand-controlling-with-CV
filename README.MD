# Humanoid Robot Hand Controlling with Computer Vision

A real-time hand gesture recognition system that controls a robotic hand with 5 servo motors using computer vision. The system tracks hand landmarks using MediaPipe and translates finger movements into servo angles via Web Serial API.

## 🔧 Tech Stack

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![MediaPipe](https://img.shields.io/badge/MediaPipe-0097A7?style=for-the-badge&logo=google&logoColor=white)
![ESP32](https://img.shields.io/badge/ESP32-000000?style=for-the-badge&logo=espressif&logoColor=white)
![Arduino](https://img.shields.io/badge/Arduino-00979D?style=for-the-badge&logo=arduino&logoColor=white)
![PlatformIO](https://img.shields.io/badge/PlatformIO-FF7F00?style=for-the-badge&logo=platformio&logoColor=white)
![C++](https://img.shields.io/badge/C++-00599C?style=for-the-badge&logo=cplusplus&logoColor=white)

## 🎯 Features

- **Real-time Hand Tracking**: Uses MediaPipe Hands for accurate hand landmark detection
- **5-Finger Control**: Independent control of thumb, index, middle, ring, and pinky fingers
- **Web-based Interface**: Browser-based control panel with live camera feed
- **Serial Communication**: Direct communication with ESP32 via Web Serial API
- **Adaptive Calibration**: Dynamic min/max calibration for personalized finger curl detection
- **Visual Feedback**: Live visualization of detected hand landmarks

## 🛠️ Hardware Requirements

- ESP32 development board
- 5x Servo motors (SG90/MG996R or similar)
- USB cable for ESP32 connection
- Power supply for servos (5V, adequate amperage)
- Robotic hand mechanical structure

### Wiring (ESP32)

| Finger | Servo Pin | ESP32 GPIO |
|--------|-----------|------------|
| Thumb  | Signal    | GPIO 13    |
| Index  | Signal    | GPIO 12    |
| Middle | Signal    | GPIO 14    |
| Ring   | Signal    | GPIO 27    |
| Pinky  | Signal    | GPIO 26    |

**Note**: Connect all servo ground pins to ESP32 GND and power pins to external 5V supply.

## 💻 Software Requirements

- **Web Interface**:
  - Modern browser with Web Serial API support (Chrome, Edge, Opera)
  - Webcam access
  
- **Firmware**:
  - PlatformIO
  - ESP32 board support
  - ESP32Servo library (v3.0.9)

## 🚀 Installation

### 1. Clone the Repository

```bash
git clone https://github.com/hunganh1310/humanoid-robot-hand-controlling-with-CV.git
cd humanoid-robot-hand-controlling-with-CV
```

### 2. Upload Firmware to ESP32

```bash
cd "hardware hand"
pio run --target upload
```

Or use PlatformIO IDE extension in VS Code:
1. Open the `hardware hand` folder in PlatformIO
2. Click "Upload" button

### 3. Run Web Interface

```bash
# Serve the web interface using a local server
# Option 1: Using Python
python -m http.server 8000

# Option 2: Using Node.js http-server
npx http-server

# Option 3: Using VS Code Live Server extension
# Right-click index.html and select "Open with Live Server"
```

Open `http://localhost:8000` in Chrome or Edge.

## 📖 Usage

1. **Connect Hardware**:
   - Connect ESP32 to your computer via USB
   - Ensure servos are properly powered

2. **Launch Web Interface**:
   - Open `index.html` in a compatible browser
   - Click **"Enable Camera"** to start webcam
   - Click **"Enable Serial"** and select ESP32 port

3. **Calibrate**:
   - Open and close your hand several times
   - Click **"Reset Min/Max"** if needed to recalibrate
   - The system learns your hand's movement range

4. **Control**:
   - Show your hand to the camera
   - The robotic hand will mirror your finger movements in real-time

## 📡 Communication Protocol

The system uses a simple serial protocol:

```
#angle1 angle2 angle3 angle4 angle5
```

- **Format**: `#` followed by 5 space-separated angles (0-180°)
- **Baud Rate**: 9600
- **Example**: `#90 45 120 60 150`

### Finger Mapping

- `angle1`: Thumb (0° = closed, 180° = open)
- `angle2`: Index (0° = open, 180° = closed)
- `angle3`: Middle (0° = open, 180° = closed)
- `angle4`: Ring (0° = open, 180° = closed)
- `angle5`: Pinky (0° = open, 180° = closed)

## 🔧 Configuration

### Adjusting Servo Limits

Edit `hardware hand/src/hand.cpp`:

```cpp
// Modify pulse width range for your servos
servos[i].attach(servoPins[i], 500, 2400);  // min, max pulse width
```

### Changing Servo Pins

Edit pin assignments in `hardware hand/src/hand.cpp`:

```cpp
const int servoPins[5] = {13, 12, 14, 27, 26};
```

### MediaPipe Settings

Edit `index.js` to adjust detection sensitivity:

```javascript
hands.setOptions({
  maxNumHands: 1,
  modelComplexity: 1,
  minDetectionConfidence: 0.5,
  minTrackingConfidence: 0.5,
});
```

## 🏗️ Project Structure

```
.
├── index.html              # Web interface
├── index.js                # Hand tracking & serial communication
├── index.css               # Styling
├── README.MD               # This file
└── hardware hand/
    ├── platformio.ini      # PlatformIO configuration
    └── src/
        ├── hand.cpp        # ESP32 firmware
        └── uhand.ino       # Arduino Uno version (legacy)
```

## 🐛 Troubleshooting

**Camera not working**:
- Grant browser camera permissions
- Check if another app is using the webcam

**Serial connection fails**:
- Use Chrome/Edge (Firefox doesn't support Web Serial API)
- Check ESP32 USB connection
- Try different USB port
- Install CH340/CP2102 drivers if needed

**Servos not moving**:
- Verify servo power supply (5V with sufficient current)
- Check wiring connections
- Open browser console for error messages
- Ensure baud rate matches (9600)

**Jerky/erratic movements**:
- Click "Reset Min/Max" to recalibrate
- Ensure good lighting for hand detection
- Keep hand clearly visible in frame
- Adjust detection confidence in code

## 🔮 Future Improvements

- [ ] Add gesture recognition for specific commands
- [ ] Implement smooth servo movement interpolation
- [ ] Support for multiple hand detection
- [ ] Mobile app version
- [ ] Record and playback hand movements
- [ ] Machine learning for custom gesture training

## 📄 License

This project is open source and available under the MIT License.

## 👨‍💻 Author

**Hung Anh**
- GitHub: [@hunganh1310](https://github.com/hunganh1310)

## 🙏 Acknowledgments

- [MediaPipe](https://mediapipe.dev/) for hand tracking
- [ESP32Servo](https://github.com/madhephaestus/ESP32Servo) library
- Web Serial API community

---

**Note**: This project requires a browser with Web Serial API support. Currently supported browsers include Chrome, Edge, and Opera (version 89+).