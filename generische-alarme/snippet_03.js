const { rules, triggers, items, actions, time, Quantity } = require('openhab');

// =========================================================================
// ZENTRALE TELEGRAM-HILFSFUNKTION (liest dynamisch aus siTelegramConfig)
// =========================================================================
const sendTelegramAlert = (message) => {
    const tgConfig = items.getItem('siTelegramConfig');
    const botUid = tgConfig?.getMetadata('bot')?.value;
    const chatIdVal = tgConfig?.getMetadata('chatId')?.value;

    if (!botUid || !chatIdVal) {
        console.warn("[Telegram] Metadaten (bot oder chatId) an 'siTelegramConfig' nicht gefunden!");
        return;
    }

    const telegram = actions.get("telegram", botUid);
    if (!telegram) {
        console.warn(`[Telegram] Action konnte nicht geladen werden fÃ¼r Bot UID: ${botUid}`);
        return;
    }

    try {
        const chatIdLong = Java.type('java.lang.Long').valueOf(chatIdVal);
        telegram.sendTelegram(chatIdLong, message);
    } catch (err) {
        console.error(`[Telegram] Fehler beim Senden: ${err.message}`, err);
    }
};

// Wiederverwendbare Quantity-Konstanten (spart wiederholte Instanziierung)
const Q_0_C  = Quantity('0 Â°C');
const Q_2_C  = Quantity('2 Â°C');
const Q_3_C  = Quantity('3 Â°C');
const Q_30_C = Quantity('30 Â°C');

// Grenzwerte (Auswahl der wichtigsten, um das Skript Ã¼bersichtlich zu halten)
const LIMITS = {
	//1 Vol-% = 10.000 ppm | ml/mÂ³

	//Quellen
	//https://www.air-q.com/grenzwerte
	//https://www.abc-gefahren.de/dateien/ausbildung/elh/3_gsg_grenzwerte_gase.pdf


	//--Lux--
	Lux_Ref_moonless_overcast_night_sky:			Quantity('0.0001 lx'),
	Lux_Ref_moonless_clear_night_sky_with_airglow:	Quantity('0.002 lx'),
	Lux_Ref_full_moon_on_a_clear_night:				Quantity('0.7 lx'),			//0.27 - 1.0
	Lux_Ref_civil_twilight_under_clear_sky:			Quantity('3.4 lx'),
	Lux_Ref_corridor:								Quantity('100 lx'),
	Lux_Ref_bedroom:								Quantity('150 lx'),
	Lux_Ref_living_room: 							Quantity('200 lx'),
	Lux_Ref_kitchen_bathroom: 						Quantity('300 lx'),
	Lux_Ref_sunrise_sunset: 						Quantity('400 lx'),								
	Lux_Ref_office: 								Quantity('500 lx'),			//320 - 500
	Lux_Ref_overcast_day: 							Quantity('1000 lx'),						
	Lux_Ref_fully_daylight_without_direct_sun: 		Quantity('17000 lx'),		//10.000 -  25.000
	Lux_Ref_direct_sunlight: 						Quantity('50000 lx'),		//32.000 - 100.000

	//-- AQI - Air Quality Index --
	AQI_Ref_Good :  				50.0,
	AQI_Ref_Moderate :  			100.0,
	AQI_Ref_UnhealthyForSensitive :	150,
	AQI_Ref_Unhealthy :  			200,
	AQI_Ref_VeryUnhealthy :  		300,
	//AQI_REF_Hazardous :  			300+

	//-- IAQ
	//https://svach.lbl.gov/iaq-index-scores-indoor-air-quality/
	IAQ_Ref_Better :  		40.0,
	IAQ_Ref_TypicalHome :  	100.0,
	IAQ_Ref_Worse :  		140.0,


	//--Radiation--
	//https://www.bfs.de/DE/themen/ion/strahlenschutz/grenzwerte/grenzwerte.html//:~:text: Der%20Grenzwert%20f%C3%BCr%20die%20effektive,sind%20von%20diesen%20Begrenzungen%20ausgeschlossen.
	//http://cholla.mmto.org/electronics/geiger/banggood/M4011.pdf

	// Business : in milliSievert
	Rad_GW_business_year: 							Quantity('20 mSv'),
	Rad_GW_emergency_case: 							Quantity('250 mSv'),
	Rad_GW_business_lifetime: 						Quantity('400 mSv'),
	Rad_GW_childbearing_women_per_month: 			Quantity('2 mSv'),

	// Privates : in milliSievert
	Rad_GW_underaged_and_unborn_people_per_year: 	Quantity('1 mSv'),
	Rad_GW_organdosis_per_year:						Quantity('15 mSv'),

	// Grenzwerte fÃ¼r kurze ZeitrÃ¤ume : in milliSievert
	Rad_GW_unborn_permanently_damaged: 				Quantity('0.1 mSv'),		//Unterer SchÃ¤tzwert des Schwellenwerts fÃ¼r SchÃ¤digungen des Ungeborenen
	Rad_GW_reversable_illness: 						Quantity('1 mSv'),		//Bei akuter Exposition treten ab diesem Schwellenwert akute Strahleneffekte auf (zum Beispiel Kopfschmerzen, Ãœbelkeit, Erbrechen)
	Rad_GW_potentially_deadly: 						Quantity('3 mSv'),		//Ohne medizinische Eingreifen sterben bei dieser Dosis 50 Prozent der exponierten Personen nach 3-6 Wochen, wenn es sich um eine in kurzer Zeit erfahrene Strahlenbelastung handelte (LD50)
	Rad_GW_deadly: 									Quantity('8 mSv'),		//Ohne entsprechende medizinische Behandlung bestehen nur geringe Ãœberlebenschancen, wenn es sich um eine in kurzer Zeit erfahrene Strahlenbelastung handelte
	Rad_M4011_min_radiation_per_hour: 				Quantity('20 ÂµSv'),		// / h
	Rad_M4011_max_radiation_per_hour: 				Quantity('120 ÂµSv'),		// / h

	//-- Humidity : Luftfeuchte in Prozent --
	Humidity_GW_lo: Quantity('40.0 %'),
	Humidity_GW_hi: Quantity('61.0 %'),

	//-- Atemluft --
	//		Gefahrbeschreibung :  ""
	//		explosiv :  false
	//		untereExplosionsgrenze :  null //Vol %
	//		HautresorptiverGefahrstoff :  false	//Schutzkleidung tragen!
	//		GewoehnungDesGeruchssinns :  null

	//	Acute Exposure Guideline Levels
	//		AEGL1 :  null	//ppm, Schwelle zum Unwohlsein
	//		AEGL2 :  null	//ppm, Schwelle zur EinschrÃ¤nkung
	//		AEGL3 :  null	//ppm, Schwelle zur tÃ¶dl. Wirkung

	//		ETW1 :  null		//ppm, Einsatztoleranzwert nach 1h Expositionszeit
	//		ETW4 :  null		//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	//		MAK :  null		//ppm, max. Arbeitsplatzkonzentration

	Air_relGasdichte :  1,
	Air_mol :  			29.949, //g/mol

	//		GW :  null	//eigens verwendeter Grenzwert


	//-- H2 : Wasserstoff --
	H2_Gefahrbeschreibung :  	"erstickend; explosiv",
	H2_untereExplosionsgrenze : Quantity('40000 ppm'),
	H2_relGasdichte :  			0.06,
	H2_mol :  					2.02, //g/mol

	H2_GW :  					Quantity('40000 ppm'),		//eigens verwendeter Grenzwert: Explosionsgefahr


	//-- LPG : leicht verflÃ¼ssigbare Kohlenwasserstoff-Verbindungen (CmHn) --
	//	Propan C3H8, Propen (Propylen) C3H6, Butan C4H10, Buten (Butylen) C4H8, Isobutan (Methylpropan) C4H10, Isobuten (Methylpropen) C4H8
	LPG_Gefahrbeschreibung :  "erstickend / Wirkung auf Blut, Nerven und Zellen; explosiv",
	LPG_untereExplosionsgrenze :  	Quantity('14000 ppm'),

	LPG_MAK :  						Quantity('1000 ppm'),		//ppm, max. Arbeitsplatzkonzentration

	LPG_relGasdichte :  			2.1,
	LPG_mol : 						42.08, //g/mol -> Propen

	LPG_GW :  						Quantity('1000 ppm'),		//ppm, eigens verwendeter Grenzwert: MAK


	//-- CH4 : Methan --
	CH4_Gefahrbeschreibung :  		"erstickend; explosiv",
	CH4_untereExplosionsgrenze :  	Quantity('44000 ppm'),
	CH4_relGasdichte :  			0.055,
	CH4_mol :  						16.04, //g/mol

	CH4_GW :  						Quantity('44000 ppm'),		//ppm, eigens verwendeter Grenzwert: Explosionsgefahr


	//-- CO : Kohlenstoffmonoxid --
	CO_Gefahrbeschreibung :  		"Wirkung auf Blut, Nerven und Zellen; explosiv",
	CO_untereExplosionsgrenze :  	Quantity('130000 ppm'),

	//	Acute Exposure Guideline Levels
	CO_AEGL2 :  					Quantity('33 ppm'),			//ppm, Schwelle zur EinschrÃ¤nkung

	CO_ETW1 :  						Quantity('83 ppm'),			//ppm, Einsatztoleranzwert nach 1h Expositionszeit
	CO_ETW4 :  						Quantity('33 ppm'),			//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	CO_MAK :  						Quantity('30 ppm'),			//ppm, max. Arbeitsplatzkonzentration

	CO_relGasdichte :  				0.96,
	CO_mol :  						17.03, //g/mol

	CO_GW :  						Quantity('8 ppm'),			//ppm, eigens verwendeter Grenzwert: Umweltbundesamt 8h-Mittelwert
	CO_GW_mgm3 :  					Quantity('4 mg/mÂ³'),


	//-- Smoke : Rauch --


	//-- C3H8 : Propan --
	C3H8_Gefahrbeschreibung :  		"erstickend; explosiv",
	C3H8_untereExplosionsgrenze :  	Quantity('17000 ppm'),

	C3H8_MAK :  					Quantity('1000 ppm'),		//ppm, max. Arbeitsplatzkonzentration

	C3H8_GW :  						Quantity('1000 ppm'),		//ppm, eigens verwendeter Grenzwert: MAK


	//-- C6H6 : Benzol --
	C6H6_Gefahrbeschreibung :  			"Wirkung auf Blut, Nerven und Zellen; explosiv",
	C6H6_untereExplosionsgrenze :  		Quantity('12000 ppm'),
	C6H6_HautresorptiverGefahrstoff :  	true,	//Schutzkleidung tragen!

	//	Acute Exposure Guideline Levels
	C6H6_AEGL1 :    					Quantity('18 ppm'),		//ppm, Schwelle zum Unwohlsein
	C6H6_AEGL2 :    					Quantity('400 ppm'),	//ppm, Schwelle zur EinschrÃ¤nkung

	C6H6_ETW4 :    						Quantity('20 ppm'),		//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	C6H6_MAK :    						Quantity('1 ppm'),		//ppm, max. Arbeitsplatzkonzentration

	C6H6_relGasdichte :  				2.7,
	C6H6_mol :  						78.114, //g/mol

	C6H6_GW :  				  			Quantity('1 ppm'),		//ppm, eigens verwendeter Grenzwert


	//-- C6H14 : Hexan --
	C6H14_Gefahrbeschreibung :  		"Wirkung auf Blut, Nerven und Zellen; explosiv",
	C6H14_untereExplosionsgrenze :  	Quantity('11000 ppm'),

	//	Acute Exposure Guideline Levels
	C6H14_AEGL2 :  						Quantity('2900 ppm'),	//ppm, Schwelle zur EinschrÃ¤nkung

	C6H14_ETW1 :   						Quantity('2900 ppm'),	//ppm, Einsatztoleranzwert nach 1h Expositionszeit
	C6H14_ETW4 :   						Quantity('2900 ppm'),	//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	C6H14_MAK :    						Quantity('50 ppm'),		//ppm, max. Arbeitsplatzkonzentration

	C6H14_relGasdichte :  				3.0,
	C6H14_mol :  						86.17, //g/mol

	C6H14_GW :  						Quantity('50 ppm'),		//ppm, eigens verwendeter Grenzwert


	//-- NOx : Stickstoffoxide --
	NOx_Gefahrbeschreibung :	"reizend",

	//	Acute Exposure Guideline Levels
	NOx_AEGL1 :  		Quantity('0.5 ppm'),		//ppm, Schwelle zum Unwohlsein
	NOx_AEGL2 :  		Quantity('8.2 ppm'),		//ppm, Schwelle zur EinschrÃ¤nkung

	NOx_ETW1 :  		Quantity('12 ppm'),			//ppm, Einsatztoleranzwert nach 1h Expositionszeit
	NOx_ETW4 :  		Quantity('8.2 ppm'),		//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	NOx_MAK :  			Quantity('5 ppm'),			//ppm, max. Arbeitsplatzkonzentration

	NOx_relGasdichte :  1.6,
	NOx_mol :  			46.01, //g/mol

	NOx_GW :  			Quantity('0.5 ppm'),		//ppm, eigens verwendeter Grenzwert: AGS Grenzwert, lÃ¤ngerfristige Exposition


	//-- CL2 : Chlor --
	CL2_Gefahrbeschreibung :  	"reizend; explosiv",

	//	Acute Exposure Guideline Levels
	CL2_AEGL1 :  		Quantity('0.5 ppm'),	//ppm, Schwelle zum Unwohlsein
	CL2_AEGL2 :  		Quantity('1 ppm'),		//ppm, Schwelle zur EinschrÃ¤nkung

	CL2_ETW1 :  		Quantity('1 ppm'),		//ppm, Einsatztoleranzwert nach 1h Expositionszeit
	CL2_ETW4 :  		Quantity('2 ppm'),		//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	CL2_MAK :  			Quantity('0.5 ppm'),	//ppm, max. Arbeitsplatzkonzentration

	CL2_relGasdichte :  2.5,
	CL2_mol :  			70.9, //g/mol

	CL2_GW :  			Quantity('0.5 ppm'),	//ppm, eigens verwendeter Grenzwert


	//-- O3 : Ozon --
	//	Acute Exposure Guideline Levels
	O3_MAK :  			Quantity('0.1 ppm'),		//ppm, max. Arbeitsplatzkonzentration

	O3_relGasdichte :  	1.78,
	O3_mol :  			48.00, //g/mol

	O3_GW :  			Quantity('0.06 ppm'),		//ppm, eigens verwendeter Grenzwert: Umweltbundesamt
	//https://www.engineeringtoolbox.com/air-contaminants-limits-d_1538.html
	O3_GW_mgm3: 		Quantity('180 mg/mÂ³'),


//-- CO2 : Kohlenstoffdioxid --
	CO2_Gefahrbeschreibung :  "erstickend, Wirkung auf Blut, Nerven und Zellen",

	CO2_ETW4 :  		Quantity('10000 ppm'),	//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	CO2_MAK :  			Quantity('5000 ppm'),	//ppm, max. Arbeitsplatzkonzentration

	CO2_relGasdichte :  1.5,
	CO2_mol :  			44.01, //g/mol
		
	CO2_GW: 			Quantity('1000 ppm'),	//ppm, eigens verwendeter Grenzwert: LÃ¼ften-Schwellwert
	CO2_GW_MQ135: 		Quantity('600 ppm'),	//ppm, Mess-Ende des MQ135

//-- C2H5OH : Ethanol (evtl. auch andere Alkohole) --
	C2H5OH_Gefahrbeschreibung :  "Wirkung auf Blut, Nerven und Zellen; explosiv",
	C2H5OH_untereExplosionsgrenze :  	Quantity('31000 ppm'),

	C2H5OH_ETW4 :  						Quantity('3000 ppm'),	//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	C2H5OH_MAK :  						Quantity('500 ppm'),	//ppm, max. Arbeitsplatzkonzentration

	C2H5OH_relGasdichte :  				1.6,
	C2H5OH_mol :  						46.07, //g/mol

	C2H5OH_GW :  						Quantity('500 ppm'),	//ppm, eigens verwendeter Grenzwert: MAK


//-- NH4 : Ammonium --
	NH4_mol :  18, //g/mol


//-- CH3 : Toluol --
	CH3_Gefahrbeschreibung :  "Wirkung auf Blut, Nerven und Zellen; explosiv",
	CH3_untereExplosionsgrenze :	Quantity('11000 ppm'),

	//	Acute Exposure Guideline Levels
	CH3_AEGL1 :  					Quantity('67 ppm'),		//ppm, Schwelle zum Unwohlsein
	CH3_AEGL2 :  					Quantity('310 ppm'),	//ppm, Schwelle zur EinschrÃ¤nkung

	CH3_ETW1 :  					Quantity('560 ppm'),	//ppm, Einsatztoleranzwert nach 1h Expositionszeit
	CH3_ETW4 :  					Quantity('310 ppm'),	//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	CH3_MAK :  						Quantity('50 ppm'),		//ppm, max. Arbeitsplatzkonzentration

	CH3_relGasdichte :  			3.2,
	CH3_mol :  						92.14, //g/mol

	CH3_GW :  						Quantity('50 ppm'),		//ppm, eigens verwendeter Grenzwert: MAK


//-- CH3_2CO : Aceton --
	CH3_2CO_Gefahrbeschreibung :  	"Wirkung auf Blut, Nerven und Zellen; explosiv",
	CH3_2CO_untereExplosionsgrenze:	Quantity('25000 ppm'),
	//		HautresorptiverGefahrstoff :  null	//Schutzkleidung tragen!
	//		GewoehnungDesGeruchssinns :  null

	//	//Acute Exposure Guideline Levels
	CH3_2CO_AEGL1 :  				Quantity('200 ppm'),	//ppm, Schwelle zum Unwohlsein
	CH3_2CO_AEGL2 :  				Quantity('1400 ppm'),	//ppm, Schwelle zur EinschrÃ¤nkung

	CH3_2CO_ETW4 :   				Quantity('500 ppm'),	//ppm, Einsatztoleranzwert nach 4h Expositionszeit
	CH3_2CO_MAK :   				Quantity('500 ppm'),	//ppm, max. Arbeitsplatzkonzentration

	CH3_2CO_relGasdichte :  		2.0,
	CH3_2CO_mol :   				58.08, //g/mol

	CH3_2CO_GW :   					Quantity('200 ppm'),	//ppm, eigens verwendeter Grenzwert: AEGL1


	//	// --- AthmosphÃ¤rische Warnungen ---
	//	// entsprechend https://www.hlnug.de/fileadmin/dokumente/luft/monatsberichte/2018/LHMB_2018-03.pdf
	//	
	//-- PM10 : Feinstaub PM10 --
	//https://www.umweltbundesamt.de/themen/luft/luftschadstoffe-im-ueberblick/feinstaub

	PM10_GW_mgm3:  					Quantity('50 mg/mÂ³'),						//max 35x im Jahr Jahresmittel
	PM10_GW_mgm3_averagePerYear: 	Quantity('40 mg/mÂ³'),		//im Jahresmittel

	//-- PM2.5 : Feinstaub PM2.5 --
	//https://www.umweltbundesamt.de/themen/luft/luftschadstoffe-im-ueberblick/feinstaub
	PM25_GW_mgm3_averagePerYear: 	Quantity('25 mg/mÂ³'),		//im Jahresmittel

	//-- NO2 : Stickstoffdioxid --
	//https://www.engineeringtoolbox.com/air-contaminants-limits-d_1538.html
	NO2_GW_mgm3:  					Quantity('40 mg/mÂ³'),

	//-- SO2 : Schwefeldioxid --
	//https://www.engineeringtoolbox.com/air-contaminants-limits-d_1538.html
	SO2_GW_mgm3:  					Quantity('20 mg/mÂ³'),

	//-- AQI : Allgemeiner AQI-Wert
	AQI_GW: 100
};

// --- GLOBAL STORAGE (Persistenz innerhalb des Skript-Lifecycles) ---
// In JS-Files bleiben diese Variablen erhalten, solange die Datei nicht neu geladen wird.
const lastSent = new Map();
const windowTimers = new Map();
// Global cache for persistence queries
const persistenceCache = new Map();

// --- HELPER FUNKTIONEN ---

/**
 * Fetches persistence values. Returns cached value if valid, otherwise queries InfluxDB.
 * 
 * @param {Object} item - The openHAB item object
 * @param {string} queryType - 'average', 'maximum', or 'minimum'
 * @param {Object} since - time.ZonedDateTime object indicating the timeframe
 * @param {string} timeLabel - A static string representing the timeframe for the cache key (e.g. "1h", "24h")
 * @param {number} cacheMinutes - Duration in minutes the cache is considered valid (default 30)
 * @returns {any} The numericState or quantityState from the database, or null on error
 */
const getCachedPersistence = (item, queryType, hoursAgo, timeLabel, cacheMinutes = 30) => {
    if (!item) return null;

    const cacheKey = `${item.name}_${queryType}_${timeLabel}`;
    const nowMs = Date.now();

    // 1. Schneller Cache-Hit Check (rein in JavaScript, erzeugt 0 Java-Objekte)
    if (persistenceCache.has(cacheKey)) {
        const entry = persistenceCache.get(cacheKey);
        if (entry.expiresAt > nowMs) {
            return entry.value;
        }
    }

    // 2. Cache-Miss: DB abfragen & Zeitobjekt erst HIER erzeugen
    let dbValue = null;
    try {
        const since = time.ZonedDateTime.now().minusHours(hoursAgo);
        const result = item.persistence[`${queryType}Since`](since);
        if (result !== null) {
            dbValue = result.quantityState !== null ? result.quantityState : result.numericState;
        }
    } catch (e) {
        console.error(`Error querying persistence for ${item.name}: ${e}`);
        return null;
    }

    if (dbValue !== null) {
        persistenceCache.set(cacheKey, {
            value: dbValue,
            expiresAt: nowMs + (cacheMinutes * 60 * 1000)
        });
    }

    return dbValue;
};

/**
 * Sendet eine Nachricht nur einmal pro Zeitraum
 */
const sendOncePerPeriod = (triggeringItem, message, minutes) => {
    const now = time.ZonedDateTime.now();
    const lastTime = lastSent.get(triggeringItem.name);

    if (!lastTime || lastTime.plusMinutes(minutes).isBefore(now)) {
        sendTelegramAlert(message);
        lastSent.set(triggeringItem.name, now);
    }
};

/**
 * Berechnet den Taupunkt
 */
const getDewpoint = (temp, hum) => {
    let a = (temp >= 0) ? 7.5 : 7.6;
    let b = (temp >= 0) ? 237.3 : 240.7;
    const sdd = 6.1078 * Math.pow(10, (a * temp) / (b + temp));
    const dd = (hum) * sdd;
    const v = Math.log10(dd / 6.107);
    return (b * v) / (a - v);
};

/**
 * Berechnet die absolute Feuchte in g/mÂ³ aus Temperatur (Â°C) und relativer Feuchte (%)
 */
const getAbsoluteHumidity = (tempC, humPercent) => {
    const sdd = 6.112 * Math.exp((17.67 * tempC) / (tempC + 243.5));
    const dd = (humPercent / 100.0) * sdd;
    return (216.7 * dd) / (273.15 + tempC);
};

/**
 * Berechnet die absolute Feuchte direkt aus Taupunkt (Â°C) und Temperatur (Â°C)
 */
const getAbsoluteHumidityFromDewpoint = (tempC, dewC) => {
    const e = 6.112 * Math.exp((17.67 * dewC) / (dewC + 243.5));
    return (216.7 * e) / (273.15 + tempC);
};

/**
 * Bewertet den Nutzen des LÃ¼ftens gegenÃ¼ber Energieverlust und Komfort.
 * RÃ¼ckgabe:
 *   > 1.5  -> Fenster Ã–FFNEN empfohlen
 *   < 0.0  -> Fenster SCHLIESSEN empfohlen
 *   0..1.5 -> Hysterese-Bereich (keine Ã„nderung)
 */
const calculateVentilationScore = (tempRoom, humRoom, tempEnv, absHumEnv, setpointTemp = 21.0) => {
    const absHumRoom = getAbsoluteHumidity(tempRoom, humRoom);

    // 1. Physikalischer Ausschluss: AuÃŸenluft transportiert mehr Wasser als Innenluft
    const moistureRemoval = absHumRoom - absHumEnv; // g/mÂ³
    if (moistureRemoval <= 0) return -100.0;

    // 2. Dringlichkeit (Basis 50 % r.F.): quadratischer Anstieg
    // 50% -> 0 | 55% -> 0.25 | 60% -> 1.0 | 65% -> 2.25 | 70% -> 4.0
    const excessHum = Math.max(0, humRoom - 50.0);
    const urgency = Math.pow(excessHum / 10.0, 2);

    // 3. Nutzen = transportierte Wassermenge * Dringlichkeit
    const benefit = moistureRemoval * urgency;

    // 4. Kosten A: LÃ¼ftungswÃ¤rmeverlust im Winter (linear zum Temperaturunterschied)
    const heatLossDelta = Math.max(0, tempRoom - tempEnv);
    const heatLossCost = heatLossDelta * 0.15; // 20K Differenz = 3.0 Kosten

    // 5. Kosten B: Sommer-Hitzeschutz (straft das Hereinholen von Hitze Ã¼ber 23Â°C ab)
    const heatGainDelta = Math.max(0, tempEnv - Math.max(23.0, tempRoom));
    const heatGainCost = heatGainDelta * 1.0;

    // 6. Kosten C: UnterkÃ¼hlungsstrafe (quadratisch, falls Raum bereits unter Sollwert)
    const undercooling = Math.max(0, setpointTemp - tempRoom);
    const comfortPenalty = Math.pow(undercooling, 2) * 2.5; // 1K = 2.5 | 2K = 10.0 | 3K = 22.5

    const totalCost = heatLossCost + heatGainCost + comfortPenalty;
    return benefit - totalCost;
};

// --- RULES ---

/**
 * 1. Arduinos neu starten, wenn sie sich 1h nicht gemeldet haben
 */
rules.JSRule({
    name: "Try restart Arduinos",
    triggers: [triggers.GenericCronTrigger("0 0 * * * ?")],
    execute: () => {
        items.getItem('fgStopDetection').members.forEach(item => {
            // PrÃ¼fen ob Item sich innerhalb der letzten Stunde geÃ¤ndert hat (Persistence benÃ¶tigt!)
            if (!item.persistence.changedSince(time.ZonedDateTime.now().minusHours(1))) {
                const igGroup = item.groupNames.find(g => g.startsWith("ig"));
                if (igGroup) {
                    const restartItem = items.getItem(igGroup).members.find(m => m.tags.includes("Switch") && m.tags.includes("Restart"));
                    if (restartItem) restartItem.sendCommand("ON");
                }
            }
        });
    }
});

/**
 * 2. TÃ¤gliche Batterie- und Status-Alarme
 */
rules.JSRule({
    name: "Send alarms once a day",
    triggers: [triggers.GenericCronTrigger("0 0 17 * * ?")],
    execute: () => {
        // Batterie PrÃ¼fung
        items.getItemsByTag("Battery").forEach(item => {
            if (item.state !== 'NULL' && item.numericState <= 20) {
                const igName = item.groupNames.find(g => g.startsWith("ig"));
                const sgName = igName ? items.getItem(igName).groupNames.find(g => g.startsWith("sg")) : null;
                const igLabel = igName ? items.getItem(igName).label : item.name;
                const sgLabel = sgName ? items.getItem(sgName).label : "Unbekannt";
                sendTelegramAlert(`Batterie fast leer: ${igLabel} in ${sgLabel} (${item.state})`);
            }
        });

        // InaktivitÃ¤ts-PrÃ¼fung (24h)
        const oneDayAgo = time.ZonedDateTime.now().minusHours(24);
        items.getItem('fgStopDetection').members.forEach(item => {
            if (!item.persistence.changedSince(oneDayAgo)) {
                const igName = item.groupNames.find(g => g.startsWith("ig"));
                const sgName = igName ? items.getItem(igName).groupNames.find(g => g.startsWith("sg")) : "";
                sendTelegramAlert(`Info: ${item.name} hat sich seit 24h nicht verÃ¤ndert ${sgName}.`);
            }
        });
    }
});

/**
 * 3. Sensor Grenzwert-Ãœberwachung (Die Haupt-Logik)
 */
rules.JSRule({
    name: "Sensor warn on limit",
    triggers: [triggers.GroupStateChangeTrigger('tgWarnOnLimit')],
    execute: (event) => {
        const triggeringItem = items.getItem(event.itemName);
        const tags = triggeringItem.tags;
        if (!tags.includes("Measurement")) return;

        // =========================================================================
        // STUFE 1: SCHNELLE CHECKS (Kein Raum, kein DB-Zugriff, sofortiger Exit)
        // =========================================================================

        // --- Batterie (FrÃ¼her Abbruch, wenn Batterie voll ist) ---
        if (tags.includes("Battery")) {
            if (triggeringItem.numericState <= 20) {
                sendOncePerPeriod(triggeringItem, `Batterie fast leer: ${triggeringItem.label} (${triggeringItem.state})`, 480);
            }
            return;
        }

        // --- AQI ---
        if (tags.includes("AQI")) {
            if (triggeringItem.numericState > 100) {
                sendOncePerPeriod(triggeringItem, `AthmosphÃ¤rische Warnung: ${triggeringItem.name} kritisch! (${triggeringItem.numericState} AQI)`, 180);
            }
            return;
        }

        // --- RadioaktivitÃ¤t ---
        if (tags.includes("Radiation")) {
            const radVal = triggeringItem.quantityState;
            if (tags.includes("mmSvph") && radVal.greaterThan(LIMITS.Rad_GW_childbearing_women_per_month)) {
                sendOncePerPeriod(triggeringItem, `RadioaktivitÃ¤t kurzfristig kritisch (${triggeringItem.label}: ${radVal})`, 180);
            } else if (tags.includes("mSvpm") && radVal.greaterThan(LIMITS.Rad_GW_childbearing_women_per_month)) {
                sendOncePerPeriod(triggeringItem, `RadioaktivitÃ¤t mittelfristig kritisch (${triggeringItem.label}: ${radVal})`, 180);
            } else if (tags.includes("mSvpa") && radVal.greaterThan(LIMITS.Rad_GW_organdosis_per_year)) {
                sendOncePerPeriod(triggeringItem, `RadioaktivitÃ¤t langfristig kritisch (${triggeringItem.label}: ${radVal})`, 180);
            }
            return;
        }

        // --- AtmosphÃ¤rische Gase & Schadstoffe ---
        if (tags.includes("O3") && triggeringItem.quantityState.greaterThan(LIMITS.O3_GW_mgm3)) {
            sendOncePerPeriod(triggeringItem, `AthmosphÃ¤rische Warnung: O3 kritisch! (${triggeringItem.quantityState} > ${LIMITS.O3_GW_mgm3})`, 180);
            return;
        }
        if (tags.includes("CO") && triggeringItem.quantityState.greaterThan(LIMITS.CO_GW_mgm3)) {
            sendOncePerPeriod(triggeringItem, `AthmosphÃ¤rische Warnung: CO kritisch! (${triggeringItem.quantityState} > ${LIMITS.CO_GW_mgm3})`, 180);
            return;
        }
        if (tags.includes("PM10") && triggeringItem.quantityState.greaterThan(LIMITS.PM10_GW_mgm3)) {
            sendOncePerPeriod(triggeringItem, `AthmosphÃ¤rische Warnung: PM10 kritisch! (${triggeringItem.quantityState} > ${LIMITS.PM10_GW_mgm3})`, 180);
            return;
        }
        if (tags.includes("PM25") && triggeringItem.quantityState.greaterThan(LIMITS.PM25_GW_mgm3_averagePerYear)) {
            sendOncePerPeriod(triggeringItem, `AthmosphÃ¤rische Warnung: PM2.5 kritisch! (${triggeringItem.quantityState} > ${LIMITS.PM25_GW_mgm3_averagePerYear})`, 180);
            return;
        }
        if (tags.includes("Air") && tags.includes("IAQ") && triggeringItem.quantityState.greaterThan(LIMITS.IAQ_Ref_Worse)) {
            sendOncePerPeriod(triggeringItem, `AthmosphÃ¤rische Warnung: Schlechte LuftqualitÃ¤t! (${triggeringItem.quantityState} > ${LIMITS.IAQ_Ref_Worse})`, 180);
            return;
        }
        if (tags.includes("NO2") && triggeringItem.quantityState.greaterThan(LIMITS.NO2_GW_mgm3)) {
            sendOncePerPeriod(triggeringItem, `AthmosphÃ¤rische Warnung: NO2 kritisch! (${triggeringItem.quantityState} > ${LIMITS.NO2_GW_mgm3})`, 180);
            return;
        }
        if (tags.includes("SO2") && triggeringItem.quantityState.greaterThan(LIMITS.SO2_GW_mgm3)) {
            sendOncePerPeriod(triggeringItem, `AthmosphÃ¤rische Warnung: SO2 kritisch! (${triggeringItem.quantityState} > ${LIMITS.SO2_GW_mgm3})`, 180);
            return;
        }

        // --- CO2 Schnell-Check (Bricht ab, wenn CO2 unkritisch ist) ---
        if (tags.includes("CO2") && !triggeringItem.quantityState.greaterThan(LIMITS.CO2_GW_MQ135)) {
            return;
        }

        // =========================================================================
        // STUFE 2: RAUM-ZUORDNUNG (Erreicht nur noch Heizung, Feuchte & erhÃ¶htes CO2)
        // =========================================================================

        const igName = triggeringItem.groupNames.find(g => g.startsWith("ig"));
        if (!igName) return;
        const igItem = items.getItem(igName);
        const roomList = igItem.groupNames.filter(g => g.startsWith("sg"));
        if (roomList.length === 0) return;

        const currentHour = time.ZonedDateTime.now().hour();

        roomList.forEach(sgName => {
            const roomItem = items.getItem(sgName);

            // --- A. CO2 LÃœFTUNGSWARNUNG ---
            if (tags.includes("CO2")) {
                const windowItems = roomItem.members.filter(m => m.tags.includes("Window"));
                const openWindows = windowItems.filter(m => m.numericState > 0).length;

                if (windowItems.length === 0 || openWindows === 0) {
                    sendOncePerPeriod(triggeringItem, `CO2 hoch in ${roomItem.label}, dringend lÃ¼ften!`, 180);
                }
                return;
            }

            // --- B. HEIZKÃ–RPER-LOGIK ---
            if (tags.includes("TempRadiator")) {
                const radiatorTempMin = getCachedPersistence(triggeringItem, 'minimum', 1, '1h', 10);
                const radiatorTempMax = getCachedPersistence(triggeringItem, 'maximum', 1, '1h', 10);
                if (!radiatorTempMin || !radiatorTempMax) return;

                const setpointItem = roomItem.members.find(m => m.tags.includes("Setpoint") && m.tags.includes("Temperature"));
                const setpointValueMax = setpointItem ? getCachedPersistence(setpointItem, 'maximum', 1, '1h', 10) : null;

                const envTempItem = items.getItem("siTemperatureEnvironment");
                const envTempMax = (envTempItem && envTempItem.state !== 'NULL') 
                    ? getCachedPersistence(envTempItem, 'maximum', 24, '24h') 
                    : null;

                const roomTempItem = roomItem.members.find(m => m.tags.includes("Measurement") && m.tags.includes("Temperature"));
                const roomTempMin = roomTempItem ? getCachedPersistence(roomTempItem, 'minimum', 1, '1h', 10) : null;

                // HeizkÃ¶rper heizt unnÃ¶tig
                if (envTempMax && roomTempMin && setpointValueMax) {
                    if (
                        radiatorTempMin.greaterThan(Q_30_C) &&
                        radiatorTempMin.greaterThan(envTempMax) &&
                        setpointValueMax.lessThan(roomTempMin.add(Q_2_C)) &&
                        (currentHour >= 7 && currentHour < 23)
                    ) {
                        sendOncePerPeriod(triggeringItem, `HeizkÃ¶rper zu warm in: ${roomItem.label}`, 180);
                    }
                }

                // HeizkÃ¶rper zu kalt (Schwelle auf Sollwert oder Raumtemperatur bezogen)
                if (setpointValueMax && radiatorTempMax.lessThan(setpointValueMax) && (currentHour >= 6 && currentHour <= 23)) {
                    sendOncePerPeriod(triggeringItem, `HeizkÃ¶rper zu kalt in: ${roomItem.label}`, 180);
                }
                return;
            }

            // --- C. RAUMKLIMA & LÃœFTUNGSEMPFEHLUNG (Humidity) ---
            if (tags.includes("Humidity")) {
                const envTempItem = items.getItem("siTemperatureEnvironment");
                const envDewItem  = items.getItem("siDewpointEnvironment");

                if (!envTempItem || envTempItem.state === 'NULL' || !envDewItem || envDewItem.state === 'NULL') {
                    return;
                }

                const temperatureRoomItem = roomItem.members.find(m => m.tags.includes("Measurement") && m.tags.includes("Temperature"));
                if (!temperatureRoomItem || temperatureRoomItem.state === 'NULL') return;

                // Temperaturen & Feuchten einlesen
                const tempRoom = temperatureRoomItem.quantityState.toUnit("Â°C").float;
                const humRoom  = triggeringItem.quantityState ? triggeringItem.quantityState.toUnit("%").float : triggeringItem.numericState;
                const tempEnv  = envTempItem.quantityState.toUnit("Â°C").float;
                const dewEnv   = envDewItem.quantityState.toUnit("Â°C").float;

                // Absolute AuÃŸenfeuchte direkt aus AuÃŸentemperatur und AuÃŸentaupunkt bestimmen
                const absHumEnv = getAbsoluteHumidityFromDewpoint(tempEnv, dewEnv);

                // Sollwert des Raums ermitteln (Default 21Â°C falls kein Thermostat vorhanden)
                const setpointItem = roomItem.members.find(m => m.tags.includes("Setpoint") && m.tags.includes("Temperature"));
                const setpointTemp = (setpointItem && setpointItem.state !== 'NULL') 
                    ? setpointItem.quantityState.toUnit("Â°C").float 
                    : 21.0;

                const score = calculateVentilationScore(tempRoom, humRoom, tempEnv, absHumEnv, setpointTemp);

                const windowItems = roomItem.members.filter(m => m.tags.includes("Window"));
                const openWindows = windowItems.filter(m => m.numericState > 0).length;

                // Nur tagsÃ¼ber / ab 6 Uhr morgens Empfehlungen versenden
                if (currentHour >= 6) {
                    // Ã–ffnen-Schwelle: Score > 1.5
                    if (score > 2.5 && openWindows === 0) {
                        sendOncePerPeriod(
                            triggeringItem,
                            `Guter Zeitpunkt zum LÃ¼ften in ${roomItem.label}: T=${tempRoom.toFixed(1)}Â°C, Feuchte=${humRoom.toFixed(0)}% (DrauÃŸen: ${tempEnv.toFixed(1)}Â°C, Score=${score.toFixed(1)})`,
                            180
                        );
                    // SchlieÃŸen-Schwelle: Score < 0.0
                    } else if (score < -0.5 && openWindows > 0) {
                        sendOncePerPeriod(
                            triggeringItem,
                            `Fenster schlieÃŸen in ${roomItem.label}: LÃ¼ftungsnutzen erschÃ¶pft (T=${tempRoom.toFixed(1)}Â°C, Feuchte=${humRoom.toFixed(0)}%, Score=${score.toFixed(1)})`,
                            60
                        );
                    }
                }

                // Langzeit-Feuchtigkeitswarnung (>3 Tage)
                const isLivingArea = !roomItem.tags.some(t => ["Garden", "Terrace", "Outdoor", "Garage"].includes(t));
                if (isLivingArea) {
                    const longTermHum = getCachedPersistence(triggeringItem, 'average', 72, '72h', 60);
                    if (longTermHum && longTermHum.float > 0.62) {
                        sendOncePerPeriod(triggeringItem, `Luftfeuchte seit >3 Tagen Ã¼ber 62 % in ${roomItem.label}, dringend lÃ¼ften!`, 720);
                    }
                }
            }
        });
    }
});

/**
 * 4. Fenster/TÃ¼r zu lange offen
 */
rules.JSRule({
    name: "Fenster/TÃ¼r zu lange offen",
    triggers: [triggers.GroupStateUpdateTrigger('tgWindow', 'OPEN')],
    execute: (event) => {
        const itemName = event.itemName;
        
        // Falls Timer bereits lÃ¤uft, nichts tun (oder resetten, falls gewÃ¼nscht)
        if (windowTimers.has(itemName)) return;

        const timer = actions.ScriptExecution.createTimer(time.ZonedDateTime.now().plusMinutes(30), () => {
            const item = items.getItem(itemName);
            if (item.state === 'OPEN') {
                const igName = item.groupNames.find(g => g.startsWith("ig"));
                const label = igName ? items.getItem(igName).label : item.name;
                sendTelegramAlert(`Erinnerung: ${label} ist noch offen!`);
                
                // Timer erneut planen (Reschedule)
                windowTimers.get(itemName).reschedule(time.ZonedDateTime.now().plusMinutes(20));
            } else {
                windowTimers.delete(itemName);
            }
        });

        windowTimers.set(itemName, timer);
    }
});

// Timer aufrÃ¤umen, wenn Fenster geschlossen wird
rules.JSRule({
    name: "Fenster Timer Stop",
    triggers: [triggers.GroupStateUpdateTrigger('tgWindow', 'CLOSED')],
    execute: (event) => {
        if (windowTimers.has(event.itemName)) {
            windowTimers.get(event.itemName).cancel();
            windowTimers.delete(event.itemName);
        }
    }
});
