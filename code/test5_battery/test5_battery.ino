void setup() {
  Serial.begin(115200);
}

void loop() {
  long sum = 0;
  for (int i = 0; i < 16; i++) sum += analogReadMilliVolts(D0);
  float volts = (sum / 16.0) * 2 / 1000;
  Serial.printf("Battery: %.2f V\n", volts);
  delay(1000);
}
