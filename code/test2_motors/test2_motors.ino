const int LEFT = D1, RIGHT = D3;
const int POWER = 180;

void setup() {
  ledcAttachChannel(LEFT, 5000, 8, 4);
  ledcAttachChannel(RIGHT, 5000, 8, 5);
}

void buzz(int left, int right) {
  ledcWrite(LEFT, left);
  ledcWrite(RIGHT, right);
  delay(500);
  ledcWrite(LEFT, 0);
  ledcWrite(RIGHT, 0);
  delay(500);
}

void loop() {
  buzz(POWER, 0);
  buzz(0, POWER);
  buzz(POWER, POWER);
  delay(1000);
}
