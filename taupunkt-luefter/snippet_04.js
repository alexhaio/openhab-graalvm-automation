// Taupunkte
Number:Temperature    WetterstationDewPoint     "Taupunkt Außen [%.2f °C]"    <rain>          { channel="mqtt:topic:myMosquitto:Arduino_55:dew_point" }
Number:Temperature    Keller_DewPoint           "Taupunkt Keller [%.2f °C]"   <rain>          { channel="mqtt:topic:myMosquitto:Arduino_57:dew_point" }

// Temperaturen (für Unterkühlungsschutz)
Number:Temperature    WetterstationTemperature  "Außentemperatur [%.1f °C]"   <temperature>   { channel="mqtt:topic:myMosquitto:Arduino_55:temperature" }
Number:Temperature    Keller_Temperature        "Kellertemperatur [%.1f °C]"  <temperature>   { channel="mqtt:topic:myMosquitto:Arduino_57:temperature" }

// Relais-Aktor für Lüfter
Switch                Keller_Luefter_Switch     "Kellerlüfter [%s]"           <fan>           { channel="mqtt:topic:myMosquitto:esphome_fan:relay" }
