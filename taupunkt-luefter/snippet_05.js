const { rules, triggers, items, Quantity } = require('openhab');

// Schwellwerte und Hysteresen
const DELTA_ON  = 2.0; // Lüfter AN wenn Keller-Taupunkt mindestens 2.0 °C über Außen-Taupunkt liegt
const DELTA_OFF = 0.8; // Lüfter AUS sobald Differenz unter 0.8 °C fällt (Hysterese)
const MIN_CELLAR_TEMP = 12.0; // Verhindert Auskühlen des Kellers im Winter
const MIN_OUTDOOR_TEMP = 2.0; // Frostschutz: Keine eisige Außenluft einblasen

rules.JSRule({
    name: "Automatischer Taupunkt-Lüfter",
    description: "Steuert Kellerlüftung basierend auf Taupunktdifferenz mit Hysterese und Frostschutz",
    triggers: [
        triggers.GenericCronTrigger("0 */5 * * * ?"), // Alle 5 Minuten prüfen
        triggers.ItemStateChangeTrigger("WetterstationDewPoint"),
        triggers.ItemStateChangeTrigger("Keller_DewPoint")
    ],
    execute: () => {
        const itemDewOut   = items.getItem("WetterstationDewPoint");
        const itemDewIn    = items.getItem("Keller_DewPoint");
        const itemTempOut  = items.getItem("WetterstationTemperature");
        const itemTempIn   = items.getItem("Keller_Temperature");
        const itemFan      = items.getItem("Keller_Luefter_Switch");

        // Sicherheitsprüfung: Alle Items initialisiert?
        if (itemDewOut.isUninitialized || itemDewIn.isUninitialized ||
            itemTempOut.isUninitialized || itemTempIn.isUninitialized) {
            return;
        }

        const dewOut   = itemDewOut.numericState;
        const dewIn    = itemDewIn.numericState;
        const tempOut  = itemTempOut.numericState;
        const tempIn   = itemTempIn.numericState;
        const fanState = itemFan.state;

        // 1. Unterkühlungs- & Frostschutz prüfen
        if (tempIn < MIN_CELLAR_TEMP || tempOut < MIN_OUTDOOR_TEMP) {
            if (fanState === 'ON') {
                console.info("[Taupunkt-Lüfter] Unterkühlungsschutz aktiv: Lüfter wird abgeschaltet.");
                itemFan.sendCommand('OFF');
            }
            return;
        }

        // 2. Taupunktdifferenz berechnen (Innentaupunkt minus Außentaupunkt)
        const diff = dewIn - dewOut;

        // 3. Einschaltbedingung mit Hysterese
        if (diff >= DELTA_ON && fanState !== 'ON') {
            console.info([Taupunkt-Lüfter] Optimales Lüftungswetter: Diff=°C (In: °C, Out: °C). Lüfter AN.);
            itemFan.sendCommand('ON');
        } 
        // 4. Abschaltbedingung (Differenz zu gering oder Feuchteeintrag droht)
        else if (diff <= DELTA_OFF && fanState === 'ON') {
            console.info([Taupunkt-Lüfter] Differenz zu gering (Diff=°C). Lüfter AUS.);
            itemFan.sendCommand('OFF');
        }
    }
});
