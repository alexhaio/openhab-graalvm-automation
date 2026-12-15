Thing mqtt:topic:myMosquitto:Noah2000 "Growatt NOAH 2000" (mqtt:broker:myMosquitto) {
    Channels:
        // Ladestand & Batterie
        Type number : tot_bat_soc_pct       [ stateTopic="+/+/+/+/solar/growatt/grobro/0PVPPAED262T00S1/state", transformationPattern="REGEX:(.*\"tot_bat_soc_pct\".*)∩JSONPATH:$.tot_bat_soc_pct", unit="%" ]
        Type number : bat_1_soc_pct         [ stateTopic="+/+/+/+/solar/growatt/grobro/0PVPPAED262T00S1/state", transformationPattern="REGEX:(.*\"bat_1_soc_pct\".*)∩JSONPATH:$.bat_1_soc_pct", unit="%" ]
        Type number : bat_2_soc_pct         [ stateTopic="+/+/+/+/solar/growatt/grobro/0PVPPAED262T00S1/state", transformationPattern="REGEX:(.*\"bat_2_soc_pct\".*)∩JSONPATH:$.bat_2_soc_pct", unit="%" ]
        Type number : bat1_temp             [ stateTopic="+/+/+/+/solar/growatt/grobro/0PVPPAED262T00S1/state", transformationPattern="REGEX:(.*\"bat1_temp\".*)∩JSONPATH:$.bat1_temp", unit="°C" ]
        Type number : bat2_temp             [ stateTopic="+/+/+/+/solar/growatt/grobro/0PVPPAED262T00S1/state", transformationPattern="REGEX:(.*\"bat2_temp\".*)∩JSONPATH:$.bat2_temp", unit="°C" ]
        
        // PV & Ausgangsleistung
        Type number : pv_tot_power          [ stateTopic="+/+/+/+/solar/growatt/grobro/0PVPPAED262T00S1/state", transformationPattern="REGEX:(.*\"pv_tot_power\".*)∩JSONPATH:$.pv_tot_power", unit="W" ]
        Type number : out_power             [ stateTopic="+/+/+/+/solar/growatt/grobro/0PVPPAED262T00S1/state", transformationPattern="REGEX:(.*\"out_power\".*)∩JSONPATH:$.out_power", unit="W" ]
        Type number : charging_discharging  [ stateTopic="+/+/+/+/solar/growatt/grobro/0PVPPAED262T00S1/state", transformationPattern="REGEX:(.*\"charging_discharging\".*)∩JSONPATH:$.charging_discharging", unit="W" ]
        
        // Regelbare Limits (Befehl per MQTT)
        Type number : charge_limit          [ stateTopic="+/+/+/+/solar/growatt/grobro/0PVPPAED262T00S1/state", transformationPattern="REGEX:(.*\"charge_limit\".*)∩JSONPATH:$.charge_limit", commandTopic="mecklar/outdoor/undef/undef/solar/growatt/number/grobro/0PVPPAED262T00S1/charge_limit/set", unit="%" ]
        Type number : discharge_limit       [ stateTopic="+/+/+/+/solar/growatt/grobro/0PVPPAED262T00S1/state", transformationPattern="REGEX:(.*\"discharge_limit\".*)∩JSONPATH:$.discharge_limit", commandTopic="mecklar/outdoor/undef/undef/solar/growatt/number/grobro/0PVPPAED262T00S1/discharge_limit/set", unit="%" ]
}
