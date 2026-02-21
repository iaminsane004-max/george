#include <WiFi.h>
#include <HTTPClient.h>
#include <WebServer.h>

// 1. Wi-Fi & Infrastructure Config
const char* ssid = "Anshaj";
const char* password = "femiro47";

// IMPORTANT: Replace with your Laptop's IPv4 Address (from ipconfig)
const String flaskServerIP = "http://192.168.0.XXX:5000/trigger_alert"; 

// 2. Hardware Pin Definitions
const int LASER_1 = 13;
const int LASER_2 = 12;
const int LASER_3 = 14;
const int LASER_4 = 27;
const int BUZZER = 26;
const int LED_GREEN = 25;
const int LED_RED = 33;

// 3. System State Variables
String currentMode = "DISARMED";
bool alarmActive = false;
int sensitivity = 1500; 
unsigned long firstHitTime = 0;
bool waitingForConfirmation = false;
String logs[5];

WebServer server(80);

// --- HELPER FUNCTIONS ---

void triggerTwilioBridge() {
    if (WiFi.status() == WL_CONNECTED) {
        HTTPClient http;
        http.begin(flaskServerIP);
        int httpResponseCode = http.POST("");
        http.end();
    }
}

void sendCORSHeaders() {
    server.sendHeader("Access-Control-Allow-Origin", "*");
    server.sendHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
    server.sendHeader("Access-Control-Allow-Headers", "Content-Type");
}

// --- API HANDLERS ---

void handleGetStatus() {
    sendCORSHeaders();
    String json = "{\"mode\":\"" + currentMode + "\",\"alarm\":" + String(alarmActive ? "true" : "false") + ",\"sensitivity\":" + String(sensitivity) + "}";
    server.send(200, "application/json", json);
}

void handleSetMode() {
    sendCORSHeaders();
    if (server.hasArg("mode")) {
        currentMode = server.arg("mode");
        if (currentMode == "DISARMED") alarmActive = false;
        server.send(200, "text/plain", "OK");
    }
}

void handleClearAlarm() {
    sendCORSHeaders();
    alarmActive = false;
    server.send(200, "text/plain", "OK");
}

void handleGetLogs() {
    sendCORSHeaders();
    server.send(200, "application/json", "[]"); // Simplified for now
}

// --- CORE FUNCTIONS ---

void setup() {
    Serial.begin(115200);

    pinMode(LASER_1, INPUT_PULLUP);
    pinMode(LASER_2, INPUT_PULLUP);
    pinMode(LASER_3, INPUT_PULLUP);
    pinMode(LASER_4, INPUT_PULLUP);
    pinMode(BUZZER, OUTPUT);
    pinMode(LED_GREEN, OUTPUT);
    pinMode(LED_RED, OUTPUT);

    WiFi.begin(ssid, password);
    while (WiFi.status() != WL_CONNECTED) {
        delay(500);
        Serial.print(".");
    }
    
    Serial.println("\nA.E.G.I.S. ONLINE");
    Serial.println(WiFi.localIP());

    server.on("/status", HTTP_GET, handleGetStatus);
    server.on("/set_mode", HTTP_POST, handleSetMode);
    server.on("/clear_alarm", HTTP_POST, handleClearAlarm);
    server.on("/logs", HTTP_GET, handleGetLogs);

    server.begin();
}

void loop() {
    server.handleClient();

    if (currentMode != "DISARMED") {
        bool anyLaserHit = (digitalRead(LASER_1) == LOW || digitalRead(LASER_2) == LOW || 
                            digitalRead(LASER_3) == LOW || digitalRead(LASER_4) == LOW);

        if (anyLaserHit && !alarmActive) {
            if (!waitingForConfirmation) {
                firstHitTime = millis();
                waitingForConfirmation = true;
                Serial.println("A.E.G.I.S. Alert: First beam contact...");
            } else if (millis() - firstHitTime < sensitivity) {
                alarmActive = true;
                Serial.println("CRITICAL: Human Intrusion Confirmed.");
                triggerTwilioBridge();
            }
        }

        if (waitingForConfirmation && (millis() - firstHitTime > sensitivity)) {
            waitingForConfirmation = false;
            Serial.println("False alarm cleared.");
        }
    }

    digitalWrite(BUZZER, alarmActive ? HIGH : LOW);
    digitalWrite(LED_RED, alarmActive ? HIGH : LOW);
    digitalWrite(LED_GREEN, (!alarmActive && currentMode != "DISARMED") ? HIGH : LOW);
}