#include <Arduino.h>
#include <ESP32Servo.h>

const int servoPins[5] = {13, 12, 14, 27, 26}; 
Servo servos[5];

const int OPEN_ANGLES[5] = {0, 0, 0, 0, 0};
const int CLOSE_ANGLES[5] = {120, 160, 180, 120, 140}; 

unsigned long lastSignalTime = 0;
const unsigned long TIMEOUT = 10000;
bool isResting = false;

void setup() {
  Serial.begin(9600);
  
  for (int i = 0; i < 5; ++i) {
    servos[i].setPeriodHertz(50); 
    servos[i].attach(servoPins[i], 500, 2400);
    servos[i].write(OPEN_ANGLES[i]); 
  }
  
  lastSignalTime = millis();
  Serial.println("ESP32 Ready. Auto-reset enabled (10s).");
}

void loop() {
  if (Serial.available() > 0) {
    String input = Serial.readStringUntil('\n');
    input.trim();
    
    if (input.startsWith("#")) {
      lastSignalTime = millis(); 
      isResting = false;

      input = input.substring(1);
      int vals[5];
      int count = sscanf(input.c_str(), "%d %d %d %d %d", 
                         &vals[0], &vals[1], &vals[2], &vals[3], &vals[4]);

      if (count == 5) {
        for (int i = 0; i < 5; i++) {
          int target = map(vals[i], 0, 180, OPEN_ANGLES[i], CLOSE_ANGLES[i]);
          target = constrain(target, 0, CLOSE_ANGLES[i]); 
          servos[i].write(target);
        }
      }
    }
  }

  if (millis() - lastSignalTime > TIMEOUT) {
    
    if (!isResting) {
      Serial.println("Timeout! Resetting to 0...");
      for (int i = 0; i < 5; i++) {
        servos[i].write(OPEN_ANGLES[i]);
      }
      isResting = true;
    }
  }
}