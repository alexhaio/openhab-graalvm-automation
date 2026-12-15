import java.util.Map
import java.util.List
import org.openhab.core.model.script.ScriptServiceUtil


//1 Vol-% = 10.000 ppm | ml/m³

//Quellen
//https://www.air-q.com/grenzwerte
//https://www.abc-gefahren.de/dateien/ausbildung/elh/3_gsg_grenzwerte_gase.pdf


//--Lux--
val Lux_Ref_moonless_overcast_night_sky=0.0001|"lx"
val Lux_Ref_moonless_clear_night_sky_with_airglow=0.002|"lx"	
val Lux_Ref_full_moon_on_a_clear_night=0.7|"lx"					//0.27 - 1.0
val Lux_Ref_civil_twilight_under_clear_sky=3.4|"lx"
val Lux_Ref_corridor=100|"lx"
val Lux_Ref_bedroom=150|"lx"
val Lux_Ref_living_room=200|"lx"
val Lux_Ref_kitchen_bathroom=300|"lx"
val Lux_Ref_sunrise_sunset=400|"lx"								
val Lux_Ref_office=500|"lx"										//320 - 500
val Lux_Ref_overcast_day=1000|"lx"						
val Lux_Ref_fully_daylight_without_direct_sun=17000|"lx"		//10.000 -  25.000
val Lux_Ref_direct_sunlight=50000|"lx"							//32.000 - 100.000


//--Radiation--
//https://www.bfs.de/DE/themen/ion/strahlenschutz/grenzwerte/grenzwerte.html//:~:text=Der%20Grenzwert%20f%C3%BCr%20die%20effektive,sind%20von%20diesen%20Begrenzungen%20ausgeschlossen.
//http://cholla.mmto.org/electronics/geiger/banggood/M4011.pdf

// Business : in milliSievert
val Rad_GW_business_year=20|"mSv"
val Rad_GW_emergency_case=250|"mSv"
val Rad_GW_business_lifetime=400|"mSv"
val Rad_GW_childbearing_women_per_month=2|"mSv"

// Privates : in milliSievert
val Rad_GW_underaged_and_unborn_people_per_year=1|"mSv"
val Rad_GW_organdosis_per_year=15|"mSv"

// Grenzwerte für kurze Zeiträume : in milliSievert
val Rad_GW_unborn_permanently_damaged=0.1|"mSv"		//Unterer Schätzwert des Schwellenwerts für Schädigungen des Ungeborenen
val Rad_GW_reversable_illness=1|"mSv"				//Bei akuter Exposition treten ab diesem Schwellenwert akute Strahleneffekte auf (zum Beispiel Kopfschmerzen, Übelkeit, Erbrechen)
val Rad_GW_potentially_deadly=3|"mSv"				//Ohne medizinische Eingreifen sterben bei dieser Dosis 50 Prozent der exponierten Personen nach 3-6 Wochen, wenn es sich um eine in kurzer Zeit erfahrene Strahlenbelastung handelte (LD50)
val Rad_GW_deadly=8|"mSv"							//Ohne entsprechende medizinische Behandlung bestehen nur geringe Überlebenschancen, wenn es sich um eine in kurzer Zeit erfahrene Strahlenbelastung handelte
val Rad_M4011_min_radiation_per_hour=20|"µSv"		// / h
val Rad_M4011_max_radiation_per_hour=120|"µSv"		// / h

//-- Humidity : Luftfeuchte in Prozent --
val Humidity_GW_lo=40.0|"%"
val Humidity_GW_hi=61.0|"%"

//-- Atemluft --
//		Gefahrbeschreibung = ""
//		explosiv = false
//		untereExplosionsgrenze = null //Vol %
//		HautresorptiverGefahrstoff = false	//Schutzkleidung tragen!
//		GewoehnungDesGeruchssinns = null

//	Acute Exposure Guideline Levels
//		AEGL1 = null	//ppm, Schwelle zum Unwohlsein
//		AEGL2 = null	//ppm, Schwelle zur Einschränkung
//		AEGL3 = null	//ppm, Schwelle zur tödl. Wirkung

//		ETW1 = null		//ppm, Einsatztoleranzwert nach 1h Expositionszeit
//		ETW4 = null		//ppm, Einsatztoleranzwert nach 4h Expositionszeit
//		MAK = null		//ppm, max. Arbeitsplatzkonzentration

	val Air_relGasdichte = 1
	val Air_mol = 29.949 //g/mol

//		GW = null	//eigens verwendeter Grenzwert


//-- H2 : Wasserstoff --
	val H2_Gefahrbeschreibung = "erstickend; explosiv"
	val H2_untereExplosionsgrenze = 40000|"ppm"
	val H2_relGasdichte = 0.06
	val H2_mol = 2.02 //g/mol

	val H2_GW = 40000|"ppm"		//eigens verwendeter Grenzwert: Explosionsgefahr


//-- LPG : leicht verflüssigbare Kohlenwasserstoff-Verbindungen (CmHn) --
	//	Propan C3H8, Propen (Propylen) C3H6, Butan C4H10, Buten (Butylen) C4H8, Isobutan (Methylpropan) C4H10, Isobuten (Methylpropen) C4H8
	val LPG_Gefahrbeschreibung = "erstickend / Wirkung auf Blut, Nerven und Zellen; explosiv"
	val LPG_untereExplosionsgrenze = 14000|"ppm"

	val LPG_MAK = 1000|"ppm"		//ppm, max. Arbeitsplatzkonzentration

	val LPG_relGasdichte = 2.1
	val LPG_mol = 42.08 //g/mol -> Propen

	val LPG_GW = 1000|"ppm"			//ppm, eigens verwendeter Grenzwert: MAK


//-- CH4 : Methan --
	val CH4_Gefahrbeschreibung = "erstickend; explosiv"
	val CH4_untereExplosionsgrenze = 44000|"ppm"
	val CH4_relGasdichte = 0.055
	val CH4_mol = 16.04 //g/mol

	val CH4_GW = 44000|"ppm"		//ppm, eigens verwendeter Grenzwert: Explosionsgefahr


//-- CO : Kohlenstoffmonoxid --
	val CO_Gefahrbeschreibung = "Wirkung auf Blut, Nerven und Zellen; explosiv"
	val CO_untereExplosionsgrenze = 130000|"ppm"

	//	Acute Exposure Guideline Levels
	val CO_AEGL2 = 33|"ppm"			//ppm, Schwelle zur Einschränkung

	val CO_ETW1 = 83|"ppm"			//ppm, Einsatztoleranzwert nach 1h Expositionszeit
	val CO_ETW4 = 33|"ppm"			//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	val CO_MAK = 30|"ppm"			//ppm, max. Arbeitsplatzkonzentration

	val CO_relGasdichte = 0.96
	val CO_mol = 17.03 				//g/mol

	val CO_GW = 8|"ppm"				//ppm, eigens verwendeter Grenzwert: Umweltbundesamt 8h-Mittelwert


//-- Smoke : Rauch --


//-- C3H8 : Propan --
	val C3H8_Gefahrbeschreibung = "erstickend; explosiv"
	val C3H8_untereExplosionsgrenze = 17000|"ppm"

	val C3H8_MAK = 1000|"ppm"		//ppm, max. Arbeitsplatzkonzentration

	val C3H8_GW = 1000|"ppm"		//ppm, eigens verwendeter Grenzwert: MAK


//-- C6H6 : Benzol --
	val C6H6_Gefahrbeschreibung = "Wirkung auf Blut, Nerven und Zellen; explosiv"
	val C6H6_untereExplosionsgrenze = 12000|"ppm"
	val C6H6_HautresorptiverGefahrstoff = true	//Schutzkleidung tragen!

	//	Acute Exposure Guideline Levels
	val C6H6_AEGL1 = 18|"ppm"		//ppm, Schwelle zum Unwohlsein
	val C6H6_AEGL2 = 400|"ppm"		//ppm, Schwelle zur Einschränkung

	val C6H6_ETW4 = 20|"ppm"		//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	val C6H6_MAK = 1|"ppm"			//ppm, max. Arbeitsplatzkonzentration

	val C6H6_relGasdichte = 2.7
	val C6H6_mol = 78.114 			//g/mol

	val C6H6_GW = 1|"ppm"			//ppm, eigens verwendeter Grenzwert


//-- C6H14 : Hexan --
	val C6H14_Gefahrbeschreibung = "Wirkung auf Blut, Nerven und Zellen; explosiv"
	val C6H14_untereExplosionsgrenze = 11000|"ppm"

	//	Acute Exposure Guideline Levels
	val C6H14_AEGL2 = 2900|"ppm"	//ppm, Schwelle zur Einschränkung

	val C6H14_ETW1 = 2900|"ppm"		//ppm, Einsatztoleranzwert nach 1h Expositionszeit
	val C6H14_ETW4 = 2900|"ppm"		//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	val C6H14_MAK =  50|"ppm"		//ppm, max. Arbeitsplatzkonzentration

	val C6H14_relGasdichte = 3.0
	val C6H14_mol = 86.17 			//g/mol

	val C6H14_GW = 50|"ppm"			//ppm, eigens verwendeter Grenzwert


//-- NOx : Stickstoffoxide --
	val NOx_Gefahrbeschreibung = "reizend"

	//	Acute Exposure Guideline Levels
	val NOx_AEGL1 = 0.5|"ppm"		//ppm, Schwelle zum Unwohlsein
	val NOx_AEGL2 = 8.2|"ppm"		//ppm, Schwelle zur Einschränkung

	val NOx_ETW1 = 12|"ppm"			//ppm, Einsatztoleranzwert nach 1h Expositionszeit
	val NOx_ETW4 = 8.2|"ppm"		//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	val NOx_MAK = 5|"ppm"			//ppm, max. Arbeitsplatzkonzentration

	val NOx_relGasdichte = 1.6
	val NOx_mol = 46.01				//g/mol

	val NOx_GW = 0.5|"ppm"			//ppm, eigens verwendeter Grenzwert: AGS Grenzwert, längerfristige Exposition


//-- CL2 : Chlor --
	val CL2_Gefahrbeschreibung = "reizend; explosiv"

	//	Acute Exposure Guideline Levels
	val CL2_AEGL1 = 0.5|"ppm"	//ppm, Schwelle zum Unwohlsein
	val CL2_AEGL2 = 1|"ppm"		//ppm, Schwelle zur Einschränkung

	val CL2_ETW1 = 1|"ppm"		//ppm, Einsatztoleranzwert nach 1h Expositionszeit
	val CL2_ETW4 = 2|"ppm"		//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	val CL2_MAK = 0.5|"ppm"		//ppm, max. Arbeitsplatzkonzentration

	val CL2_relGasdichte = 2.5
	val CL2_mol = 70.9			//g/mol

	val CL2_GW = 0.5|"ppm"		//ppm, eigens verwendeter Grenzwert


//-- O3 : Ozon --
	//	Acute Exposure Guideline Levels
	val O3_MAK = 0.1|"ppm"		//ppm, max. Arbeitsplatzkonzentration

	val O3_relGasdichte = 1.78
	val O3_mol = 48.00			//g/mol

	val O3_GW = 0.06|"ppm"		//ppm, eigens verwendeter Grenzwert: Umweltbundesamt
	//https://www.engineeringtoolbox.com/air-contaminants-limits-d_1538.html
	val O3_GW_mgm3=180|"mg/m³"


//-- CO2 : Kohlenstoffdioxid --
	val CO2_Gefahrbeschreibung = "erstickend, Wirkung auf Blut, Nerven und Zellen"

	val CO2_ETW4 = 10000|"ppm"	//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	val CO2_MAK = 5000|"ppm"	//ppm, max. Arbeitsplatzkonzentration

	val CO2_relGasdichte = 1.5
	val CO2_mol = 44.01 //g/mol
		
	val CO2_GW=1000|"ppm"				//ppm, eigens verwendeter Grenzwert: Lüften-Schwellwert
	val CO2_GW_MQ135=600|"ppm"			//ppm, Mess-Ende des MQ135

//-- C2H5OH : Ethanol (evtl. auch andere Alkohole) --
	val C2H5OH_Gefahrbeschreibung = "Wirkung auf Blut, Nerven und Zellen; explosiv"
	val C2H5OH_untereExplosionsgrenze = 31000|"ppm"

	val C2H5OH_ETW4 = 3000|"ppm"	//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	val C2H5OH_MAK = 500|"ppm"		//ppm, max. Arbeitsplatzkonzentration

	val C2H5OH_relGasdichte = 1.6
	val C2H5OH_mol = 46.07 //g/mol

	val C2H5OH_GW = 500|"ppm"	//ppm, eigens verwendeter Grenzwert: MAK


//-- NH4 : Ammonium --
	val NH4_mol = 18 //g/mol


//-- CH3 : Toluol --
	val CH3_Gefahrbeschreibung = "Wirkung auf Blut, Nerven und Zellen; explosiv"
	val CH3_untereExplosionsgrenze = 11000|"ppm"

	//	Acute Exposure Guideline Levels
	val CH3_AEGL1 = 67|"ppm"	//ppm, Schwelle zum Unwohlsein
	val CH3_AEGL2 = 310|"ppm"	//ppm, Schwelle zur Einschränkung

	val CH3_ETW1 = 560|"ppm"	//ppm, Einsatztoleranzwert nach 1h Expositionszeit
	val CH3_ETW4 = 310|"ppm"	//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	val CH3_MAK = 50|"ppm"		//ppm, max. Arbeitsplatzkonzentration

	val CH3_relGasdichte = 3.2
	val CH3_mol = 92.14 //g/mol

	val CH3_GW = 50|"ppm"		//ppm, eigens verwendeter Grenzwert: MAK


//-- CH3_2CO : Aceton --
	val CH3_2CO_Gefahrbeschreibung = "Wirkung auf Blut, Nerven und Zellen; explosiv"
	val CH3_2CO_untereExplosionsgrenze = 25000|"ppm"
	//		HautresorptiverGefahrstoff = null	//Schutzkleidung tragen!
	//		GewoehnungDesGeruchssinns = null

	//	//Acute Exposure Guideline Levels
	val CH3_2CO_AEGL1 = 200|"ppm"	//ppm, Schwelle zum Unwohlsein
	val CH3_2CO_AEGL2 = 1400|"ppm"	//ppm, Schwelle zur Einschränkung

	val CH3_2CO_ETW4 = 500|"ppm"	//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	val CH3_2CO_MAK = 500|"ppm"		//ppm, max. Arbeitsplatzkonzentration

	val CH3_2CO_relGasdichte = 2.0
	val CH3_2CO_mol = 58.08 //g/mol

	val CH3_2CO_GW = 200|"ppm"		//ppm, eigens verwendeter Grenzwert: AEGL1


//	// --- Athmosphärische Warnungen ---
//	// entsprechend #blf-unlinked/https://www.hlnug.de/fileadmin/dokumente/luft/monatsberichte/2018/LHMB_2018-03.pdf
//	
//-- PM10 : Feinstaub PM10 --
//https://www.umweltbundesamt.de/themen/luft/luftschadstoffe-im-ueberblick/feinstaub

val PM10_GW_mgm3=50|"mg/m³"						//max 35x im Jahr Jahresmittel
val PM10_GW_mgm3_averagePerYear=40|"mg/m³"		//im Jahresmittel

//-- PM2.5 : Feinstaub PM2.5 --
//https://www.umweltbundesamt.de/themen/luft/luftschadstoffe-im-ueberblick/feinstaub
val PM25_GW_mgm3_averagePerYear=25|"mg/m³"		//im Jahresmittel

//-- NO2 : Stickstoffdioxid --
//https://www.engineeringtoolbox.com/air-contaminants-limits-d_1538.html
val NO2_GW_mgm3=40|"mg/m³"

//-- SO2 : Schwefeldioxid --
//https://www.engineeringtoolbox.com/air-contaminants-limits-d_1538.html
val SO2_GW_mgm3=20|"mg/m³"


var lastSent = <String, ZonedDateTime>newHashMap

val sendOncePerPeriod = [ GenericItem triggeringItem, Map<String, ZonedDateTime> lastSent, String message, int minutes |
	if(!lastSent.containsKey(triggeringItem.name)){
		lastSent.put(triggeringItem.name, now.minusMinutes(minutes +1))
	}
	var ZonedDateTime oldLastSent = lastSent.get(triggeringItem.name)
	
	var tempTime = oldLastSent
	if(tempTime.plusMinutes(minutes).isBefore(now)){
		getActions("telegram","telegram:telegramBot:home_Bot").sendTelegram(-000000000L,message)
		lastSent.put(triggeringItem.name, now)
	}
]

rule "Sensor warn on limit"
when
	Member of tgWarnOnLimit changed
then
	//which room is affected due to the triggering item room?
	
	//detect itemGroup (ig) of the item
	val String igName = triggeringItem.getGroupNames.findFirst[ String groupName | groupName.startsWith("ig") ]
	if(igName === null){
		logInfo("Test", "triggeringItem: {}", triggeringItem )
	}
	val GroupItem igItem = ScriptServiceUtil.getItemRegistry.getItem(igName) as GroupItem
	
	//detect semanticGroup of the itemGroup
	val String sgName = igItem.getGroupNames.findFirst[ String groupName | groupName.startsWith("sg") ]
	var List<String> roomList = newArrayList(sgName)
	
	//Environment
	val float dewpointEnvironment = (OpenWeatherMapWetterinformationen_Current_Taupunkt.state as Number).floatValue()
	
	
	//do something with the rooms:
	roomList.forEach[ String sgName |
		val roomItem = ScriptServiceUtil.getItemRegistry.getItem(sgName) as GroupItem
		
		//what states has the room?
		val NumberItem dewpointItem = roomItem.allMembers.findFirst[ item | item.hasTag("Measurement") && item.hasTag("Dewpoint") ]
		val float dewpoint = (dewpointItem.state as Number).floatValue
		
		//val NumberItem humidityItem = roomItem.allMembers.findFirst[ item | item.hasTag("Measurement") && item.hasTag("Humidity") ]
		//val float humidity = (humidityItem.state as Number).floatValue
		
		//val NumberItem temperatureItem = roomItem.allMembers.findFirst[ item | item.hasTag("Measurement") && item.hasTag("Temperature") ]
		//val float temperature = (temperatureItem.state as Number).floatValue
		
		val int windows = roomItem.members.filter[ item | item.hasTag("Window")].size()
		val int openWindows = roomItem.members.filter[ item | item.hasTag("Window") && (item.state as Number).intValue > 0].size()
		
		//Was macht die Heizung?
		//Was steht im Heizkalender?
		
		if(triggeringItem.hasTag("Measurement") && triggeringItem.hasTag("Battery")){
			if((triggeringItem.state as Number).intValue <= 20){
				sendOncePerPeriod.apply(triggeringItem,lastSent,String::format("Batterie fast leer: %s in %s", triggeringItem.label , roomItem.label ), 180 )
			}
		}
		
		if(triggeringItem.hasTag("Measurement") && triggeringItem.hasTag("Humidity")){
			if(triggeringItem.state > Humidity_GW_hi){
				if(
					(windows == 0 && dewpoint >= dewpointEnvironment +2)
					|| (openWindows == 0 && dewpoint >= dewpointEnvironment +2 )
				){
					sendOncePerPeriod.apply(triggeringItem,lastSent,String::format("Luftfeuchte hoch: in %s, dringend lüften!", roomItem.label ), 180 )
				}
			}
			
			if(triggeringItem.state < Humidity_GW_lo){
				if(
					(windows == 0 && dewpoint <= dewpointEnvironment -2)
					|| (openWindows == 0 && dewpoint <= dewpointEnvironment -2 )
				){
					sendOncePerPeriod.apply(triggeringItem,lastSent,String::format("Luftfeuchte niedrig: in %s, dringend lüften!", roomItem.label ), 180 )
				}
			}
		}
		
		if(triggeringItem.hasTag("Measurement") && triggeringItem.hasTag("CO2")){
			if(triggeringItem.state > CO2_GW_MQ135){
				if(
					windows == 0
					|| (openWindows == 0 && dewpoint >= dewpointEnvironment +3 )
				){
					logInfo("Test", "triggeringItem: {}; Grenzwert: {}", triggeringItem, CO2_GW_MQ135 )
					sendOncePerPeriod.apply(triggeringItem,lastSent,String::format("CO2 hoch: in %s, dringend lüften!", roomItem.label ), 180 )
				}
			}
		}
		
		if(triggeringItem.hasTag("Measurement") && triggeringItem.hasTag("Radiation")){
			//Short-term Radiation
			if( triggeringItem.hasTag("mmSvph") ){
				if(triggeringItem.state > Rad_GW_childbearing_women_per_month){
					logInfo("Test", "triggeringItem: {}; Grenzwert: {}", triggeringItem, Rad_GW_childbearing_women_per_month )
					sendOncePerPeriod.apply(triggeringItem,lastSent,"Radioaktivität überschreitet kurzfristige Grenzwerte", 180 )
				}
			}
			
			//Mid-term Radiation
			if( triggeringItem.hasTag("mSvpm") ){
				if(triggeringItem.state > Rad_GW_childbearing_women_per_month){
					logInfo("Test", "triggeringItem: {}; Grenzwert: {}", triggeringItem, Rad_GW_childbearing_women_per_month )
					sendOncePerPeriod.apply(triggeringItem,lastSent,"Radioaktivität überschreitet mittelfristige Grenzwerte", 180 )
				}
			}
			
			//Long-term Radiation
			if( triggeringItem.hasTag("mSvpa") ){
				if(triggeringItem.state > Rad_GW_organdosis_per_year){
					logInfo("Test", "triggeringItem: {}; Grenzwert: {}", triggeringItem, Rad_GW_organdosis_per_year )
					sendOncePerPeriod.apply(triggeringItem,lastSent,"Radioaktivität überschreitet langfristige Grenzwerte", 180 )
				}
			}
		}
		
		if(triggeringItem.hasTag("Measurement") && triggeringItem.hasTag("O3")){
			if(triggeringItem.state > O3_GW_mgm3){
				logInfo("Test", "triggeringItem: {}; Grenzwert: {}", triggeringItem, O3_GW_mgm3 )
				sendOncePerPeriod.apply(triggeringItem,lastSent,"Athmosphärische Warnung: O3 (Ozon) kritisch!", 180 )
			}
		}
		
		if(triggeringItem.hasTag("Measurement") && triggeringItem.hasTag("PM10")){
			if(triggeringItem.state > PM10_GW_mgm3){
				logInfo("Test", "triggeringItem: {}; Grenzwert: {}", triggeringItem, PM10_GW_mgm3 )
				sendOncePerPeriod.apply(triggeringItem,lastSent,"Athmosphärische Warnung: PM10 (Feinstaubpartikel 10µm) kritisch!", 180 )
			}
		}
		
		if(triggeringItem.hasTag("Measurement") && triggeringItem.hasTag("PM25")){
			if(triggeringItem.state > PM25_GW_mgm3_averagePerYear){
				logInfo("Test", "triggeringItem: {}; Grenzwert: {}", triggeringItem, PM25_GW_mgm3_averagePerYear )
				sendOncePerPeriod.apply(triggeringItem,lastSent,"Athmosphärische Warnung: PM2.5 (Feinstaubpartikel 2.5µm) kritisch!", 180 )
			}
		}
		
		if(triggeringItem.hasTag("Measurement") && triggeringItem.hasTag("NO2")){
			if(triggeringItem.state > NO2_GW_mgm3){
				logInfo("Test", "triggeringItem: {}; Grenzwert: {}", triggeringItem, NO2_GW_mgm3 )
				sendOncePerPeriod.apply(triggeringItem,lastSent,"Athmosphärische Warnung: NO2 (Stickstoffdioxid) kritisch!", 180 )
			}
		}
		
		if(triggeringItem.hasTag("Measurement") && triggeringItem.hasTag("SO2")){
			if(triggeringItem.state > SO2_GW_mgm3){
				logInfo("Test", "triggeringItem: {}; Grenzwert: {}", triggeringItem, SO2_GW_mgm3 )
				sendOncePerPeriod.apply(triggeringItem,lastSent,"Athmosphärische Warnung: SO2 (Stickstoffdioxid) kritisch!", 180 )
			}
		}
	
	]
end
