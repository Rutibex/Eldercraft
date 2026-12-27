// Fatigue is energy remaining on the same 0–12 scale as combat.
const clamp=(x,lo,hi)=>Math.max(lo,Math.min(hi,x));
export function capacity(strength,energy,packFactor){
 const reserve=clamp(energy/6,0,1);
 const effective=Math.max(0,strength)*(.55+.45*reserve)*(.6+.4*packFactor);
 return {effective,lift:.55*effective,pace:packFactor*(.7+.3*clamp(energy/3,0,1))};
}
export function effort(kg,limit){
 return clamp(kg/Math.max(.001,limit),0,1.5);
}
export function actionCost(action,ratio){
 switch(action){
 case 'lift':return .08+.62*ratio;
 case 'drag':return .04+.26*ratio;
 case 'turn':return .02+.14*ratio;
 case 'throw':return .35+1.65*ratio;
 case 'jump':return 1.1+ratio;
 default:throw Error('Unknown physical action');
 }
}
export function gait(energy,packFactor,ratio,drag,held){
 const pace=capacity(1,energy,packFactor).pace;
 const slow=held?(drag ? .62-.3*ratio:1-.44*ratio):1;
 const jumpCost=actionCost('jump',ratio+1-packFactor);
 return {pace:Math.max(.2,pace*slow),jumpCost,
  jump:!drag&&ratio<.55&&packFactor>.65,
  run:!drag&&ratio<.65&&packFactor>.65};
}
export function rate(ratio,drag,moving,pulling){
 if(drag)return (pulling||moving) ? .09+.91*ratio*ratio:.015;
 return (.035+.75*ratio*ratio)*(moving?1.5:1);
}
