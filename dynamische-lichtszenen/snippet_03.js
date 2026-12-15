(function(input) {
	var json_in = JSON.parse(input);
	var json_out = {};
	
	if(json_in.hasOwnProperty('state')){
		json_out.state = json_in.state;
	}
	if(json_in.hasOwnProperty('color')){
		if(json_in.color.hasOwnProperty('hsb')){
			hsb = json_in.color.hsb.split(",");
			json_in.color.h = hsb[0];
			json_in.color.s = hsb[1];
			json_in.color.b = hsb[2];
		}
		else if(json_in.color.hasOwnProperty('rgb')){
			rgb = json_in.color.rgb.split(",");
			json_in.color.r = rgb[0];
			json_in.color.g = rgb[1];
			json_in.color.b = rgb[2];
		}
		else if(json_in.color.hasOwnProperty('x') && json_in.color.hasOwnProperty('y')){
			
		}
		else if(json_in.color.hasOwnProperty('hex')){
			
		}
		else if(json_in.color.hasOwnProperty('hue') && json_in.color.hasOwnProperty('saturation')){
			json_in.color.h = json_out.color.hue;
			json_in.color.s = json_out.color.saturation;
		}
		
		if(json_in.color.hasOwnProperty('h') && json_in.color.hasOwnProperty('s')){
			json_out.color = {hue:json_in.color.h,saturation:json_in.color.s};
			if(json_in.color.hasOwnProperty('b')){
				json_out.color = {
					h:json_in.color.h,
					s:json_in.color.s
				};
				json_out.brightness_percent = json_in.color.b;
			}
			else if(json_in.color.hasOwnProperty('v')){
				json_out.color = {
					h:json_in.color.h,
					s:json_in.color.s,
					v:json_in.color.v
				};
			}
			else if(json_in.color.hasOwnProperty('l')){
				json_out.color = {
					h:json_in.color.h,
					s:json_in.color.s,
					l:json_in.color.l
				};
			}
		}
		else if(json_in.color.hasOwnProperty('r') && json_in.color.hasOwnProperty('g') && json_in.color.hasOwnProperty('b')){
			var r = json_in.color.r;
			var g = json_in.color.g;
			var b = json_in.color.b;
			
			var l = Math.max(r, g, b);
			var s = l - Math.min(r, g, b);
			var h = s ?
						l === r ?
							(g - b) / s :
							l === g ?
								2 + (b - r) / s : 4 + (r - g) / s
						: 0;
						
			json_out.color = {};
			json_out.color.h = 60 * h < 0 ? 60 * h + 360 : 60 * h;
			json_out.color.s = 100 * (s ? (l <= 0.5 ? s / (2 * l - s) : s / (2 - (2 * l - s))) : 0);
			json_out.color.l = (100 * (2 * l - s)) / 2;
		}
	}
	if(json_in.hasOwnProperty('brightness_percent')){
		json_out.brightness_percent = json_in.brightness_percent;
	}
	if(json_in.hasOwnProperty('transition')){
		json_out.transition = json_in.transition;
	}
	if(json_in.hasOwnProperty('color_temp')){
		json_out.color_temp = Math.round(json_in.color_temp*3.47+153);
	}
	if(json_in.hasOwnProperty('effect')){
		json_out.effect = json_in.effect;
	}
	
	
	if(json_out.brightness_percent == 0){
		return JSON.stringify({state:'OFF'});
	}
	return JSON.stringify(json_out);
})(input)
