#include <SoftwareSerial.h>
#include <Servo.h>

const uint8_t servoPins[6] = {7, 6, 5, 4, 3, 2};
Servo servos[6];
int currentAngles[6] = {90, 90, 90, 90, 90, 90};

void setup()
{
  Serial.begin(9600);

  for (int i = 0; i < 6; ++i)
  {
    servos[i].attach(servoPins[i], 500, 2500);
    servos[i].write(currentAngles[i]);
  }

  Serial.println("Ready. Send commands in format: #angle1 angle2 angle3 angle4 angle5 angle6");
}

void loop()
{
  if (Serial.available())
  {
    if (Serial.read() == '#') // Ensure command starts with '#'
    {
      bool updated = false;
      for (int i = 0; i < 6; i++)
      {
        int newAngle = Serial.parseInt();
        newAngle = constrain(newAngle, 0, 180);

        if (newAngle != currentAngles[i]) // Update only if different
        {
          servos[i].write(newAngle);
          currentAngles[i] = newAngle;
          updated = true;
        }
      }
      if (updated)
        Serial.println("Updated positions.");
      else
        Serial.println("No changes detected.");
    }
    else
    {
      while (Serial.available())
        Serial.read(); // Clear buffer
    }
  }
}