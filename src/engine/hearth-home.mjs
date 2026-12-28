import {FOOD_DATA} from './food-data.mjs?v=IT17';
export {FOOD_DATA};
import {FOOD_GAIN as HERD_FOOD_GAIN} from "./husbandry.mjs";
import {NEW_PROFILES,FISH_PROFILES,HONEY} from './agriculture.mjs?v=IT17';
import {growthDefinitions} from '../actors/growth-index.mjs';
export {growthDefinitions};
export const HOME_FOODS=new Set(['MX-UT05-bread','MX-UT07B-tart','MX-UT07B-stew',...Object.keys(HERD_FOOD_GAIN),HONEY,...FISH_PROFILES.map(p=>p.produce),...NEW_PROFILES.filter(p=>p.food>0).map(p=>p.produce),...Object.values(FOOD_DATA).filter(x=>x.edible).map(x=>x.id)]);
export const HOME_FOOD_GAIN=Object.freeze({'MX-UT05-bread':2,'MX-UT07B-tart':3,'MX-UT07B-stew':4,...HERD_FOOD_GAIN,[HONEY]:2,...Object.fromEntries(FISH_PROFILES.map(p=>[p.produce,p.food])),...Object.fromEntries(NEW_PROFILES.filter(p=>p.food>0).map(p=>[p.produce,p.food])),...Object.fromEntries(Object.values(FOOD_DATA).filter(x=>x.edible).map(x=>[x.id,x.fatigue]))});
export const GROWABLE_IDS=Object.freeze(Object.keys(growthDefinitions));
export const HOME_CAPACITY=Object.freeze({flowerpot:1,planter:3,barrel:512,bookcase:24,lectern:1,itemFrame:1,armorStand:18,foodPlatter:4,cropBed:1});
export const HOME_WEIGHT=Object.freeze({flowerpot:15000,planter:50000,barrel:250000,bookcase:120000,lectern:15000,itemFrame:12000,armorStand:100000,foodPlatter:15000,cropBed:15000});
export const homeAccept=(kind,item,raw,cat)=>{if(!HOME_CAPACITY[kind]||kind==='barrel')return true;
 if(kind==='itemFrame')return !!item||!!raw;
 if(!item)return false;const t=cat.templates[item.templateId];
 if(kind==='flowerpot'||kind==='planter')return !!growthDefinitions[item.templateId];
 if(kind==='bookcase'||kind==='lectern')return !!t?.reading;
 if(kind==='armorStand')return !!t?.slots?.length;
 if(kind==='foodPlatter')return HOME_FOODS.has(item.templateId);
 if(kind==='cropBed')return !!CROP_PROFILES[item.templateId];
 return false;};

// LT03 pilot cultivation uses real stored starters (decorative pots are
// unchanged). Crop exposure advances only during known loaded intervals.
export const CROP_PROFILES=Object.freeze({'AL-F01-01':Object.freeze({min:9,max:15,hours:2,name:'Crown Wheat'}),'AL-F01-03':Object.freeze({min:0,max:7,hours:2,name:'Cider plumcap'})});
export function cropExposure(profile,level){return !!profile&&Number.isFinite(level)&&level>=profile.min&&level<=profile.max}
export function advanceCrop(progress,profile,level,elapsed){if(!profile||!Number.isFinite(progress)||!Number.isFinite(elapsed)||elapsed<=0||elapsed>.35||!cropExposure(profile,level))return progress;return Math.min(profile.hours,progress+elapsed)}
export function sensorLight(v,mode='sun'){if(!v)return null;const a={sun:v.sun,total:v.level,artificial:v.artificial,red:v.rgb?.[0],green:v.rgb?.[1],blue:v.rgb?.[2]};return Number.isFinite(a[mode])?Math.max(0,Math.min(15,Math.round(a[mode]))):null}
