#pragma once
#include <WiFi.h>
#include <WebServer.h>
#include "esp_camera.h"
#include <ESP32_OV5640_AF.h>

const char* WIFI_NAME = "BlindGlasses";
const char* WIFI_PASS = "change-me-123";

WebServer server(80);
OV5640 focus;
int cameraLightPin = -1;

bool cameraOn() {
  camera_config_t c = {};
  c.ledc_channel = LEDC_CHANNEL_0;  c.ledc_timer = LEDC_TIMER_0;
  c.pin_xclk = 10;  c.pin_sccb_sda = 40;  c.pin_sccb_scl = 39;
  c.pin_d7 = 48;  c.pin_d6 = 11;  c.pin_d5 = 12;  c.pin_d4 = 14;
  c.pin_d3 = 16;  c.pin_d2 = 18;  c.pin_d1 = 17;  c.pin_d0 = 15;
  c.pin_vsync = 38;  c.pin_href = 47;  c.pin_pclk = 13;
  c.pin_pwdn = -1;  c.pin_reset = -1;
  c.xclk_freq_hz = 20000000;
  c.pixel_format = PIXFORMAT_JPEG;
  c.frame_size = FRAMESIZE_UXGA;
  c.jpeg_quality = 10;
  c.fb_count = 1;
  c.fb_location = CAMERA_FB_IN_PSRAM;
  c.grab_mode = CAMERA_GRAB_WHEN_EMPTY;
  if (esp_camera_init(&c) != ESP_OK) return false;
  if (focus.start(esp_camera_sensor_get()) && focus.focusInit() == 0) focus.autoFocusMode();
  return true;
}

void sendPage() {
  server.send(200, "text/html",
    "<meta name=viewport content='width=device-width'><title>Glasses camera</title>"
    "<body style='font:20px sans-serif;margin:16px'><h1>Glasses camera</h1>"
    "<p><a href='/'>New photo</a> &nbsp; <a href='/?light=1'>New photo with light</a></p>"
    + String(server.hasArg("light") ? "<img src='/photo.jpg?light=1'" : "<img src='/photo.jpg'")
    + " alt='photo from the glasses' style='max-width:100%'>");
}

void sendPhoto() {
  bool light = server.hasArg("light") && cameraLightPin >= 0;
  if (light) { digitalWrite(cameraLightPin, HIGH); delay(300); }
  camera_fb_t* f = esp_camera_fb_get();
  if (f) esp_camera_fb_return(f);
  f = esp_camera_fb_get();
  if (light) digitalWrite(cameraLightPin, LOW);
  if (!f) { server.send(500, "text/plain", "camera problem"); return; }
  server.sendHeader("Cache-Control", "no-store");
  server.setContentLength(f->len);
  server.send(200, "image/jpeg", "");
  server.client().write(f->buf, f->len);
  esp_camera_fb_return(f);
}

bool cameraPageStart() {
  WiFi.softAP(WIFI_NAME, WIFI_PASS);
  static bool pagesReady = false;
  if (!pagesReady) { server.on("/", sendPage); server.on("/photo.jpg", sendPhoto); pagesReady = true; }
  server.begin();
  return cameraOn();
}

void cameraPageStop() {
  server.stop();
  esp_camera_deinit();
  WiFi.softAPdisconnect(true);
  WiFi.mode(WIFI_OFF);
}
