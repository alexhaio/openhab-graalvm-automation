Group sgHouse "Haus"
Group:Switch fgNLight "Nachtlicht" (sgHouse) { alexa="Switch" }
Group:Switch fgNLightGuest "Nachtlicht Gäste" (sgHouse) { alexa="Switch" }

Switch siDaytime "Tag"
Switch siCurrentGuests "Gäste anwesend"

// Beispiel 1: ESP32 LED-API (MQTT JSON)
Group igArduino51 "Schlafzimmer ESP32" (sgBedroom)
Switch Arduino51_Status "Status" (igArduino51)["Status"] { channel="mqtt:topic:myMosquitto:Arduino_51:status" }
Switch Arduino51_NL "Nachtlicht" (igArduino51,fgNLight,sgBedroom)["Switch"] { channel="mqtt:topic:myMosquitto:Arduino_51:led_api" [profile="transform:JS", commandFromItemScript="| input == 'ON' ? JSON.stringify({brightness: 25, effect: 'Aurora Glow', speed: 50, intensity: 66, sequential: true}) : JSON.stringify({brightness: 0})", toItemScript="| null"] }

// Beispiel 2: Zigbee2MQTT Lampe (Hue via Bridge)
Group igSteinLight "Wohnzimmer Akzentlicht" (sgLivingRoom)
String zigbee2mqtt_DeviceAnnounce "Device Announce" (igZigbee2MQTT) { expire="1s,waiting", channel="mqtt:topic:myMosquitto:zigbeebridge:announce" }
String x0017880106143f8c_Interface (igSteinLight)["Control","Interface"] { channel="mqtt:topic:myMosquitto:0x0017880106143f8c:interface" }
Switch SteinRoom_NightLight "Nachtlicht" (igSteinLight,fgNLight)["Switch"] { channel="mqtt:topic:myMosquitto:HueBulbLivingRoomDetails:interface" [profile="transform:JS", commandFromItemScript="openhabVar2zigbeebridge.script?type=StringSwitch&var_name=brightness_percent&var_on=40&var_off=0", sourceFormat="%s" ] }
