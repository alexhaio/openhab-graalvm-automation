Group:Rollershutter fgShutter "Rollos" (sgHouse)

// Tageszeit & Wetterdaten (z. B. OpenWeatherMap)
Switch siDaytime "Tag"
Number:Temperature siFC_MAX_Temp "Vorhersage Tagesmaximum [%.1f °C]"
String siWeatherCondition "Aktuelle Wetter-Condition ID"
String siWeatherConditionFC "Vorhersage Wetter-Condition ID"

// Beispiel-Rollladen (Mitglied von fgShutter)
Group igOfficeBlinds "Büro Rollo" <Blinds> { alexa="Blind" }
Rollershutter OfficeBlinds_Shutter "Position [%d %%]" <Blinds> (igOfficeBlinds,sgOffice,fgShutter)["Blinds"] { channel="avmfritz:HAN_FUN_BLINDS:...:rollershutter" }
