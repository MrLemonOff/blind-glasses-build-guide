#include <Wire.h>
#include <vl53l8cx.h>

const int TRIG = D6, ECHO = D7;
VL53L8CX tof(&Wire, -1);
bool tofOk = false;

bool answers(uint8_t address) {
  Wire.beginTransmission(address);
  return Wire.endTransmission() == 0;
}

void setup() {
  Serial.begin(115200);
  delay(3000);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  Wire.begin(D4, D5);
  Wire.setClock(400000);

  bool imuOk = answers(0x6A) || answers(0x6B);
  Serial.println(imuOk ? "Motion sensor:   FOUND" : "Motion sensor:   NOT FOUND, check its 4 wires");

  if (!answers(0x29)) {
    Serial.println("Distance sensor: NOT FOUND, check its wires and the SPI/I2C pin to GND");
    return;
  }
  Serial.println("Distance sensor: FOUND, starting (some seconds)...");
  tof.begin();
  tofOk = tof.init() == 0
       && tof.set_resolution(VL53L8CX_RESOLUTION_4X4) == 0
       && tof.set_ranging_frequency_hz(10) == 0
       && tof.start_ranging() == 0;
  Serial.println(tofOk ? "Distance sensor: READY" : "Distance sensor: did not start, unplug USB and try again");
}

int ultrasonicMm() {
  digitalWrite(TRIG, LOW);  delayMicroseconds(3);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  long us = pulseIn(ECHO, HIGH, 25000);
  return us * 0.1715;
}

void loop() {
  if (tofOk && answers(0x29)) {
    uint8_t ready = 0;
    tof.check_data_ready(&ready);
    if (ready) {
      static VL53L8CX_ResultsData r;
      tof.get_ranging_data(&r);
      Serial.println("--- distance picture, in mm (0 = nothing) ---");
      for (int row = 0; row < 4; row++) {
        for (int col = 0; col < 4; col++) {
          int i = row * 4 + col;
          bool good = r.nb_target_detected[i] > 0 && (r.target_status[i] == 5 || r.target_status[i] == 9);
          Serial.printf("%6d", good ? r.distance_mm[i] : 0);
        }
        Serial.println();
      }
    }
  }
  Serial.printf("ultrasonic: %d mm\n", ultrasonicMm());
  delay(400);
}
