#include "camera_page.h"

void setup() {
  Serial.begin(115200);
  delay(2000);
  pinMode(D2, OUTPUT);
  cameraLightPin = D2;
  Serial.println(cameraPageStart() ? "Camera OK. Open http://192.168.4.1"
                                   : "Camera NOT found: check its cable and PSRAM = OPI PSRAM");
}

void loop() {
  server.handleClient();
  delay(2);
}
