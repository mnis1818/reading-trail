/* ---------------- focus areas: extra nights for the skills that need them ---------------- */
const FOCUS = {
  comp:{label:"Reading comprehension", types:["stories"]}, fluency:{label:"Reading fluency", types:["stories"]},
  vocab:{label:"Vocabulary", types:["words"]}, sounds:{label:"Sounds in words (phonemic awareness)", types:["words"]},
  phonics:{label:"Phonics and decoding", types:["reading"]}, math:{label:"Math", types:["math"]}
};
function rotationPlan(){
  const T = state.settings.types, base = TYPE_ORDER.filter(t => T[t]), extra = new Set();
  Object.entries(state.settings.focus || {}).forEach(([f, on]) => { if(on && FOCUS[f]) FOCUS[f].types.forEach(t => { if(T[t]) extra.add(t); }); });
  return base.concat(base.filter(t => extra.has(t)));
}

