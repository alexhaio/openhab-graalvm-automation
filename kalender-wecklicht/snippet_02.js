Group sgBedroom "Schlafzimmer" (sgFirstFloor)

Group:Switch:COUNT(ON) igCalWaking "Weckprofil" (sgBedroom)["WebService","WakeupProfile"] { wakeup=""[duration=30, max=60, step=2] }
Switch KalenderWecken_CurrentEventPresence "Current Event Presence" (igCalWaking,tgWakeupEvents)["Status","Presence"] { channel="icalendar:calendar:Wecken:current_presence" }
String KalenderWecken_CurrentEventTitle "Current Event Title" (igCalWaking) { channel="icalendar:calendar:Wecken:current_title" }
DateTime KalenderWecken_CurrentEventStart "Current Event Start" (igCalWaking)["Status","Timestamp"] { channel="icalendar:calendar:Wecken:current_start" }

Group:Switch tgWakeupEvents "Weck-Events"

Group igSchlafzimmerLight "Deckenlicht Schlafzimmer" (sgBedroom)
Dimmer SchlafzimmerRoom_Helligkeit "Licht" <DimmableLight> (igSchlafzimmerLight,sgBedroom)["Control","Brightness","WakeupLight"] { autoupdate="false", channel="mqtt:topic:myMosquitto:HueBulbBedRoom:brightness" }
