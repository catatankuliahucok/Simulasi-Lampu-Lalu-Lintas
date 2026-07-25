export const ARDUINO_BASIC_SKETCH = `/*
  =============================================================
  SIMULASI LAMPU LALU LINTAS 3D + SERIAL PORT (ARDUINO SKETCH)
  =============================================================
  Program ini mendengarkan perintah Serial dari Aplikasi Simulasi 3D
  atau mengirim status tombol/sensor ke Aplikasi 3D.

  Pin Out Arduino:
  - Pin 8  : LED Merah Lalu Lintas
  - Pin 9  : LED Kuning Lalu Lintas
  - Pin 10 : LED Hijau Lalu Lintas
  - Pin 11 : LED Pejalan Kaki (Jalan/Hijau)
  - Pin 12 : Tombol Penyeberang (Pedestrian Request Button)
*/

const int PIN_RED = 8;
const int PIN_YELLOW = 9;
const int PIN_GREEN = 10;
const int PIN_PED = 11;
const int PIN_BTN = 12;

int lastBtnState = HIGH;

void setup() {
  Serial.begin(9600); // Harus cocok dengan Baud Rate di Aplikasi

  pinMode(PIN_RED, OUTPUT);
  pinMode(PIN_YELLOW, OUTPUT);
  pinMode(PIN_GREEN, OUTPUT);
  pinMode(PIN_PED, OUTPUT);
  pinMode(PIN_BTN, INPUT_PULLUP);

  // Set default ke Lampu Merah
  setLightState("RED");
  Serial.println("SYS:READY");
}

void loop() {
  // 1. Menerima Perintah dari Aplikasi 3D Web
  if (Serial.available() > 0) {
    String command = Serial.readStringUntil('\\n');
    command.trim();

    if (command == "RED" || command == "SET_RED" || command == "R") {
      setLightState("RED");
      Serial.println("ACK:RED");
    } 
    else if (command == "YELLOW" || command == "SET_YELLOW" || command == "Y") {
      setLightState("YELLOW");
      Serial.println("ACK:YELLOW");
    } 
    else if (command == "GREEN" || command == "SET_GREEN" || command == "G") {
      setLightState("GREEN");
      Serial.println("ACK:GREEN");
    }
    else if (command == "PED_WALK") {
      digitalWrite(PIN_PED, HIGH);
      Serial.println("ACK:PED_WALK");
    }
    else if (command == "PED_STOP") {
      digitalWrite(PIN_PED, LOW);
      Serial.println("ACK:PED_STOP");
    }
    else if (command == "GET_STATUS") {
      Serial.println("STATUS:OK");
    }
  }

  // 2. Membaca Tombol Fisik Penyeberang Jalan (Pushbutton)
  int currentBtnState = digitalRead(PIN_BTN);
  if (lastBtnState == HIGH && currentBtnState == LOW) {
    // Tombol Ditekan -> Kirim Perintah ke Simulasi 3D Web
    Serial.println("PED_BTN");
    delay(200); // Debounce
  }
  lastBtnState = currentBtnState;
}

void setLightState(String state) {
  if (state == "RED") {
    digitalWrite(PIN_RED, HIGH);
    digitalWrite(PIN_YELLOW, LOW);
    digitalWrite(PIN_GREEN, LOW);
  } else if (state == "YELLOW") {
    digitalWrite(PIN_RED, LOW);
    digitalWrite(PIN_YELLOW, HIGH);
    digitalWrite(PIN_GREEN, LOW);
  } else if (state == "GREEN") {
    digitalWrite(PIN_RED, LOW);
    digitalWrite(PIN_YELLOW, LOW);
    digitalWrite(PIN_GREEN, HIGH);
  }
}
`;

export const ARDUINO_CONTROLLER_MASTER_SKETCH = `/*
  =============================================================
  ARDUINO SEBAGAI MASTER KONTROLER UTAMA LAMPU LALU LINTAS
  =============================================================
  Arduino mengontrol waktu otomatis & mengirim status via Serial ke
  Simulasi 3D BabylonJS untuk visualisasi real-time.
*/

const int PIN_RED = 8;
const int PIN_YELLOW = 9;
const int PIN_GREEN = 10;

unsigned long previousMillis = 0;
int currentStage = 0; // 0: RED, 1: GREEN, 2: YELLOW

const unsigned long RED_TIME = 10000;   // 10 Detik Merah
const unsigned long GREEN_TIME = 8000;  // 8 Detik Hijau
const unsigned long YELLOW_TIME = 3000; // 3 Detik Kuning

void setup() {
  Serial.begin(115200); // High Speed Serial
  pinMode(PIN_RED, OUTPUT);
  pinMode(PIN_YELLOW, OUTPUT);
  pinMode(PIN_GREEN, OUTPUT);

  updateLights();
}

void loop() {
  unsigned long currentMillis = millis();

  // Membaca perintah manual interupsi dari Web
  if (Serial.available() > 0) {
    String cmd = Serial.readStringUntil('\\n');
    cmd.trim();
    if (cmd == "FORCE_RED") { currentStage = 0; previousMillis = currentMillis; updateLights(); }
    if (cmd == "FORCE_GREEN") { currentStage = 1; previousMillis = currentMillis; updateLights(); }
  }

  // Siklus Otomatis
  if (currentStage == 0 && (currentMillis - previousMillis >= RED_TIME)) {
    currentStage = 1; // Ke Hijau
    previousMillis = currentMillis;
    updateLights();
  }
  else if (currentStage == 1 && (currentMillis - previousMillis >= GREEN_TIME)) {
    currentStage = 2; // Ke Kuning
    previousMillis = currentMillis;
    updateLights();
  }
  else if (currentStage == 2 && (currentMillis - previousMillis >= YELLOW_TIME)) {
    currentStage = 0; // Ke Merah
    previousMillis = currentMillis;
    updateLights();
  }
}

void updateLights() {
  digitalWrite(PIN_RED, currentStage == 0 ? HIGH : LOW);
  digitalWrite(PIN_GREEN, currentStage == 1 ? HIGH : LOW);
  digitalWrite(PIN_YELLOW, currentStage == 2 ? HIGH : LOW);

  if (currentStage == 0) Serial.println("STATE:RED");
  if (currentStage == 1) Serial.println("STATE:GREEN");
  if (currentStage == 2) Serial.println("STATE:YELLOW");
}
`;
