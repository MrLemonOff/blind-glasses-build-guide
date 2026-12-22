#include <Wire.h>
#include <vl53l8cx.h>
#include "camera_page.h"

const bool SWAP_LEFT_RIGHT = false;
int FAR_MM = 2000, NEAR_MM = 1000, STOP_MM = 500;
const int POWER = 180;
const float LOW_BATTERY = 3.55;

const int BAT = D0, LEFT = D1, LIGHT = D2, RIGHT = D3, TRIG = D6, ECHO = D7, TALK = D8, SOS = D9;

VL53L8CX tof(&Wire, -1);
volatile uint32_t lastGood = 0;
volatile int levelLeft = 0, levelRight = 0;
volatile int sayCount = 0, sayMs = 200;
volatile bool wantCamera = false;
bool sosOn = false;
bool tofOk = false;

const int NOTHING = 9999;
struct Side { int ref = NOTHING; uint32_t changed = 0; };
Side sL, sR;

bool answers(uint8_t address) {
  Wire.beginTransmission(address);
  return Wire.endTransmission() == 0;
}

void motors(bool left, bool right) {
  ledcWrite(LEFT, left ? POWER : 0);
  ledcWrite(RIGHT, right ? POWER : 0);
}

bool pattern(int level, uint32_t t) {
  switch (level) {
    case 1: return t % 700 < 130;
    case 2: return t % 220 < 110;
    case 3: return true;
    case 4: return t % 2000 < 70;
  }
  return false;
}

void buzzTask(void*) {
  for (;;) {
    uint32_t t = millis();
    if (t - lastGood > 1500) {
      bool on = t % 3000 < 900 && t % 300 < 130;
      motors(on, on);
    } else if (sayCount > 0) {
      motors(true, true);   vTaskDelay(pdMS_TO_TICKS(sayMs));
      motors(false, false); vTaskDelay(pdMS_TO_TICKS(250));
      sayCount = sayCount - 1;
    } else {
      motors(pattern(levelLeft, t), pattern(levelRight, t));
    }
    vTaskDelay(pdMS_TO_TICKS(10));
  }
}

void cameraTask(void*) {
  bool running = false;
  for (;;) {
    if (wantCamera && !running) { running = true;  if (!cameraPageStart()) Serial.println("camera problem"); }
    if (!wantCamera && running) { running = false; cameraPageStop(); }
    if (running) server.handleClient();
    vTaskDelay(pdMS_TO_TICKS(running ? 3 : 100));
  }
}

bool startTof() {
  if (!answers(0x29)) return false;
  tof.begin();
  return tof.init() == 0
      && tof.set_resolution(VL53L8CX_RESOLUTION_4X4) == 0
      && tof.set_ranging_frequency_hz(15) == 0
      && tof.start_ranging() == 0;
}

int seenLeft = NOTHING, seenMiddle = NOTHING, seenRight = NOTHING;

void readTof() {
  uint8_t ready = 0;
  if (!tofOk || !answers(0x29) || tof.check_data_ready(&ready) != 0 || !ready) return;
  static VL53L8CX_ResultsData r;
  if (tof.get_ranging_data(&r) != 0) return;
  int side[4] = {NOTHING, NOTHING, NOTHING, NOTHING};
  for (int i = 0; i < 16; i++) {
    bool good = r.nb_target_detected[i] > 0 && (r.target_status[i] == 5 || r.target_status[i] == 9);
    if (good && r.distance_mm[i] > 20) side[i % 4] = min(side[i % 4], (int)r.distance_mm[i]);
  }
  seenLeft   = SWAP_LEFT_RIGHT ? side[3] : side[0];
  seenRight  = SWAP_LEFT_RIGHT ? side[0] : side[3];
  seenMiddle = min(side[1], side[2]);
  lastGood = millis();
}

int seenUltrasonic = NOTHING;
void readUltrasonic() {
  static uint32_t last = 0;
  if (millis() - last < 70) return;
  last = millis();
  digitalWrite(TRIG, LOW);  delayMicroseconds(3);
  digitalWrite(TRIG, HIGH); delayMicroseconds(10);
  digitalWrite(TRIG, LOW);
  int mm = pulseIn(ECHO, HIGH, 15000) * 0.1715;
  seenUltrasonic = mm > 20 ? mm : NOTHING;
}

uint8_t imu = 0;
float level0[3] = {0, 0, 1};
bool readImu(float* g) {
  if (!imu) return false;
  Wire.beginTransmission(imu); Wire.write(0x28);
  if (Wire.endTransmission(false) != 0 || Wire.requestFrom(imu, (uint8_t)6) != 6) return false;
  for (int i = 0; i < 3; i++) {
    uint8_t lo = Wire.read();
    g[i] = (int16_t)(lo | (Wire.read() << 8)) * 0.000122;
  }
  return true;
}
void startImu() {
  imu = answers(0x6A) ? 0x6A : answers(0x6B) ? 0x6B : 0;
  if (!imu) return;
  Wire.beginTransmission(imu); Wire.write(0x10); Wire.write(0x48); Wire.endTransmission();
  delay(100);
  readImu(level0);
}
float tilt() {
  float g[3];
  if (!readImu(g)) return 0;
  float dot = 0, a = 0, b = 0;
  for (int i = 0; i < 3; i++) { dot += g[i] * level0[i]; a += g[i] * g[i]; b += level0[i] * level0[i]; }
  if (a < 0.1 || b < 0.1) return 0;
  return acos(constrain(dot / sqrt(a * b), -1.0, 1.0)) * 57.3;
}

int decide(int mm, Side& s, bool headTilted) {
  int farMm  = headTilted ? 700 : FAR_MM;
  int nearMm = headTilted ? 450 : NEAR_MM;
  int stopMm = headTilted ? 250 : STOP_MM;
  if (mm > farMm) { s.ref = NOTHING; return 0; }
  if (abs(mm - s.ref) > 150) { s.ref = mm; s.changed = millis(); }
  if (millis() - s.changed > 3000) return 4;
  return mm < stopMm ? 3 : mm < nearMm ? 2 : 1;
}

float batteryVolts() {
  long sum = 0;
  for (int i = 0; i < 16; i++) sum += analogReadMilliVolts(BAT);
  return sum / 16.0 * 2 / 1000;
}

void say(int buzzes, int ms) { sayMs = ms; sayCount = buzzes; }

void buttons() {
  static uint32_t talkDown = 0, sosDown = 0;
  static bool talkDone = false, sosDone = false;
  uint32_t t = millis();

  if (digitalRead(TALK) == LOW) {
    if (!talkDown) { talkDown = t; talkDone = false; }
    if (!talkDone && t - talkDown > 3000) { talkDone = true; wantCamera = !wantCamera; say(wantCamera ? 2 : 1, 500); }
  } else if (talkDown) {
    if (!talkDone && t - talkDown > 40) {
      float v = batteryVolts();
      say(v > 3.95 ? 4 : v > 3.8 ? 3 : v > 3.65 ? 2 : 1, 200);
    }
    talkDown = 0;
  }

  if (digitalRead(SOS) == LOW) {
    if (!sosDown) { sosDown = t; sosDone = false; }
    if (!sosDone && t - sosDown > 3000) { sosDone = true; sosOn = !sosOn; digitalWrite(LIGHT, LOW); say(3, 300); }
  } else sosDown = 0;
}

void sosLight() {
  if (!sosOn) return;
  static const uint8_t s[] = "10101000111011101110001010100000000";
  digitalWrite(LIGHT, s[(millis() / 180) % (sizeof(s) - 1)] == '1');
}

void setup() {
  Serial.begin(115200);
  pinMode(LIGHT, OUTPUT);
  pinMode(TRIG, OUTPUT);
  pinMode(ECHO, INPUT);
  pinMode(TALK, INPUT_PULLUP);
  pinMode(SOS, INPUT_PULLUP);
  cameraLightPin = LIGHT;
  ledcAttachChannel(LEFT, 5000, 8, 4);
  ledcAttachChannel(RIGHT, 5000, 8, 5);
  Wire.begin(D4, D5);
  Wire.setClock(400000);

  tofOk = startTof();
  startImu();
  lastGood = tofOk ? millis() : 0;
  if (tofOk) say(1, 600);
  xTaskCreatePinnedToCore(buzzTask, "buzz", 4096, NULL, 3, NULL, 0);
  xTaskCreatePinnedToCore(cameraTask, "camera", 12288, NULL, 1, NULL, 0);
}

void loop() {
  readTof();
  readUltrasonic();
  buttons();
  sosLight();

  bool tilted = tilt() > 35;
  int middle = min(seenMiddle, seenUltrasonic);
  levelLeft  = decide(min(seenLeft, middle), sL, tilted);
  levelRight = decide(min(seenRight, middle), sR, tilted);

  static uint32_t lastBattery = 0, lastPrint = 0;
  if (millis() - lastBattery > 60000) {
    lastBattery = millis();
    float v = batteryVolts();
    if (v > 2.5 && v < LOW_BATTERY) say(1, 1000);
  }
  if (Serial && millis() - lastPrint > 500) {
    lastPrint = millis();
    Serial.printf("left %d  middle %d  right %d  ultrasonic %d  tilt %.0f  battery %.2f\n",
                  seenLeft, seenMiddle, seenRight, seenUltrasonic, tilt(), batteryVolts());
  }
  delay(5);
}
