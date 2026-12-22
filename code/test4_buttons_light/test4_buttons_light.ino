const int LIGHT = D2, TALK = D8, SOS = D9;

void setup() {
  Serial.begin(115200);
  pinMode(LIGHT, OUTPUT);
  pinMode(TALK, INPUT_PULLUP);
  pinMode(SOS, INPUT_PULLUP);
}

void loop() {
  if (digitalRead(TALK) == LOW) {
    Serial.println("TALK");
    digitalWrite(LIGHT, HIGH);
  } else if (digitalRead(SOS) == LOW) {
    Serial.println("SOS");
    digitalWrite(LIGHT, (millis() / 100) % 2);
  } else {
    digitalWrite(LIGHT, LOW);
  }
  delay(20);
}
