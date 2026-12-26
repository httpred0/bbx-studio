const bladeLines={"BD_01": "BX", "BD_02": "BX", "BD_03": "BX", "BD_04": "BX", "BD_33": "BX", "BD_13": "BX", "BD_14": "BX", "BD_15": "BX", "BD_16": "BX", "BD_19": "BX", "BD_20": "BX", "BD_21": "BX", "BD_30": "BX", "BD_23": "BX", "BD_24": "BX", "BD_26": "BX", "BD_27": "BX", "BD_05": "UX", "BD_06": "UX", "BD_07": "UX", "BD_18": "BX", "BD_28": "UX", "BD_08": "BX", "BD_22": "BX", "BD_09": "BX", "BD_32": "UX", "BD_11": "UX", "BD_10": "UX", "BD_12": "BX", "BD_25": "UX", "BD_37": "BX", "BD_31": "UX", "BD_38": "BX", "BD_17": "UX", "BD_39": "BX", "BD_29": "BX", "BD_45": "BX", "BD_49": "BX", "BD_46": "UX", "BD_47": "UX", "BD_48": "UX", "BD_50": "BX", "BD_51": "UX", "BD_52": "BX", "BD_53": "BX", "BD_54": "UX", "BD_55": "BX", "BD_57": "BX", "BD_59": "UX", "BD_60": "BX", "BD_61": "UX", "BD_63": "UX", "BD_62": "BX", "BD_64": "UX", "BD_65": "UX", "BD_56": "BX", "BD_58": "BX", "BD_66": "BX", "BD_34": "BX", "BD_41": "BX", "BD_36": "BX", "BD_35": "BX", "BD_40": "BX", "BD_42": "BX", "BD_43": "BX", "BD_44": "BX", "BD_67": "BX", "BD_68": "UX", "BD_69": "UX", "BD_70": "BX", "BD_71": "UX", "BD_72": "UX"}
// Anime portraits from https://beyblade.takaratomy.co.jp/anime/character/
const bladerByBlade=new Map()
for(const [portrait,name,keys] of [
 ['01C','Jaxon Cross','01 05 20 49 65 67 LC_Dran'],
 ['02C','Robin Kazami','02 06 21 71 LC_Hells'],
 ['03C','Multi Nana-iro','03 04 07 13 17 LC_Knight LC_Wizard LC_Emperor'],
 ['04','Meiko Myoden','12 14 54 LC_Whale'],
 ['06B','Titus Manju','15 11'],
 ['07','Jian Strong','19'],
 ['08','Toguro Okunaga','16'],
 ['09','Warden','24'],
 ['10C','Blaze Fujiwara','23 10 30 LC_Phenix'],
 ['11','Zonamos Nekoyama','27'],
 ['12','Yuni Naniwa','26'],
 ['14','Rex Jura','18 55'],
 ['15','Quinn Manju','28'],
 ['16','Sigrid Nana-iro','08'],
 ['17','Ciel Kaminari','09 50'],
 ['18B','Khrome Ryugu','22 33 46 64'],
 ['19','Tenka Shiroboshi','31 53 57'],
 ['20','Karla Konjiki','38'],
 ['21','Ginro','25 LC_Wolf'],
 ['22','Omega Shiroboshi','32 LC_Pegasus'],
 ['23','Rantz Roji','LC_Perseus'],
 ['24','Reiyu Kuwabara','47'],
 ['25','Iwao Gogo','48'],
 ['26','Dokuga Fushoku','51'],
 ['27','Yoko Kyubi','LC_Fox'],
 ['28','Ryu Isshin','52'],
 ['29','Mirion Mizu','LC_Cerberus'],
 ['30B','Nine Cross','LC_Ragna'],
 ['31','Zero Cross','LC_Drake'],
 ['32','Three & Four Cross','LC_Sol'],
 ['33','Eight Cross','59'],
 ['34B','Five Cross','63'],
 ['35','One Cross','69 LC_Bahamut'],
 ['36','Two Cross','68'],
 ['37','Kiwami Miyazukae','LC_Unicorn'],
 ['38','Six Cross','LC_Brachio'],
 ['39','Seven Cross','70'],
 ['Line.webp','Line Shindo','LC_Leon'],
 ['Sheer.png','Sheer Kamikage','29'],
 // X-Over remakes use the Blader from the original series.
 ['Hiwatari.jpg','Kai Hiwatari','34'],
 ['Ryuuga.jpg','Ryuga','35 36'],
 ['Mizuhara.jpg','Max Tate','40'],
 ['Kon.jpg','Ray Kon','41'],
 ['Kinomiya.jpg','Tyson Granger','42'],
 ['Hagane.jpg','Gingka Hagane','43'],
 ['Aoi.jpg','Valt Aoi','44'],
 ['Xhakuenji.jpg','Xander Shakadera','56'],
 ['Tategami.jpg','Kyoya Tategami','58'],
 ['Kurenai.jpg','Shu Kurenai','66']
])for(const key of keys.split(' '))bladerByBlade.set(key.startsWith('LC_')?key:'BD_'+key,{portrait,name})
function showBlader(key){
 const row=document.getElementById('blader'),owner=bladerByBlade.get(key)
 row.hidden=!key
 if(!key)return
 const photo=row.querySelector('img')
 if(photo.parentElement===row){
  const frame=document.createElement('div')
  frame.className='portrait'
  photo.replaceWith(frame)
  frame.append(photo)
 }
 const frame=photo.parentElement
 const name=owner?.name||'Unknown'
 row.querySelector('span').textContent=name
 row.title='Original Blader · '+name
 frame.dataset.label=owner?name.split(' ').map(n=>n[0]).join('').slice(0,2):'?'
 frame.classList.toggle('unknown',!owner?.portrait)
 photo.hidden=!owner?.portrait
 if(!owner?.portrait)return
 if(photo.dataset.id===owner.portrait&&photo.naturalWidth)return
 photo.dataset.id=owner.portrait
 const file=owner.portrait.includes('.')?owner.portrait:'charaNav'+owner.portrait+'.png'
 const local=document.getElementById('localPortraits')
 photo.onerror=()=>{photo.hidden=true;frame.classList.add('unknown')}
 photo.src=local?JSON.parse(local.textContent)[file]:'/ui/bladers/'+file
}
// Keep the full name and combo on one baseline even on narrow screens.
const modelHeading=document.querySelector('.modelName')
function fitHeading(){
 const width=modelHeading.clientWidth
 if(!width)return
 modelHeading.style.removeProperty('font-size')
 const style=getComputedStyle(modelHeading)
 const needed=[...modelHeading.children].reduce((w,el)=>w+el.offsetWidth,parseFloat(style.columnGap))
 if(needed>width-4)modelHeading.style.fontSize=(parseFloat(style.fontSize)*(width-5)/needed)+'px'
}
new ResizeObserver(fitHeading).observe(modelHeading.parentElement)
document.fonts.ready.then(fitHeading)
const queryParams=new URLSearchParams(location.search)
let line=['BX','UX','CX'].includes(queryParams.get('line'))?queryParams.get('line'):'All'
const seriesBar=document.querySelector('.series')
function markLine(){for(const b of seriesBar.children){b.classList.toggle('chosen',line===b.dataset.line);b.setAttribute('aria-pressed',line===b.dataset.line);seriesBar.dataset.active=line}}
// Bit classifications for the equipped part, independent of blade family.
const bitGroups={
 Attack:'A C F FF GF GR I J L LF LR Q R RA Tr UF V',
 Defense:'BS D DS GN HN MN N S UN W WW',
 Stamina:'B DB FB G GB LO Nr O WB Y',
 Balance:'E GP GU H HT K M Op P T TK TP U Z'
}
const bitTypes=new Map(Object.entries(bitGroups).flatMap(([label,codes])=>codes.split(' ').map(k=>[k,label])))
const bitType=parts=>bitTypes.get(get(parts,'BT')?.split('_')[1])||''
const chosenTypes=new Set()
const typeToggle=document.getElementById('typeToggle'),typeOptions=document.getElementById('typeOptions')
let filterMove
function filterPanel(open){
 typeToggle.setAttribute('aria-expanded',String(open))
 if(window.phoneFilters?.(open))return
 if(document.documentElement.dataset.look==='box'&&!motion.matches){
  const el=typeOptions
  if(!filterMove&&open===!el.hidden)return
  const start=el.offsetHeight,alpha=el.hidden?0:getComputedStyle(el).opacity
  filterMove?.cancel()
  el.hidden=false;el.inert=!open
  if(open)setSheet(true)
  const gap=parseFloat(getComputedStyle(el.parentElement).rowGap)||0
  const end=el.offsetHeight,style=getComputedStyle(el),pad=style.paddingTop+' '+style.paddingBottom
  const move=filterMove=el.animate([
   {height:start+'px',paddingBlock:start?pad:'0px',opacity:alpha,marginBottom:start?'0px':-gap+'px'},
   {height:(open?end:0)+'px',paddingBlock:open?pad:'0px',opacity:open?1:0,marginBottom:open?'0px':-gap+'px'}
  ],{duration:230,easing:'cubic-bezier(.22,1,.36,1)'})
  move.onfinish=()=>{if(filterMove===move){el.hidden=!open;filterMove=null}}
  return
 }
 filterMove?.cancel();filterMove=null;typeOptions.inert=false
 typeOptions.hidden=!open
 if(open){softEntry(typeOptions);setSheet(true)}
}
typeToggle.onclick=()=>filterPanel(typeToggle.getAttribute("aria-expanded")!=="true")
const partFilters=new Map(),ratchetNumbers=new Set()
let filterScope=null,variantGroup='',groupScroll=0
const libraryOptions=new Set(),partOptions=new Set()

function configureFilters(scope){
 const filters=scope==='library'?chosenTypes:(partFilters.get(scope)||new Set())
 if(scope!=='library')partFilters.set(scope,filters)
 const extra=scope==='library'?libraryOptions:partOptions
 typeToggle.classList.toggle('active',extra.size>0||filters.size>0||(scope==='RA'&&ratchetNumbers.size>0))
 if(scope===filterScope)return filters
 variantGroup='';filterScope=scope
 filterPanel(false)
 const keys=[...new Set(ids.filter(k=>type(k)===scope).map(base))]
 let label='Bit type',options=Object.keys(bitGroups)
 if(scope==='BD'){
  label='Product line'
  options=[...new Set(keys.map(k=>bladeLines[k]||'CX'))].sort()
 }else if(scope==='RA'){
  label='Ratchet height'
  options=[...new Set(keys.map(k=>names[k].split('-').at(-1)))].sort()
 }else if(scope!=='library'&&scope!=='BT'){
  label='Color variants'
  options=['1–3','4–6','7–9','10+']
 }
 typeOptions.querySelector('strong').textContent=label
 const choices=document.getElementById('typeChoices')
 choices.replaceChildren()
 function addOptions(values,selected){
  for(const option of values){
   const btn=document.createElement('button')
   btn.textContent=option
   btn.setAttribute('aria-pressed',String(selected.has(option)))
   btn.onclick=()=>{
    if(selected.has(option))selected.delete(option)
    else selected.add(option)
    btn.setAttribute('aria-pressed',String(selected.has(option)))
    variantGroup='';menu()
   }
   choices.append(btn)
  }
 }
 addOptions(options,filters)
 // CX Beys have no Blade: theirs is a Lock Chip with a Main Blade and an Assist Blade. So that the line is not simply
 // missing among the Blade's product lines, CX is offered here too, and opens the CX parts.
 if(scope==='BD'){
  const cx=document.createElement('button')
  cx.textContent='CX';cx.setAttribute('aria-pressed','false');cx.title='Show the CX parts'
  cx.onclick=()=>{filterPanel(false);category.value='LC';category.onchange()}
  choices.append(cx)
 }
 if(scope==='RA'){
  const heading=document.createElement('strong')
  heading.textContent='Ratchet number'
  choices.append(heading)
  addOptions([...new Set(keys.map(k=>names[k].split('-')[0]))].sort(),ratchetNumbers)
 }
 if(physicalMode){
  const heading=document.createElement('strong')
  heading.textContent='Availability';choices.append(heading)
  addOptions(scope==='library'?['Owned','Buildable','3D only']:['Owned'],extra)
  if(scope==='library'){
   const maker=document.createElement('strong');maker.textContent='Manufacturer';choices.append(maker)
   addOptions(['Hasbro','Takara Tomy'],extra)
  }
 }
 document.getElementById('clearTypes').onclick=()=>{
  extra.clear();variantGroup=''
  filters.clear()
  if(scope==='RA')ratchetNumbers.clear()
  for(const btn of choices.querySelectorAll('button'))btn.setAttribute('aria-pressed','false')
  menu()
 }
 return filters
}
function inLine(series){return line==='All'||line===series}
for(const b of seriesBar.children)b.onclick=()=>{variantGroup='';line=b.dataset.line;if(isPart()&&line!=='All')category.value=line==='CX'?'LC':'BD';search.value='';menu()}

let ids=[],group="stock",id,x,y,z,busy=false,pending=false,last
function draw(){
 zoomRead.textContent=Math.round((z||1)*100)+'%'
 if(!id)return
 if(typeof webRenderer!=='undefined')return webRenderer.schedule()
 if(touches.size&&model.src){queueDrag();return}
 if(busy){pending=true;return}
 if(playSpinFrame())return
 busy=true
 if(!model.src)note.textContent='Loading model…';const pic=new Image()
 const request=id;pic.onload=()=>{if(request!==id){finish();return}presentModel(pic,request);note.textContent='Drag to rotate   ·   Scroll to zoom';finish()}
 pic.onerror=()=>{model.removeAttribute('src');note.textContent='Unable to load this model. Check the local server.';finish()}
 pic.src=viewURL()
}
function finish(){busy=false;if(pending){pending=false;draw()}}
function reset(){restDial();camera(-.53,.28,1)}
function zoom(f){
 const from=zoomTarget||Math.min(4,Math.max(.4,z)),want=from*f,to=Math.min(4,Math.max(.4,want))
 if(want!==to&&Math.abs(from-to)<.01&&!motion.matches)return zoomStop(to,want>to?1:-1)
 zoomGive=0
 camera(x,y,to)
}
// At either end the zoom gives a little and comes back, like a lens barrel reaching its stop.
let zoomGive=0
function zoomStop(to,way){
 cancelAnimationFrame(camFrame)
 zoomTarget=to
 zoomGive=Math.min(.035,zoomGive+.012)
 let last=performance.now()
 const step=now=>{
  zoomGive*=Math.exp(-Math.min(48,now-last)/90);last=now
  if(zoomGive<.0006){zoomGive=0;z=to;zoomTarget=0;draw();return}
  z=to*(1+way*zoomGive)
  draw()
  camFrame=requestAnimationFrame(step)
 }
 z=to*(1+way*zoomGive);draw()
 camFrame=requestAnimationFrame(step)
}
const data={"names": {"AB_A": "Assault", "AB_B": "Bumper", "AB_C": "Charge", "AB_M": "Massive", "AB_J": "Jaggy", "AB_S": "Slash", "AB_T": "Turn", "AB_R": "Round", "AB_W": "Wheel", "AB_D": "Dual", "AB_H": "Heavy", "AB_F": "Free", "AB_Z": "Zillion", "AB_K": "Knuckle", "AB_V": "Vertical", "AB_E": "Erase", "AB_O": "Odd", "AB_G": "Gravity", "BT_A": "Accel", "BT_B": "Ball", "BT_BS": "Bound Spike", "BT_C": "Cyclone", "BT_D": "Dot", "BT_DB": "Disc Ball", "BT_E": "Elevate", "BT_F": "Flat", "BT_FB": "Free Ball", "BT_G": "Glide", "BT_GB": "Gear Ball", "BT_GF": "Gear Flat", "BT_GN": "Gear Needle", "BT_GP": "Gear Point", "BT_GR": "Gear Rush", "BT_H": "Hexa", "BT_HN": "High Needle", "BT_HT": "High Taper", "BT_K": "Kick", "BT_L": "Level", "BT_LF": "Low Flat", "BT_LO": "Low Orb", "BT_LR": "Low Rush", "BT_M": "Merge", "BT_MN": "Metal Needle", "BT_N": "Needle", "BT_O": "Orb", "BT_P": "Point", "BT_Q": "Quake", "BT_R": "Rush", "BT_RA": "Rubber Accel", "BT_S": "Spike", "BT_T": "Taper", "BT_TP": "Trans Point", "BT_Tr": "Turbo", "BT_UF": "Under Flat", "BT_U": "Unite", "BT_UN": "Under Needle", "BT_V": "Vortex", "BT_W": "Wedge", "BT_WB": "Wall Ball", "BT_Z": "Zap", "BT_TK": "Trans Kick", "BT_Op": "Operate", "BT_J": "Jolt", "BT_WW": "Wall Wedge", "BT_FF": "Free Flat", "BT_I": "Ignition", "BT_Y": "Yielding", "BT_GU": "Gear Unite", "BT_Nr": "Narrow", "BT_DS": "Disc Spike", "BD_01": "Dran Sword", "BD_02": "Hells Scythe", "BD_03": "Wizard Arrow", "BD_04": "Knight Shield", "BD_33": "Cobalt Drake", "BD_13": "Knight Lance", "BD_14": "Shark Edge", "BD_15": "Leon Claw", "BD_16": "Viper Tail", "BD_19": "Rhino Horn", "BD_20": "Dran Dagger", "BD_21": "Hells Chain", "BD_30": "Phoenix Feather", "BD_23": "Phoenix Wing", "BD_24": "Wyvern Gale", "BD_26": "Unicorn Sting", "BD_27": "Sphinx Cowl", "BD_05": "Dran Buster", "BD_06": "Hells Hammer", "BD_07": "Wizard Rod", "BD_18": "Tyranno Beat", "BD_28": "Shinobi Shadow", "BD_08": "Vice Tiger", "BD_22": "Cobalt Dragoon", "BD_09": "Black Shell", "BD_32": "Aero Pegasus", "BD_11": "Leon Crest", "BD_10": "Phoenix Rudder", "BD_12": "Whale Wave", "BD_25": "Silver Wolf", "BD_37": "Bear Scratch", "BD_31": "Samurai Saber", "BD_38": "Crimson Garuda", "BD_17": "Knight Mail", "BD_39": "Ptera Swing", "BD_29": "Shinobi Knife", "BD_45": "Mammoth Tusk", "BD_49": "Croc Crunch", "BD_46": "Impact Drake", "BD_47": "Ghost Circle", "BD_48": "Golem Rock", "BD_50": "Shelter Drake", "BD_51": "Scorpio Spear", "BD_52": "Tricera Press", "BD_53": "Samurai Calibur", "BD_54": "Shark Scale", "BD_55": "Tyranno Roar", "BD_57": "Samurai Steel", "BD_59": "Clock Mirage", "BD_60": "Goat Tackle", "BD_61": "Wyvern Hover", "BD_63": "Mummy Curse", "BD_62": "Shark Gill", "BD_64": "Meteor Dragoon", "BD_65": "Orochi Cluster", "BD_56": "Xeno Xcalibur", "BD_58": "Rock Leone", "BD_66": "Storm Sprigan", "BD_34": "Dranzer Spiral", "BD_41": "Driger Slash", "BD_36": "Lightning L-Drago Rapid Hit", "BD_35": "Lightning L-Drago Upper", "BD_40": "Draciel Shield", "BD_42": "Dragoon Storm", "BD_43": "Storm Pegasis", "BD_44": "Victory Valkyrie", "BD_67": "Dran Strike", "BD_68": "Bullet Griffon", "BD_69": "Glory Valkyrie", "BD_70": "Heavens Ring", "BD_71": "Hells Nether", "BD_72": "Bison Valor", "LC_Leon": "Leon", "LC_Dran": "Dran", "LC_Wizard": "Wizard", "LC_Perseus": "Perseus", "LC_Hells": "Hells", "LC_Rino": "Rhino", "LC_Fox": "Fox", "LC_Pegasus": "Pegasus", "LC_Cerberus": "Cerberus", "LC_Whale": "Whale", "LC_Valkyrie": "Valkyrie", "LC_Sol": "Sol", "LC_Emperor": "Emperor", "LC_Wolf": "Wolf", "LC_Phenix": "Phoenix", "LC_Bahamut": "Bahamut", "LC_Knight": "Knight", "LC_Ragna": "Ragna", "LC_Unicorn": "Unicorn", "LC_Brachio": "Brachio", "LC_Kraken": "Kraken", "LC_Drake": "Drake", "LC_Bucks": "Bucks", "LC_Hornet": "Hornet", "MB_Arc": "Arc", "MB_Blast": "Blast", "MB_Brave": "Brave", "MB_Brush": "Brush", "MB_Dark": "Dark", "MB_Fang": "Fang", "MB_Flame": "Flame", "MB_Reaper": "Reaper", "MB_Volt": "Volt", "MB_Eclips": "Eclipse", "MB_Might": "Might", "MB_Hunt": "Hunt", "MB_Flare": "Flare", "MB_Wriggle": "Wriggle", "MB_Antlers": "Antlers", "MB_Fort": "Fort", "MtB_Blitz": "Blitz", "MtB_Fortress": "Fortress", "MtB_Rage": "Rage", "MtB_Delta": "Delta", "MtB_Whip": "Whip", "OB_B": "B", "OB_G": "G", "OB_F": "F", "OB_P": "P", "OB_O": "O", "RA_070": "0-70", "RA_080": "0-80", "RA_160": "1-60", "RA_170": "1-70", "RA_180": "1-80", "RA_260": "2-60", "RA_270": "2-70", "RA_280": "2-80", "RA_360": "3-60", "RA_370": "3-70", "RA_380": "3-80", "RA_385": "3-85", "RA_450": "4-50", "RA_455": "4-55", "RA_460": "4-60", "RA_470": "4-70", "RA_480": "4-80", "RA_560": "5-60", "RA_570": "5-70", "RA_580": "5-80", "RA_660": "6-60", "RA_670": "6-70", "RA_680": "6-80", "RA_760": "7-60", "RA_770": "7-70", "RA_780": "7-80", "RA_960": "9-60", "RA_970": "9-70", "RA_980": "9-80", "RA_M85": "M-85", "RA_965": "9-65", "RA_060": "0-60", "RA_755": "7-55", "RA_150": "1-50", "RA_870": "8-70"}, "sets": [["Game", "BBX2_00_LeonFangT4-60A", ["LC_Leon_04_0", "MB_Fang_04_0", "AB_T_04_0", "RA_460_04_0", "BT_A_04_0"]], ["Game", "BBX2_01_PerseusArcR4-55LO", ["LC_Perseus_04_0", "MB_Arc_04_0", "AB_R_04_0", "RA_455_04_0", "BT_LO_04_0"]], ["Game", "BBX2_02_DranBustter1-80Q", ["BD_05_04_0", "RA_180_04_0", "BT_Q_04_0"]], ["Game", "BBX2_03_HellsScythe5-60H", ["BD_02_04_0", "RA_560_04_0", "BT_H_04_0"]], ["Game", "BBX2_04_FoxReaperT4-70K", ["LC_Fox_04_0", "MB_Reaper_04_0", "AB_T_04_1", "RA_470_04_0", "BT_K_04_0"]], ["Game", "BBX2_05_PhoenixRudder5-60H", ["BD_10_04_0", "RA_560_04_1", "BT_H_04_1"]], ["Game", "BBX2_06_PhoenixWing9-60DB", ["BD_23_04_0", "RA_960_04_0", "BT_DB_04_0"]], ["Game", "BBX2_07_TyrannoRoar7-70L", ["BD_55_04_0", "RA_770_04_0", "BT_L_04_0"]], ["Game", "BBX2_08_PteraSwing3-80LR", ["BD_39_04_0", "RA_380_04_0", "BT_LR_04_0"]], ["Game", "BBX2_09_TyrannoBeat1-60RA", ["BD_18_04_0", "RA_160_04_0", "BT_RA_04_0"]], ["Game", "BBX2_10_DranFrameW5-80WB", ["LC_Dran_04_0", "MB_Flame_04_0", "AB_W_04_0", "RA_580_04_0", "BT_WB_04_0"]], ["Game", "BBX2_11_KnightMail7-70LR", ["BD_17_04_0", "RA_770_04_4", "BT_LR_04_1"]], ["Game", "BBX2_12_SamuraiSaber9-80BS", ["BD_31_04_0", "RA_980_04_0", "BT_BS_04_0"]], ["Game", "BBX2_13_CerberusBlaveS6-60V", ["LC_Cerberus_04_0", "MB_Brave_04_0", "AB_S_04_0", "RA_660_04_0", "BT_V_04_0"]], ["Game", "BBX2_14_CobaltDragoon5-60E", ["BD_22_04_0", "RA_560_04_2", "BT_E_04_0"]], ["Game", "BBX2_15_SilverWolf0-70LO", ["BD_25_04_0", "RA_070_04_0", "BT_LO_04_1"]], ["Game", "BBX2_16_HellsDarkB6-80W", ["LC_Hells_04_0", "MB_Dark_04_0", "AB_W_04_0", "RA_680_04_0", "BT_W_04_0"]], ["Game", "BBX2_17_PegasusBlastATr", ["LC_Pegasus_04_0", "MB_Blast_04_0", "AB_A_04_0", "BT_Tr_04_0"]], ["Game", "BBX2_18_ShelterDrake9-60O", ["BD_50_04_0", "RA_960_04_1", "BT_O_04_0"]], ["Game", "BBX2_19_ScorpioSpear1-70Z", ["BD_51_04_0", "RA_170_04_0", "BT_Z_04_0"]], ["Game", "BBX2_20_GhostCircle9-70U", ["BD_47_04_0", "RA_970_04_0", "BT_U_04_0"]], ["Game", "BBX2_21_HellsHammer3-70TP", ["BD_06_04_0", "RA_370_04_0", "BT_TP_04_0"]], ["Game", "BBX2_22_DranDagger3-80O", ["BD_20_04_0", "RA_380_04_1", "BT_O_04_1"]], ["Game", "BBX2_23_WhaleWave3-60T", ["BD_12_04_0", "RA_360_04_0", "BT_T_04_0"]], ["Game", "BBX2_24_TriceraPressM-85D", ["BD_52_04_0", "RA_M85_04_0", "BT_D_04_0"]], ["Game", "BBX2_25_ImpactDrake0-80RA", ["BD_46_04_0", "RA_080_04_0", "BT_RA_04_1"]], ["Game", "BBX2_26_WizardRod3-60B", ["BD_07_04_0", "RA_360_04_1", "BT_B_04_0"]], ["Game", "BBX2_27_AeroPegasus7-60L", ["BD_32_04_0", "RA_760_04_0", "BT_L_04_1"]], ["Game", "BBX2_28_DranSword1-60V", ["BD_01_04_0", "RA_160_04_1", "BT_V_04_1"]], ["Game", "BBX2_29_UnicornSting9-60TP", ["BD_26_04_0", "RA_960_04_2", "BT_TP_04_1"]], ["Game", "00_DranSword3-60F", ["BD_01_00_0", "RA_360_02_1", "BT_F_00_0"]], ["Game", "01_HellsScythe4-60T", ["BD_02_00_0", "RA_460_00_0", "BT_T_00_0"]], ["Game", "02_WizardArrow4-80B", ["BD_03_00_0", "RA_480_00_0", "BT_B_00_0"]], ["Game", "03_KnightShield3-80N", ["BD_04_00_0", "RA_380_00_0", "BT_N_00_0"]], ["Game", "04_CobaltDrake4-60F", ["BD_33_00_0", "RA_460_00_1", "BT_F_00_1"]], ["Game", "05_KnightLance4-80HN", ["BD_13_00_0", "RA_480_00_1", "BT_HN_00_0"]], ["Game", "06_SharkEdge3-60LF", ["BD_14_00_0", "RA_360_00_1", "BT_LF_00_0"]], ["Game", "07_LeonCrow5-60P", ["BD_15_00_0", "RA_560_00_0", "BT_P_00_0"]], ["Game", "08_ViperTail5-80O", ["BD_16_00_0", "RA_580_00_0", "BT_O_00_0"]], ["Game", "09_RinoHorn3-80S", ["BD_19_00_0", "RA_380_00_1", "BT_S_00_0"]], ["Game", "10_DranDagger4-60R", ["BD_20_00_0", "RA_460_00_2", "BT_R_00_0"]], ["Game", "11_HellsChain5-60HT", ["BD_21_00_0", "RA_560_00_1", "BT_HT_00_0"]], ["Game", "12_PhoenixWing9-60GF", ["BD_23_00_0", "RA_960_00_0", "BT_GF_00_0"]], ["Game", "13_WyvernGale5-80GB", ["BD_24_00_0", "RA_580_00_1", "BT_GB_00_0"]], ["Game", "14_UnicornSting5-60GP", ["BD_26_00_0", "RA_560_00_2", "BT_GP_00_0"]], ["Game", "15_SphinxCowl9-80GN", ["BD_27_00_0", "RA_980_00_0", "BT_GN_00_0"]], ["Game", "16_DranBuster1-60A", ["BD_05_00_0", "RA_160_00_0", "BT_A_02_1"]], ["Game", "17_HellsHammer3-70H", ["BD_06_00_0", "RA_370_00_0", "BT_H_00_0"]], ["Game", "18_WizardRod5-70DB", ["BD_07_00_0", "RA_570_00_0", "BT_DB_00_0"]], ["Game", "19_TyrannoBeat4-70Q", ["BD_18_00_0", "RA_470_00_0", "BT_Q_00_0"]], ["Game", "20_ShinobiShadow1-80MN", ["BD_28_00_0", "RA_180_00_0", "BT_MN_00_0"]], ["Game", "21_ViceTiger3-60U", ["BD_08_00_0", "RA_360_00_2", "BT_U_00_0"]], ["Game", "22_CobaltDragoon2-60C", ["BD_22_00_0", "RA_260_00_0", "BT_C_00_0"]], ["Game", "23_BlackShell4-60D", ["BD_09_00_0", "RA_460_00_3", "BT_D_00_0"]], ["Game", "24_AeroPegasus3-70A", ["BD_32_00_0", "RA_370_00_1", "BT_A_02_1"]], ["Game", "25_LeonCrest7-60GN", ["BD_11_00_0", "RA_760_00_0", "BT_GN_00_1"]], ["Game", "26_PhoenixRudder9-70G", ["BD_10_00_0", "RA_970_00_0", "BT_G_00_0"]], ["Game", "27_WhaleWave5-80E", ["BD_12_00_0", "RA_580_00_2", "BT_E_00_0"]], ["Game", "28_SilverWolf3-80FB", ["BD_25_00_0", "RA_380_00_2", "BT_FB_00_0"]], ["Game", "29_BearScratch5-60F", ["BD_37_00_0", "RA_560_00_3", "BT_F_00_2"]], ["Game", "30_SamuraiSaber2-70L", ["BD_31_00_0", "RA_270_00_0", "BT_L_00_0"]], ["Game", "31_CrimsonGaruda4-70TP", ["BD_38_00_0", "RA_470_00_1", "BT_TP_00_0"]], ["Game", "32_KnightMail3-85BS", ["BD_17_00_0", "RA_385_00_0", "BT_BS_00_0"]], ["Game", "33_PteraSwing7-70B", ["BD_39_00_0", "RA_770_00_0", "BT_B_00_1"]], ["Game", "34_ShinobiKnife4-60LF", ["BD_29_00_0", "RA_460_04_1", "BT_LF_04_0"]], ["Game", "35_MammothTusk2-80E", ["BD_45_00_0", "RA_280_00_0", "BT_E_00_1"]], ["Game", "36_CrocCrunch2-60Q", ["BD_49_00_0", "RA_260_00_1", "BT_Q_00_1"]], ["Game", "37_ImpactDrake9-60LR", ["BD_46_00_0", "RA_960_00_1", "BT_LR_00_0"]], ["Game", "38_GhostCircle0-80GB", ["BD_47_00_0", "RA_080_00_0", "BT_GB_00_1"]], ["Game", "39_GolemRock1-60UN", ["BD_48_00_0", "RA_160_00_1", "BT_UN_00_0"]], ["Game", "40_ShelterDrake7-80GP", ["BD_50_00_0", "RA_780_00_0", "BT_GP_00_1"]], ["Game", "41_DranBraveS6-60V", ["LC_Dran_00_0", "MB_Brave_00_0", "AB_S_00_0", "RA_660_00_0", "BT_V_02_1"]], ["Game", "42_WizardArcR4-55LO", ["LC_Wizard_00_0", "MB_Arc_00_0", "AB_R_00_0", "RA_455_00_0", "BT_LO_00_0"]], ["Game", "43_PerseusDarkB6-80W", ["LC_Perseus_00_0", "MB_Dark_00_0", "AB_B_00_0", "RA_680_00_0", "BT_W_00_0"]], ["Game", "44_HellsReaperT4-70K", ["LC_Hells_00_0", "MB_Reaper_00_0", "AB_T_00_0", "RA_470_00_2", "BT_K_00_0"]], ["Game", "45_ScorpioSpear0-70Z", ["BD_51_00_0", "RA_070_00_0", "BT_Z_00_0"]], ["Game", "46_FoxBrushJ9-70GR", ["LC_Fox_00_0", "MB_Brush_00_0", "AB_J_00_0", "RA_970_00_0", "BT_GR_00_0"]], ["Game", "47_TriceraPressM-85BS", ["BD_52_00_0", "RA_M85_00_0", "BT_BS_00_1"]], ["Game", "48_PegasusBlastATr", ["LC_Pegasus_00_0", "MB_Blast_00_0", "AB_A_00_0", "BT_Tr_00_0"]], ["Game", "49_CerberusFlameW5-80WB", ["LC_Cerberus_00_0", "MB_Flame_00_0", "AB_W_00_0", "RA_580_00_3", "BT_WB_00_0"]], ["Game", "50_WhaleFlameM3-85HT", ["LC_Whale_00_0", "MB_Flame_00_1", "AB_M_00_0", "RA_385_00_1", "BT_HT_00_1"]], ["Game", "51_SamuraiCaribur6-70M", ["BD_53_00_0", "RA_670_00_0", "BT_M_00_0"]], ["Game", "52_SharkScale4-50UF", ["BD_54_00_0", "RA_450_00_0", "BT_UF_00_0"]], ["Game", "53_TyrannoRoar1-70L", ["BD_55_00_0", "RA_170_00_0", "BT_L_00_1"]], ["Game", "54_ValkyrieVoltS4-70V", ["LC_Valkyrie_00_0", "MB_Volt_00_0", "AB_S_00_1", "RA_470_00_3", "BT_V_00_1"]], ["Game", "68_BulletGriffonH", ["BD_68_00_0", "BT_H_00_1"]], ["DLC", "DLC1_00_00", ["LC_Leon_04_1", "MB_Fang_04_1", "AB_T_04_3", "RA_460_04_2", "BT_A_04_1"]], ["DLC", "DLC2_00_00", ["LC_Dran_03_5", "MB_Arc_03_1", "AB_S_03_3", "RA_270_03_1", "BT_K_03_0"]], ["DLC", "DLC3_00_00", ["BD_31_03_0", "RA_270_03_0", "BT_L_03_0"]], ["DLC", "DLC4_00_00", ["BD_57_00_0", "RA_570_00_1", "BT_GF_00_1"]], ["DLC", "DLC5_00_00", ["LC_Dran_03_4", "MB_Brave_03_3", "AB_S_00_0", "RA_660_00_0", "BT_V_00_0"]], ["DLC", "DLC6_00_00", ["LC_Wizard_03_0", "MB_Arc_03_0", "AB_R_03_0", "RA_455_03_0", "BT_LO_03_0"]], ["DLC", "DLC9_00_00", ["LC_Sol_00_0", "MB_Eclips_00_0", "AB_D_00_0", "RA_570_00_2", "BT_TK_00_0"]], ["DLC", "DLC9_00_01", ["BD_59_00_0", "RA_965_00_0", "BT_B_00_2"]], ["DLC", "DLC9_00_02", ["BD_60_00_0", "RA_770_00_1", "BT_T_00_1"]], ["DLC", "DLC10_00_00", ["LC_Emperor_00_0", "MB_Might_00_0", "AB_H_00_0", "BT_Op_00_0"]], ["DLC", "DLC10_00_01", ["LC_Wolf_00_0", "MB_Hunt_00_0", "AB_F_00_0", "RA_060_00_0", "BT_DB_00_1"]], ["DLC", "DLC10_00_02", ["BD_61_00_0", "RA_280_00_1", "BT_GN_00_2"]], ["DLC", "DLC11_00_00", ["BD_64_00_0", "RA_370_00_2", "BT_J_00_0"]], ["DLC", "DLC11_00_01", ["BD_63_00_0", "RA_755_00_0", "BT_W_00_1"]], ["DLC", "DLC11_00_02", ["BD_62_00_0", "RA_560_00_4", "BT_FB_00_1"]], ["DLC", "DLC12_00_00", ["BD_17_03_0", "RA_385_03_0", "BT_BS_03_0"]], ["DLC", "DLC12_00_01", ["LC_Pegasus_03_0", "MB_Blast_03_0", "AB_A_03_0", "BT_Tr_03_0"]], ["DLC", "DLC12_00_02", ["BD_33_03_1", "RA_960_03_1", "BT_R_03_0"]], ["DLC", "DLC12_00_03", ["BD_48_03_0", "RA_M85_03_0", "BT_HN_03_0"]], ["DLC", "DLC12_00_04", ["BD_61_03_0", "RA_280_03_0", "BT_GN_03_0"]], ["DLC", "DLC13_00_00", ["LC_Dran_03_6", "MB_Brave_03_4", "AB_S_03_4", "RA_660_03_3", "BT_V_03_3"]], ["DLC", "DLC13_00_01", ["BD_32_03_0", "RA_370_03_1", "BT_A_03_7"]], ["DLC", "DLC13_00_02", ["BD_01_03_6", "RA_360_03_3", "BT_F_03_6"]], ["DLC", "DLC14_00_00", ["LC_Phenix_00_0", "MB_Flare_00_0", "AB_Z_00_0", "RA_980_00_1", "BT_WW_00_0"]], ["DLC", "DLC14_00_01", ["BD_65_00_0", "RA_660_00_1", "BT_LF_00_1"]], ["DLC", "DLC16_00_00", ["BD_56_00_0", "RA_360_00_3", "BT_GF_00_2"]], ["DLC", "DLC16_00_01", ["BD_58_00_0", "RA_680_00_1", "BT_GN_00_3"]], ["DLC", "DLC16_00_02", ["BD_66_00_0", "RA_270_00_1", "BT_M_00_1"]], ["DLC", "DLC16_00_03", ["BD_34_00_0", "RA_380_00_3", "BT_T_00_2"]], ["DLC", "DLC16_00_04", ["BD_41_00_0", "RA_480_00_2", "BT_P_00_1"]], ["DLC", "DLC16_00_05_00", ["BD_36_00_0", "RA_160_00_2", "BT_F_00_3"]], ["DLC", "DLC16_00_05_01", ["BD_35_00_0", "RA_160_00_2", "BT_F_00_3"]], ["DLC", "DLC16_00_06", ["BD_40_00_0", "RA_760_00_1", "BT_D_00_2"]], ["DLC", "DLC16_00_07", ["BD_42_00_0", "RA_460_00_4", "BT_RA_00_1"]], ["DLC", "DLC16_00_08", ["BD_43_00_0", "RA_370_00_3", "BT_RA_00_2"]], ["DLC", "DLC16_00_09", ["BD_44_00_0", "RA_260_00_2", "BT_RA_00_3"]], ["DLC", "DLC17_00_00", ["LC_Bahamut_00_0", "MtB_Blitz_00_0", "OB_B_00_0", "AB_K_00_0", "RA_150_00_0", "BT_I_00_0"]], ["DLC", "DLC17_00_01", ["LC_Knight_00_0", "MtB_Fortress_00_0", "OB_G_00_0", "AB_V_00_0", "RA_870_00_0", "BT_UN_00_1"]], ["DLC", "DLC17_00_02", ["LC_Ragna_00_0", "MtB_Rage_00_0", "OB_F_00_0", "AB_E_00_0", "RA_455_00_2", "BT_Y_00_0"]], ["DLC", "DLC17_00_03", ["LC_Unicorn_00_0", "MtB_Delta_00_0", "OB_P_00_0", "AB_O_00_0", "RA_360_00_4", "BT_GU_00_0"]], ["DLC", "DLC18_00_00", ["BD_67_00_0", "RA_450_00_1", "BT_FF_00_0"]], ["DLC", "DLC18_00_01", ["BD_67_03_0", "RA_450_03_0", "BT_FF_03_0"]], ["DLC", "DLC18_00_02", ["BD_67_03_1", "RA_450_03_1", "BT_FF_03_1"]], ["DLC", "DLC18_00_03", ["BD_67_03_2", "RA_450_03_2", "BT_FF_03_2"]], ["DLC", "DLC19_00_00", ["LC_Dran_04_3", "MB_Brave_04_2", "AB_S_04_2", "RA_660_04_4", "BT_V_04_2"]], ["DLC", "DLC19_00_01", ["LC_Wizard_04_2", "MB_Arc_04_2", "AB_R_04_2", "RA_455_04_1", "BT_LO_04_2"]], ["DLC", "DLC19_00_02", ["LC_Hells_04_4", "MB_Reaper_04_2", "AB_T_04_4", "RA_470_04_2", "BT_K_04_1"]], ["DLC", "DLC19_00_03", ["BD_17_04_1", "RA_385_04_1", "BT_BS_04_1"]], ["DLC", "DLC19_00_04", ["BD_53_04_1", "RA_670_04_0", "BT_M_04_0"]], ["DLC", "DLC20_00_00", ["BD_68_00_0", "BT_H_00_1"]], ["DLC", "DLC20_00_01", ["LC_Brachio_00_0", "MtB_Whip_00_0", "OB_O_00_0", "AB_W_00_1", "RA_570_00_3", "BT_Nr_00_0"]], ["DLC", "DLC22_00_00", ["LC_Hornet_00_0", "MB_Fort_00_0", "AB_R_00_1", "RA_760_00_2", "BT_T_00_3"]], ["DLC", "DLC22_00_01", ["LC_Kraken_00_0", "MB_Wriggle_00_0", "AB_S_00_2", "RA_370_00_4", "BT_O_00_1"]], ["DLC", "DLC22_00_02", ["LC_Bucks_00_0", "MB_Antlers_00_0", "AB_B_00_1", "RA_260_00_3", "BT_D_00_3"]], ["DLC", "DLC22_00_03", ["LC_Bahamut_03_0", "MtB_Blitz_03_0", "OB_B_03_0", "AB_K_03_0", "RA_150_03_0", "BT_I_03_0"]], ["DLC", "DLC22_00_04", ["BD_51_03_0", "RA_070_03_0", "BT_Z_03_0"]], ["DLC", "DLC22_00_05", ["BD_69_03_0", "BT_LF_03_2"]], ["DLC", "DLC22_00_06", ["LC_Ragna_03_0", "MtB_Rage_03_0", "OB_F_03_0", "AB_E_03_0", "RA_455_03_1", "BT_Y_03_0"]], ["DLC", "DLC23_00_00", ["LC_Drake_00_0", "MB_Brave_00_1", "AB_G_00_0", "RA_470_00_4", "BT_I_00_1"]], ["DLC", "DLC23_00_01", ["BD_69_00_0", "BT_LF_00_2"]], ["DLC", "DLC23_00_02", ["BD_70_00_0", "RA_080_00_1", "BT_DS_00_0"]], ["DLC", "DLC23_00_03", ["BD_71_00_0", "BT_Z_00_1"]], ["DLC", "DLC24_00_00", ["BD_72_00_0", "BT_DB_00_2"]], ["DLC", "DLC24_00_01", ["BD_72_03_0", "BT_DB_03_3"]], ["DLC", "DLC24_00_02", ["BD_25_01_0", "RA_970_01_0", "BT_R_01_2"]], ["DLC", "DLC24_00_03", ["BD_32_01_0", "RA_370_01_2", "BT_A_01_1"]], ["DLC", "DLC24_00_04", ["LC_Valkyrie_03_0", "MB_Volt_03_0", "AB_S_03_5", "RA_470_03_0", "BT_V_03_4"]]], "ids": ["AB_A_00_0", "AB_A_02_0", "AB_A_02_1", "AB_A_02_2", "AB_A_02_3", "AB_A_03_0", "AB_A_04_0", "AB_A_04_1", "AB_B_00_0", "AB_B_00_1", "AB_B_01_0", "AB_B_02_0", "AB_B_02_1", "AB_B_02_2", "AB_B_02_3", "AB_B_03_0", "AB_B_04_0", "AB_B_04_1", "AB_B_04_2", "AB_C_00_0", "AB_C_02_0", "AB_C_02_1", "AB_C_02_2", "AB_C_02_3", "AB_D_00_0", "AB_D_02_0", "AB_D_02_1", "AB_D_02_2", "AB_D_02_3", "AB_E_00_0", "AB_E_02_0", "AB_E_02_1", "AB_E_02_2", "AB_E_02_3", "AB_E_03_0", "AB_F_00_0", "AB_F_01_0", "AB_F_01_1", "AB_F_01_2", "AB_F_01_3", "AB_G_00_0", "AB_G_02_0", "AB_G_02_1", "AB_G_02_2", "AB_G_02_3", "AB_H_00_0", "AB_H_01_0", "AB_H_01_1", "AB_H_01_2", "AB_H_01_3", "AB_J_00_0", "AB_J_01_0", "AB_J_01_1", "AB_J_01_2", "AB_J_02_0", "AB_J_02_1", "AB_J_02_2", "AB_J_02_3", "AB_J_03_0", "AB_J_04_0", "AB_J_04_1", "AB_J_04_2", "AB_J_04_3", "AB_K_00_0", "AB_K_02_0", "AB_K_02_1", "AB_K_02_2", "AB_K_02_3", "AB_K_02_4", "AB_K_03_0", "AB_M_00_0", "AB_M_02_0", "AB_M_02_1", "AB_M_02_2", "AB_M_02_3", "AB_M_04_0", "AB_O_00_0", "AB_O_02_0", "AB_O_02_1", "AB_O_02_2", "AB_O_02_3", "AB_O_02_4", "AB_R_00_0", "AB_R_00_1", "AB_R_02_0", "AB_R_02_1", "AB_R_02_2", "AB_R_02_3", "AB_R_03_0", "AB_R_04_0", "AB_R_04_1", "AB_R_04_2", "AB_S_00_0", "AB_S_00_1", "AB_S_00_2", "AB_S_01_0", "AB_S_02_0", "AB_S_02_1", "AB_S_02_2", "AB_S_02_3", "AB_S_03_0", "AB_S_03_1", "AB_S_03_2", "AB_S_03_3", "AB_S_03_4", "AB_S_03_5", "AB_S_04_0", "AB_S_04_1", "AB_S_04_2", "AB_T_00_0", "AB_T_01_0", "AB_T_02_0", "AB_T_02_1", "AB_T_02_2", "AB_T_02_3", "AB_T_04_0", "AB_T_04_1", "AB_T_04_2", "AB_T_04_3", "AB_T_04_4", "AB_V_00_0", "AB_V_02_0", "AB_V_02_1", "AB_V_02_2", "AB_V_02_3", "AB_W_00_0", "AB_W_00_1", "AB_W_01_0", "AB_W_01_1", "AB_W_01_2", "AB_W_02_0", "AB_W_02_1", "AB_W_02_2", "AB_W_02_3", "AB_W_04_0", "AB_Z_00_0", "AB_Z_02_0", "AB_Z_02_1", "AB_Z_02_2", "AB_Z_02_3", "BD_01_00_0", "BD_01_01_0", "BD_01_01_1", "BD_01_01_2", "BD_01_02_0", "BD_01_02_1", "BD_01_03_0", "BD_01_03_1", "BD_01_03_2", "BD_01_03_3", "BD_01_03_4", "BD_01_03_5", "BD_01_03_6", "BD_01_04_0", "BD_01_04_1", "BD_02_00_0", "BD_02_01_0", "BD_02_01_1", "BD_02_02_0", "BD_02_02_1", "BD_02_03_0", "BD_02_03_1", "BD_02_04_0", "BD_03_00_0", "BD_03_01_0", "BD_03_01_1", "BD_03_01_2", "BD_03_01_3", "BD_03_01_4", "BD_03_01_5", "BD_03_02_0", "BD_03_02_1", "BD_04_00_0", "BD_04_01_0", "BD_04_01_1", "BD_04_01_2", "BD_04_01_3", "BD_04_02_0", "BD_04_02_1", "BD_04_03_0", "BD_05_00_0", "BD_05_01_0", "BD_05_01_1", "BD_05_02_0", "BD_05_02_1", "BD_05_02_2", "BD_05_02_3", "BD_05_02_4", "BD_05_02_5", "BD_05_03_0", "BD_05_03_1", "BD_05_03_2", "BD_05_03_3", "BD_05_03_4", "BD_05_04_0", "BD_05_04_1", "BD_05_04_2", "BD_06_00_0", "BD_06_01_0", "BD_06_02_0", "BD_06_02_1", "BD_06_02_2", "BD_06_02_3", "BD_06_04_0", "BD_07_00_0", "BD_07_01_0", "BD_07_01_1", "BD_07_02_0", "BD_07_02_1", "BD_07_02_2", "BD_07_03_0", "BD_07_04_0", "BD_08_00_0", "BD_08_02_0", "BD_08_02_1", "BD_08_02_2", "BD_08_02_3", "BD_08_02_4", "BD_09_00_0", "BD_09_01_0", "BD_09_01_1", "BD_09_02_0", "BD_09_02_1", "BD_09_02_2", "BD_10_00_0", "BD_10_01_0", "BD_10_02_0", "BD_10_02_1", "BD_10_02_2", "BD_10_02_3", "BD_10_02_4", "BD_10_04_0", "BD_11_00_0", "BD_11_01_0", "BD_11_02_0", "BD_11_02_1", "BD_11_02_2", "BD_11_02_3", "BD_11_04_0", "BD_11_04_1", "BD_12_00_0", "BD_12_01_0", "BD_12_01_1", "BD_12_01_2", "BD_12_02_0", "BD_12_02_1", "BD_12_02_2", "BD_12_02_3", "BD_12_02_4", "BD_12_04_0", "BD_13_00_0", "BD_13_01_0", "BD_13_01_1", "BD_13_02_0", "BD_13_02_1", "BD_13_04_0", "BD_14_00_0", "BD_14_01_0", "BD_14_01_1", "BD_14_01_2", "BD_14_02_0", "BD_14_02_1", "BD_14_03_0", "BD_15_00_0", "BD_15_01_0", "BD_15_01_1", "BD_15_02_0", "BD_15_02_1", "BD_15_02_2", "BD_15_02_3", "BD_15_03_0", "BD_16_00_0", "BD_16_01_0", "BD_16_01_1", "BD_16_01_2", "BD_16_01_3", "BD_16_02_0", "BD_16_02_1", "BD_16_02_2", "BD_17_00_0", "BD_17_02_0", "BD_17_02_1", "BD_17_02_2", "BD_17_02_3", "BD_17_03_0", "BD_17_04_0", "BD_17_04_1", "BD_18_00_0", "BD_18_01_0", "BD_18_01_1", "BD_18_02_0", "BD_18_02_1", "BD_18_02_2", "BD_18_04_0", "BD_19_00_0", "BD_19_01_0", "BD_19_02_0", "BD_19_02_1", "BD_19_02_2", "BD_20_00_0", "BD_20_01_0", "BD_20_02_0", "BD_20_02_1", "BD_20_02_2", "BD_20_03_0", "BD_20_04_0", "BD_20_04_1", "BD_21_00_0", "BD_21_01_0", "BD_21_02_0", "BD_21_02_1", "BD_21_02_2", "BD_21_03_0", "BD_21_04_0", "BD_22_00_0", "BD_22_01_0", "BD_22_02_0", "BD_22_02_1", "BD_22_02_2", "BD_22_02_3", "BD_22_03_0", "BD_22_04_0", "BD_22_04_1", "BD_23_00_0", "BD_23_01_0", "BD_23_02_0", "BD_23_02_1", "BD_23_02_2", "BD_23_02_3", "BD_23_03_0", "BD_23_04_0", "BD_23_04_1", "BD_24_00_0", "BD_24_01_0", "BD_24_01_1", "BD_24_01_2", "BD_24_02_0", "BD_24_02_1", "BD_24_02_2", "BD_25_00_0", "BD_25_01_0", "BD_25_02_0", "BD_25_02_1", "BD_25_02_2", "BD_25_02_3", "BD_25_04_0", "BD_25_04_1", "BD_26_00_0", "BD_26_01_0", "BD_26_02_0", "BD_26_02_1", "BD_26_02_2", "BD_26_02_3", "BD_26_02_4", "BD_26_04_0", "BD_27_00_0", "BD_27_01_0", "BD_27_01_1", "BD_27_01_2", "BD_27_02_0", "BD_27_02_1", "BD_27_02_2", "BD_28_00_0", "BD_28_01_0", "BD_28_01_1", "BD_28_01_2", "BD_28_02_0", "BD_28_02_1", "BD_28_02_2", "BD_28_02_3", "BD_28_04_0", "BD_28_04_1", "BD_29_00_0", "BD_29_02_0", "BD_29_02_1", "BD_29_02_2", "BD_29_02_3", "BD_29_02_4", "BD_29_02_5", "BD_29_03_0", "BD_30_00_0", "BD_30_01_0", "BD_30_02_0", "BD_30_02_1", "BD_30_02_2", "BD_30_02_3", "BD_30_03_0", "BD_31_00_0", "BD_31_02_0", "BD_31_02_1", "BD_31_02_2", "BD_31_02_3", "BD_31_02_4", "BD_31_02_5", "BD_31_03_0", "BD_31_04_0", "BD_32_00_0", "BD_32_01_0", "BD_32_02_0", "BD_32_02_1", "BD_32_02_2", "BD_32_02_3", "BD_32_03_0", "BD_32_04_0", "BD_32_04_1", "BD_33_00_0", "BD_33_02_0", "BD_33_02_1", "BD_33_02_2", "BD_33_02_3", "BD_33_03_0", "BD_33_03_1", "BD_34_00_0", "BD_35_00_0", "BD_36_00_0", "BD_37_00_0", "BD_37_02_0", "BD_37_02_1", "BD_37_02_2", "BD_37_02_3", "BD_38_00_0", "BD_38_02_0", "BD_38_02_1", "BD_38_02_2", "BD_38_02_3", "BD_38_04_0", "BD_39_00_0", "BD_39_02_0", "BD_39_02_1", "BD_39_02_2", "BD_39_02_3", "BD_39_02_4", "BD_39_02_5", "BD_39_04_0", "BD_40_00_0", "BD_41_00_0", "BD_42_00_0", "BD_43_00_0", "BD_44_00_0", "BD_45_00_0", "BD_45_02_0", "BD_45_02_1", "BD_45_02_2", "BD_45_02_3", "BD_46_00_0", "BD_46_02_0", "BD_46_02_1", "BD_46_02_2", "BD_46_02_3", "BD_46_04_0", "BD_46_04_1", "BD_47_00_0", "BD_47_01_0", "BD_47_02_0", "BD_47_02_1", "BD_47_02_2", "BD_47_02_3", "BD_47_04_0", "BD_47_04_1", "BD_48_00_0", "BD_48_02_0", "BD_48_02_1", "BD_48_02_2", "BD_48_02_3", "BD_48_03_0", "BD_48_04_0", "BD_49_00_0", "BD_49_02_0", "BD_49_02_1", "BD_49_02_2", "BD_49_02_3", "BD_49_04_0", "BD_50_00_0", "BD_50_01_0", "BD_50_01_1", "BD_50_02_0", "BD_50_02_1", "BD_50_02_2", "BD_50_02_3", "BD_50_04_0", "BD_51_00_0", "BD_51_02_0", "BD_51_02_1", "BD_51_02_2", "BD_51_02_3", "BD_51_03_0", "BD_51_04_0", "BD_51_04_1", "BD_51_04_2", "BD_52_00_0", "BD_52_02_0", "BD_52_02_1", "BD_52_02_2", "BD_52_02_3", "BD_52_04_0", "BD_52_04_1", "BD_53_00_0", "BD_53_02_0", "BD_53_02_1", "BD_53_02_2", "BD_53_02_3", "BD_53_04_0", "BD_53_04_1", "BD_54_00_0", "BD_54_02_0", "BD_54_02_1", "BD_54_02_2", "BD_54_02_3", "BD_54_04_0", "BD_54_04_1", "BD_55_00_0", "BD_55_02_0", "BD_55_02_1", "BD_55_02_2", "BD_55_02_3", "BD_55_04_0", "BD_56_00_0", "BD_57_00_0", "BD_57_02_0", "BD_57_02_1", "BD_57_02_2", "BD_57_02_3", "BD_58_00_0", "BD_59_00_0", "BD_59_01_0", "BD_59_01_1", "BD_59_02_0", "BD_59_02_1", "BD_59_02_2", "BD_59_02_3", "BD_60_00_0", "BD_60_02_0", "BD_60_02_1", "BD_60_02_2", "BD_60_02_3", "BD_61_00_0", "BD_61_01_0", "BD_61_01_1", "BD_61_01_2", "BD_61_01_3", "BD_61_03_0", "BD_62_00_0", "BD_62_02_0", "BD_62_02_1", "BD_62_02_2", "BD_62_02_3", "BD_63_00_0", "BD_63_01_0", "BD_63_02_0", "BD_63_02_1", "BD_63_02_2", "BD_63_02_3", "BD_64_00_0", "BD_64_02_0", "BD_64_02_1", "BD_64_02_2", "BD_64_02_3", "BD_65_00_0", "BD_65_02_0", "BD_65_02_1", "BD_65_02_2", "BD_65_02_3", "BD_66_00_0", "BD_67_00_0", "BD_67_02_0", "BD_67_02_1", "BD_67_02_2", "BD_67_02_3", "BD_67_03_0", "BD_67_03_1", "BD_67_03_2", "BD_68_00_0", "BD_68_02_0", "BD_68_02_1", "BD_68_02_2", "BD_68_02_3", "BD_69_00_0", "BD_69_02_0", "BD_69_02_1", "BD_69_02_2", "BD_69_02_3", "BD_69_03_0", "BD_70_00_0", "BD_70_02_0", "BD_70_02_1", "BD_70_02_2", "BD_70_02_3", "BD_71_00_0", "BD_71_02_0", "BD_71_02_1", "BD_71_02_2", "BD_71_02_3", "BD_72_00_0", "BD_72_02_0", "BD_72_02_1", "BD_72_02_2", "BD_72_02_3", "BD_72_03_0", "BT_A_00_0", "BT_A_00_1", "BT_A_01_0", "BT_A_01_1", "BT_A_02_0", "BT_A_02_1", "BT_A_02_2", "BT_A_02_3", "BT_A_02_4", "BT_A_03_0", "BT_A_03_1", "BT_A_03_2", "BT_A_03_3", "BT_A_03_4", "BT_A_03_5", "BT_A_03_6", "BT_A_03_7", "BT_A_04_0", "BT_A_04_1", "BT_B_00_0", "BT_B_00_1", "BT_B_00_2", "BT_B_01_0", "BT_B_01_1", "BT_B_01_2", "BT_B_01_3", "BT_B_01_4", "BT_B_01_5", "BT_B_01_6", "BT_B_02_0", "BT_B_02_1", "BT_B_02_2", "BT_B_02_3", "BT_B_02_4", "BT_B_03_0", "BT_B_04_0", "BT_B_04_1", "BT_BS_00_0", "BT_BS_00_1", "BT_BS_02_0", "BT_BS_02_1", "BT_BS_02_2", "BT_BS_02_3", "BT_BS_02_4", "BT_BS_03_0", "BT_BS_04_0", "BT_BS_04_1", "BT_C_00_0", "BT_C_01_0", "BT_C_01_1", "BT_C_02_0", "BT_C_02_1", "BT_C_02_2", "BT_C_02_3", "BT_C_02_4", "BT_C_03_0", "BT_D_00_0", "BT_D_00_1", "BT_D_00_2", "BT_D_00_3", "BT_D_01_0", "BT_D_01_1", "BT_D_01_2", "BT_D_02_0", "BT_D_02_1", "BT_D_02_2", "BT_D_02_3", "BT_D_02_4", "BT_D_04_0", "BT_D_04_1", "BT_DB_00_0", "BT_DB_00_1", "BT_DB_00_2", "BT_DB_01_0", "BT_DB_01_1", "BT_DB_02_0", "BT_DB_02_1", "BT_DB_02_2", "BT_DB_02_3", "BT_DB_02_4", "BT_DB_03_0", "BT_DB_03_1", "BT_DB_03_2", "BT_DB_03_3", "BT_DB_04_0", "BT_DS_00_0", "BT_DS_02_0", "BT_DS_02_1", "BT_DS_02_2", "BT_DS_02_3", "BT_DS_02_4", "BT_E_00_0", "BT_E_00_1", "BT_E_01_0", "BT_E_01_1", "BT_E_02_0", "BT_E_02_1", "BT_E_02_2", "BT_E_02_3", "BT_E_02_4", "BT_E_04_0", "BT_E_04_1", "BT_F_00_0", "BT_F_00_1", "BT_F_00_2", "BT_F_00_3", "BT_F_01_0", "BT_F_01_1", "BT_F_01_2", "BT_F_01_3", "BT_F_01_4", "BT_F_01_5", "BT_F_01_6", "BT_F_02_0", "BT_F_02_1", "BT_F_02_2", "BT_F_02_3", "BT_F_02_4", "BT_F_03_0", "BT_F_03_1", "BT_F_03_2", "BT_F_03_3", "BT_F_03_4", "BT_F_03_5", "BT_F_03_6", "BT_FB_00_0", "BT_FB_00_1", "BT_FB_02_0", "BT_FB_02_1", "BT_FB_02_2", "BT_FB_02_3", "BT_FB_02_4", "BT_FB_04_0", "BT_FB_04_1", "BT_FF_00_0", "BT_FF_02_0", "BT_FF_02_1", "BT_FF_02_2", "BT_FF_02_3", "BT_FF_02_4", "BT_FF_03_0", "BT_FF_03_1", "BT_FF_03_2", "BT_G_00_0", "BT_G_02_0", "BT_G_02_1", "BT_G_02_2", "BT_G_02_3", "BT_G_02_4", "BT_G_04_0", "BT_GB_00_0", "BT_GB_00_1", "BT_GB_01_0", "BT_GB_01_1", "BT_GB_01_2", "BT_GB_02_0", "BT_GB_02_1", "BT_GB_02_2", "BT_GB_02_3", "BT_GB_02_4", "BT_GB_04_0", "BT_GF_00_0", "BT_GF_00_1", "BT_GF_00_2", "BT_GF_01_0", "BT_GF_01_1", "BT_GF_02_0", "BT_GF_02_1", "BT_GF_02_2", "BT_GF_02_3", "BT_GF_02_4", "BT_GF_03_0", "BT_GF_04_0", "BT_GN_00_0", "BT_GN_00_1", "BT_GN_00_2", "BT_GN_00_3", "BT_GN_02_0", "BT_GN_02_1", "BT_GN_02_2", "BT_GN_02_3", "BT_GN_02_4", "BT_GN_03_0", "BT_GN_04_0", "BT_GP_00_0", "BT_GP_00_1", "BT_GP_01_0", "BT_GP_02_0", "BT_GP_02_1", "BT_GP_02_2", "BT_GP_02_3", "BT_GP_02_4", "BT_GP_04_0", "BT_GR_00_0", "BT_GR_02_0", "BT_GR_02_1", "BT_GR_02_2", "BT_GR_02_3", "BT_GR_02_4", "BT_GU_00_0", "BT_GU_02_0", "BT_GU_02_1", "BT_GU_02_2", "BT_GU_02_3", "BT_GU_02_4", "BT_H_00_0", "BT_H_00_1", "BT_H_01_0", "BT_H_01_1", "BT_H_02_0", "BT_H_02_1", "BT_H_02_2", "BT_H_02_3", "BT_H_02_4", "BT_H_04_0", "BT_H_04_1", "BT_H_04_2", "BT_H_04_3", "BT_HN_00_0", "BT_HN_01_0", "BT_HN_01_1", "BT_HN_01_2", "BT_HN_02_0", "BT_HN_02_1", "BT_HN_02_2", "BT_HN_02_3", "BT_HN_02_4", "BT_HN_03_0", "BT_HN_04_0", "BT_HT_00_0", "BT_HT_00_1", "BT_HT_01_0", "BT_HT_02_0", "BT_HT_02_1", "BT_HT_02_2", "BT_HT_02_3", "BT_HT_02_4", "BT_HT_03_0", "BT_I_00_0", "BT_I_00_1", "BT_I_02_0", "BT_I_02_1", "BT_I_02_2", "BT_I_02_3", "BT_I_02_4", "BT_I_03_0", "BT_J_00_0", "BT_J_02_0", "BT_J_02_1", "BT_J_02_2", "BT_J_02_3", "BT_J_02_4", "BT_K_00_0", "BT_K_01_0", "BT_K_01_1", "BT_K_02_0", "BT_K_02_1", "BT_K_02_2", "BT_K_02_3", "BT_K_02_4", "BT_K_03_0", "BT_K_04_0", "BT_K_04_1", "BT_L_00_0", "BT_L_00_1", "BT_L_02_0", "BT_L_02_1", "BT_L_02_2", "BT_L_02_3", "BT_L_02_4", "BT_L_03_0", "BT_L_04_0", "BT_L_04_1", "BT_LF_00_0", "BT_LF_00_1", "BT_LF_00_2", "BT_LF_01_0", "BT_LF_01_1", "BT_LF_01_2", "BT_LF_01_3", "BT_LF_01_4", "BT_LF_02_0", "BT_LF_02_1", "BT_LF_02_2", "BT_LF_02_3", "BT_LF_02_4", "BT_LF_03_0", "BT_LF_03_1", "BT_LF_03_2", "BT_LF_04_0", "BT_LF_04_1", "BT_LF_04_2", "BT_LF_04_3", "BT_LO_00_0", "BT_LO_02_0", "BT_LO_02_1", "BT_LO_02_2", "BT_LO_02_3", "BT_LO_02_4", "BT_LO_03_0", "BT_LO_04_0", "BT_LO_04_1", "BT_LO_04_2", "BT_LR_00_0", "BT_LR_02_0", "BT_LR_02_1", "BT_LR_02_2", "BT_LR_02_3", "BT_LR_02_4", "BT_LR_04_0", "BT_LR_04_1", "BT_LR_04_2", "BT_LR_04_3", "BT_LR_04_4", "BT_LR_04_5", "BT_LR_04_6", "BT_M_00_0", "BT_M_00_1", "BT_M_02_0", "BT_M_02_1", "BT_M_02_2", "BT_M_02_3", "BT_M_02_4", "BT_M_04_0", "BT_MN_00_0", "BT_MN_01_0", "BT_MN_01_1", "BT_MN_02_0", "BT_MN_02_1", "BT_MN_02_2", "BT_MN_02_3", "BT_MN_02_4", "BT_N_00_0", "BT_N_01_0", "BT_N_01_1", "BT_N_01_2", "BT_N_01_3", "BT_N_01_4", "BT_N_02_0", "BT_N_02_1", "BT_N_02_2", "BT_N_02_3", "BT_N_02_4", "BT_N_03_0", "BT_N_03_1", "BT_N_03_2", "BT_Nr_00_0", "BT_Nr_01_0", "BT_Nr_01_1", "BT_Nr_02_0", "BT_Nr_02_1", "BT_Nr_02_2", "BT_Nr_02_3", "BT_Nr_02_4", "BT_O_00_0", "BT_O_00_1", "BT_O_01_0", "BT_O_01_1", "BT_O_01_2", "BT_O_01_3", "BT_O_02_0", "BT_O_02_1", "BT_O_02_2", "BT_O_02_3", "BT_O_02_4", "BT_O_04_0", "BT_O_04_1", "BT_Op_00_0", "BT_Op_01_0", "BT_Op_01_1", "BT_Op_01_2", "BT_Op_01_3", "BT_Op_01_4", "BT_P_00_0", "BT_P_00_1", "BT_P_01_0", "BT_P_01_1", "BT_P_02_0", "BT_P_02_1", "BT_P_02_2", "BT_P_02_3", "BT_P_02_4", "BT_P_03_0", "BT_P_04_0", "BT_Q_00_0", "BT_Q_00_1", "BT_Q_01_0", "BT_Q_01_1", "BT_Q_02_0", "BT_Q_02_1", "BT_Q_02_2", "BT_Q_02_3", "BT_Q_02_4", "BT_Q_04_0", "BT_Q_04_1", "BT_R_00_0", "BT_R_01_0", "BT_R_01_1", "BT_R_01_2", "BT_R_02_0", "BT_R_02_1", "BT_R_02_2", "BT_R_02_3", "BT_R_02_4", "BT_R_03_0", "BT_R_04_0", "BT_R_04_1", "BT_RA_00_0", "BT_RA_00_1", "BT_RA_00_2", "BT_RA_00_3", "BT_RA_02_0", "BT_RA_02_1", "BT_RA_02_2", "BT_RA_02_3", "BT_RA_02_4", "BT_RA_04_0", "BT_RA_04_1", "BT_RA_04_2", "BT_S_00_0", "BT_S_01_0", "BT_S_01_1", "BT_S_02_0", "BT_S_02_1", "BT_S_02_2", "BT_S_02_3", "BT_S_02_4", "BT_T_00_0", "BT_T_00_1", "BT_T_00_2", "BT_T_00_3", "BT_T_01_0", "BT_T_01_1", "BT_T_01_2", "BT_T_01_3", "BT_T_02_0", "BT_T_02_1", "BT_T_02_2", "BT_T_02_3", "BT_T_02_4", "BT_T_03_0", "BT_T_03_1", "BT_T_04_0", "BT_TK_00_0", "BT_TK_02_0", "BT_TK_02_1", "BT_TK_02_2", "BT_TK_02_3", "BT_TK_02_4", "BT_TP_00_0", "BT_TP_02_0", "BT_TP_02_1", "BT_TP_02_2", "BT_TP_02_3", "BT_TP_02_4", "BT_TP_04_0", "BT_TP_04_1", "BT_TP_04_2", "BT_Tr_00_0", "BT_Tr_02_0", "BT_Tr_02_1", "BT_Tr_02_2", "BT_Tr_02_3", "BT_Tr_02_4", "BT_Tr_03_0", "BT_Tr_04_0", "BT_Tr_04_1", "BT_Tr_04_2", "BT_U_00_0", "BT_U_01_0", "BT_U_02_0", "BT_U_02_1", "BT_U_02_2", "BT_U_02_3", "BT_U_02_4", "BT_U_04_0", "BT_UF_00_0", "BT_UF_02_0", "BT_UF_02_1", "BT_UF_02_2", "BT_UF_02_3", "BT_UF_02_4", "BT_UF_04_0", "BT_UF_04_1", "BT_UN_00_0", "BT_UN_00_1", "BT_UN_02_0", "BT_UN_02_1", "BT_UN_02_2", "BT_UN_02_3", "BT_UN_02_4", "BT_UN_04_0", "BT_UN_04_1", "BT_UN_04_2", "BT_V_00_0", "BT_V_00_1", "BT_V_01_0", "BT_V_02_0", "BT_V_02_1", "BT_V_02_2", "BT_V_02_3", "BT_V_02_4", "BT_V_03_0", "BT_V_03_1", "BT_V_03_2", "BT_V_03_3", "BT_V_03_4", "BT_V_04_0", "BT_V_04_1", "BT_V_04_2", "BT_W_00_0", "BT_W_00_1", "BT_W_01_0", "BT_W_02_0", "BT_W_02_1", "BT_W_02_2", "BT_W_02_3", "BT_W_02_4", "BT_W_03_0", "BT_W_04_0", "BT_W_04_1", "BT_WB_00_0", "BT_WB_01_0", "BT_WB_01_1", "BT_WB_02_0", "BT_WB_02_1", "BT_WB_02_2", "BT_WB_02_3", "BT_WB_02_4", "BT_WB_04_0", "BT_WW_00_0", "BT_WW_02_0", "BT_WW_02_1", "BT_WW_02_2", "BT_WW_02_3", "BT_WW_02_4", "BT_Y_00_0", "BT_Y_02_0", "BT_Y_02_1", "BT_Y_02_2", "BT_Y_02_3", "BT_Y_02_4", "BT_Y_03_0", "BT_Z_00_0", "BT_Z_00_1", "BT_Z_02_0", "BT_Z_02_1", "BT_Z_02_2", "BT_Z_02_3", "BT_Z_02_4", "BT_Z_03_0", "BT_Z_04_0", "BT_Z_04_1", "LC_Bahamut_00_0", "LC_Bahamut_02_0", "LC_Bahamut_02_1", "LC_Bahamut_02_2", "LC_Bahamut_02_3", "LC_Bahamut_03_0", "LC_Brachio_00_0", "LC_Brachio_01_0", "LC_Brachio_01_1", "LC_Brachio_02_0", "LC_Brachio_02_1", "LC_Brachio_02_2", "LC_Brachio_02_3", "LC_Bucks_00_0", "LC_Bucks_02_0", "LC_Bucks_02_1", "LC_Bucks_02_2", "LC_Bucks_02_3", "LC_Cerberus_00_0", "LC_Cerberus_01_0", "LC_Cerberus_02_0", "LC_Cerberus_02_1", "LC_Cerberus_02_2", "LC_Cerberus_02_3", "LC_Cerberus_04_0", "LC_Drake_00_0", "LC_Drake_02_0", "LC_Drake_02_1", "LC_Drake_02_2", "LC_Drake_02_3", "LC_Dran_00_0", "LC_Dran_01_0", "LC_Dran_02_0", "LC_Dran_02_1", "LC_Dran_02_2", "LC_Dran_02_3", "LC_Dran_03_0", "LC_Dran_03_1", "LC_Dran_03_2", "LC_Dran_03_3", "LC_Dran_03_4", "LC_Dran_03_5", "LC_Dran_03_6", "LC_Dran_04_0", "LC_Dran_04_1", "LC_Dran_04_2", "LC_Dran_04_3", "LC_Emperor_00_0", "LC_Emperor_01_0", "LC_Emperor_01_1", "LC_Emperor_01_2", "LC_Emperor_01_3", "LC_Fox_00_0", "LC_Fox_01_0", "LC_Fox_01_1", "LC_Fox_02_0", "LC_Fox_02_1", "LC_Fox_02_2", "LC_Fox_02_3", "LC_Fox_04_0", "LC_Fox_04_1", "LC_Hells_00_0", "LC_Hells_01_0", "LC_Hells_01_1", "LC_Hells_02_0", "LC_Hells_02_1", "LC_Hells_02_2", "LC_Hells_02_3", "LC_Hells_03_0", "LC_Hells_04_0", "LC_Hells_04_1", "LC_Hells_04_2", "LC_Hells_04_3", "LC_Hells_04_4", "LC_Hornet_00_0", "LC_Hornet_02_0", "LC_Hornet_02_1", "LC_Hornet_02_2", "LC_Hornet_02_3", "LC_Knight_00_0", "LC_Knight_02_0", "LC_Knight_02_1", "LC_Knight_02_2", "LC_Knight_02_3", "LC_Kraken_00_0", "LC_Kraken_02_0", "LC_Kraken_02_1", "LC_Kraken_02_2", "LC_Kraken_02_3", "LC_Leon_04_0", "LC_Leon_04_1", "LC_Pegasus_00_0", "LC_Pegasus_02_0", "LC_Pegasus_02_1", "LC_Pegasus_02_2", "LC_Pegasus_02_3", "LC_Pegasus_03_0", "LC_Pegasus_04_0", "LC_Pegasus_04_1", "LC_Perseus_00_0", "LC_Perseus_01_0", "LC_Perseus_02_0", "LC_Perseus_02_1", "LC_Perseus_02_2", "LC_Perseus_02_3", "LC_Perseus_03_0", "LC_Perseus_04_0", "LC_Perseus_04_1", "LC_Phenix_00_0", "LC_Phenix_02_0", "LC_Phenix_02_1", "LC_Phenix_02_2", "LC_Phenix_02_3", "LC_Ragna_00_0", "LC_Ragna_02_0", "LC_Ragna_02_1", "LC_Ragna_02_2", "LC_Ragna_02_3", "LC_Ragna_03_0", "LC_Rino_00_0", "LC_Rino_02_0", "LC_Rino_02_1", "LC_Rino_02_2", "LC_Rino_02_3", "LC_Rino_04_0", "LC_Sol_00_0", "LC_Sol_02_0", "LC_Sol_02_1", "LC_Sol_02_2", "LC_Sol_02_3", "LC_Unicorn_00_0", "LC_Unicorn_02_0", "LC_Unicorn_02_1", "LC_Unicorn_02_2", "LC_Unicorn_02_3", "LC_Valkyrie_00_0", "LC_Valkyrie_03_0", "LC_Whale_00_0", "LC_Whale_02_0", "LC_Whale_02_1", "LC_Whale_02_2", "LC_Whale_02_3", "LC_Wizard_00_0", "LC_Wizard_02_0", "LC_Wizard_02_1", "LC_Wizard_02_2", "LC_Wizard_02_3", "LC_Wizard_03_0", "LC_Wizard_04_0", "LC_Wizard_04_1", "LC_Wizard_04_2", "LC_Wolf_00_0", "LC_Wolf_01_0", "LC_Wolf_01_1", "LC_Wolf_01_2", "LC_Wolf_01_3", "MB_Antlers_00_0", "MB_Antlers_02_0", "MB_Antlers_02_1", "MB_Antlers_02_2", "MB_Antlers_02_3", "MB_Arc_00_0", "MB_Arc_01_0", "MB_Arc_02_0", "MB_Arc_02_1", "MB_Arc_02_2", "MB_Arc_02_3", "MB_Arc_03_0", "MB_Arc_03_1", "MB_Arc_03_2", "MB_Arc_04_0", "MB_Arc_04_1", "MB_Arc_04_2", "MB_Blast_00_0", "MB_Blast_02_0", "MB_Blast_02_1", "MB_Blast_02_2", "MB_Blast_02_3", "MB_Blast_03_0", "MB_Blast_04_0", "MB_Blast_04_1", "MB_Blast_04_2", "MB_Brave_00_0", "MB_Brave_00_1", "MB_Brave_01_0", "MB_Brave_01_1", "MB_Brave_02_0", "MB_Brave_02_1", "MB_Brave_02_2", "MB_Brave_02_3", "MB_Brave_03_0", "MB_Brave_03_1", "MB_Brave_03_2", "MB_Brave_03_3", "MB_Brave_03_4", "MB_Brave_04_0", "MB_Brave_04_1", "MB_Brave_04_2", "MB_Brush_00_0", "MB_Brush_01_0", "MB_Brush_01_1", "MB_Brush_02_0", "MB_Brush_02_1", "MB_Brush_02_2", "MB_Brush_02_3", "MB_Brush_04_0", "MB_Brush_04_1", "MB_Dark_00_0", "MB_Dark_01_0", "MB_Dark_01_1", "MB_Dark_02_0", "MB_Dark_02_1", "MB_Dark_02_2", "MB_Dark_02_3", "MB_Dark_03_0", "MB_Dark_04_0", "MB_Dark_04_1", "MB_Dark_04_2", "MB_Dark_04_3", "MB_Eclips_00_0", "MB_Eclips_02_0", "MB_Eclips_02_1", "MB_Eclips_02_2", "MB_Eclips_02_3", "MB_Fang_04_0", "MB_Fang_04_1", "MB_Flame_00_0", "MB_Flame_00_1", "MB_Flame_02_0", "MB_Flame_02_1", "MB_Flame_02_2", "MB_Flame_02_3", "MB_Flame_04_0", "MB_Flame_04_1", "MB_Flare_00_0", "MB_Flare_02_0", "MB_Flare_02_1", "MB_Flare_02_2", "MB_Flare_02_3", "MB_Fort_00_0", "MB_Fort_02_0", "MB_Fort_02_1", "MB_Fort_02_2", "MB_Fort_02_3", "MB_Hunt_00_0", "MB_Hunt_01_0", "MB_Hunt_01_1", "MB_Hunt_01_2", "MB_Hunt_01_3", "MB_Might_00_0", "MB_Might_01_0", "MB_Might_01_1", "MB_Might_01_2", "MB_Might_01_3", "MB_Reaper_00_0", "MB_Reaper_00_1", "MB_Reaper_02_0", "MB_Reaper_02_1", "MB_Reaper_02_2", "MB_Reaper_02_3", "MB_Reaper_03_0", "MB_Reaper_04_0", "MB_Reaper_04_1", "MB_Reaper_04_2", "MB_Volt_00_0", "MB_Volt_03_0", "MB_Wriggle_00_0", "MB_Wriggle_02_0", "MB_Wriggle_02_1", "MB_Wriggle_02_2", "MB_Wriggle_02_3", "MtB_Blitz_00_0", "MtB_Blitz_02_0", "MtB_Blitz_02_1", "MtB_Blitz_02_2", "MtB_Blitz_02_3", "MtB_Blitz_03_0", "MtB_Delta_00_0", "MtB_Delta_02_0", "MtB_Delta_02_1", "MtB_Delta_02_2", "MtB_Delta_02_3", "MtB_Fortress_00_0", "MtB_Fortress_02_0", "MtB_Fortress_02_1", "MtB_Fortress_02_2", "MtB_Fortress_02_3", "MtB_Rage_00_0", "MtB_Rage_02_0", "MtB_Rage_02_1", "MtB_Rage_02_2", "MtB_Rage_02_3", "MtB_Rage_03_0", "MtB_Whip_00_0", "MtB_Whip_01_0", "MtB_Whip_01_1", "MtB_Whip_02_0", "MtB_Whip_02_1", "MtB_Whip_02_2", "MtB_Whip_02_3", "OB_B_00_0", "OB_B_02_0", "OB_B_02_1", "OB_B_02_2", "OB_B_02_3", "OB_B_03_0", "OB_F_00_0", "OB_F_02_0", "OB_F_02_1", "OB_F_02_2", "OB_F_02_3", "OB_F_03_0", "OB_G_00_0", "OB_G_02_0", "OB_G_02_1", "OB_G_02_2", "OB_G_02_3", "OB_O_00_0", "OB_O_01_0", "OB_O_01_1", "OB_O_02_0", "OB_O_02_1", "OB_O_02_2", "OB_O_02_3", "OB_P_00_0", "OB_P_02_0", "OB_P_02_1", "OB_P_02_2", "OB_P_02_3", "RA_060_00_0", "RA_060_02_0", "RA_060_02_1", "RA_060_02_2", "RA_060_02_3", "RA_060_02_4", "RA_070_00_0", "RA_070_02_0", "RA_070_02_1", "RA_070_02_2", "RA_070_02_3", "RA_070_02_4", "RA_070_03_0", "RA_070_04_0", "RA_080_00_0", "RA_080_00_1", "RA_080_01_0", "RA_080_01_1", "RA_080_01_2", "RA_080_02_0", "RA_080_02_1", "RA_080_02_2", "RA_080_02_3", "RA_080_02_4", "RA_080_04_0", "RA_150_00_0", "RA_150_02_0", "RA_150_02_1", "RA_150_02_2", "RA_150_02_3", "RA_150_02_4", "RA_150_03_0", "RA_160_00_0", "RA_160_00_1", "RA_160_00_2", "RA_160_01_0", "RA_160_01_1", "RA_160_01_2", "RA_160_01_3", "RA_160_01_4", "RA_160_02_0", "RA_160_02_1", "RA_160_02_2", "RA_160_02_3", "RA_160_02_4", "RA_160_03_0", "RA_160_03_1", "RA_160_03_2", "RA_160_03_3", "RA_160_03_4", "RA_160_03_5", "RA_160_03_6", "RA_160_04_0", "RA_160_04_1", "RA_160_04_2", "RA_160_04_3", "RA_160_04_4", "RA_170_00_0", "RA_170_02_0", "RA_170_02_1", "RA_170_02_2", "RA_170_02_3", "RA_170_02_4", "RA_170_04_0", "RA_180_00_0", "RA_180_01_0", "RA_180_02_0", "RA_180_02_1", "RA_180_02_2", "RA_180_02_3", "RA_180_02_4", "RA_180_04_0", "RA_180_04_1", "RA_260_00_0", "RA_260_00_1", "RA_260_00_2", "RA_260_00_3", "RA_260_01_0", "RA_260_01_1", "RA_260_01_2", "RA_260_02_0", "RA_260_02_1", "RA_260_02_2", "RA_260_02_3", "RA_260_02_4", "RA_260_03_0", "RA_260_04_0", "RA_270_00_0", "RA_270_00_1", "RA_270_02_0", "RA_270_02_1", "RA_270_02_2", "RA_270_02_3", "RA_270_02_4", "RA_270_03_0", "RA_270_03_1", "RA_280_00_0", "RA_280_00_1", "RA_280_02_0", "RA_280_02_1", "RA_280_02_2", "RA_280_02_3", "RA_280_02_4", "RA_280_03_0", "RA_360_00_0", "RA_360_00_1", "RA_360_00_2", "RA_360_00_3", "RA_360_00_4", "RA_360_01_0", "RA_360_01_1", "RA_360_01_2", "RA_360_01_3", "RA_360_01_4", "RA_360_01_5", "RA_360_01_6", "RA_360_01_7", "RA_360_02_0", "RA_360_02_1", "RA_360_02_2", "RA_360_02_3", "RA_360_02_4", "RA_360_03_0", "RA_360_03_1", "RA_360_03_2", "RA_360_03_3", "RA_360_04_0", "RA_360_04_1", "RA_360_04_2", "RA_360_04_3", "RA_360_04_4", "RA_370_00_0", "RA_370_00_1", "RA_370_00_2", "RA_370_00_3", "RA_370_00_4", "RA_370_01_0", "RA_370_01_1", "RA_370_01_2", "RA_370_02_0", "RA_370_02_1", "RA_370_02_2", "RA_370_02_3", "RA_370_02_4", "RA_370_03_0", "RA_370_03_1", "RA_370_04_0", "RA_380_00_0", "RA_380_00_1", "RA_380_00_2", "RA_380_00_3", "RA_380_01_0", "RA_380_01_1", "RA_380_01_2", "RA_380_01_3", "RA_380_01_4", "RA_380_01_5", "RA_380_01_6", "RA_380_01_7", "RA_380_02_0", "RA_380_02_1", "RA_380_02_2", "RA_380_02_3", "RA_380_02_4", "RA_380_03_0", "RA_380_03_1", "RA_380_04_0", "RA_380_04_1", "RA_380_04_2", "RA_385_00_0", "RA_385_00_1", "RA_385_01_0", "RA_385_02_0", "RA_385_02_1", "RA_385_02_2", "RA_385_02_3", "RA_385_02_4", "RA_385_03_0", "RA_385_04_0", "RA_385_04_1", "RA_450_00_0", "RA_450_00_1", "RA_450_02_0", "RA_450_02_1", "RA_450_02_2", "RA_450_02_3", "RA_450_02_4", "RA_450_03_0", "RA_450_03_1", "RA_450_03_2", "RA_450_04_0", "RA_450_04_1", "RA_450_04_2", "RA_450_04_3", "RA_455_00_0", "RA_455_00_1", "RA_455_00_2", "RA_455_01_0", "RA_455_02_0", "RA_455_02_1", "RA_455_02_2", "RA_455_02_3", "RA_455_02_4", "RA_455_03_0", "RA_455_03_1", "RA_455_04_0", "RA_455_04_1", "RA_460_00_0", "RA_460_00_1", "RA_460_00_2", "RA_460_00_3", "RA_460_00_4", "RA_460_01_0", "RA_460_01_1", "RA_460_01_2", "RA_460_01_3", "RA_460_01_4", "RA_460_01_5", "RA_460_02_0", "RA_460_02_1", "RA_460_02_2", "RA_460_02_3", "RA_460_02_4", "RA_460_03_0", "RA_460_03_1", "RA_460_03_2", "RA_460_04_0", "RA_460_04_1", "RA_460_04_2", "RA_470_00_0", "RA_470_00_1", "RA_470_00_2", "RA_470_00_3", "RA_470_00_4", "RA_470_01_0", "RA_470_01_1", "RA_470_01_2", "RA_470_02_0", "RA_470_02_1", "RA_470_02_2", "RA_470_02_3", "RA_470_02_4", "RA_470_03_0", "RA_470_04_0", "RA_470_04_1", "RA_470_04_2", "RA_480_00_0", "RA_480_00_1", "RA_480_00_2", "RA_480_01_0", "RA_480_01_1", "RA_480_01_2", "RA_480_01_3", "RA_480_01_4", "RA_480_01_5", "RA_480_01_6", "RA_480_01_7", "RA_480_02_0", "RA_480_02_1", "RA_480_02_2", "RA_480_02_3", "RA_480_02_4", "RA_480_03_0", "RA_480_04_0", "RA_560_00_0", "RA_560_00_1", "RA_560_00_2", "RA_560_00_3", "RA_560_00_4", "RA_560_01_0", "RA_560_01_1", "RA_560_02_0", "RA_560_02_1", "RA_560_02_2", "RA_560_02_3", "RA_560_02_4", "RA_560_03_0", "RA_560_03_1", "RA_560_03_2", "RA_560_04_0", "RA_560_04_1", "RA_560_04_2", "RA_560_04_3", "RA_560_04_4", "RA_570_00_0", "RA_570_00_1", "RA_570_00_2", "RA_570_00_3", "RA_570_01_0", "RA_570_01_1", "RA_570_01_2", "RA_570_01_3", "RA_570_01_4", "RA_570_02_0", "RA_570_02_1", "RA_570_02_2", "RA_570_02_3", "RA_570_02_4", "RA_570_03_0", "RA_570_04_0", "RA_580_00_0", "RA_580_00_1", "RA_580_00_2", "RA_580_00_3", "RA_580_01_0", "RA_580_01_1", "RA_580_01_2", "RA_580_01_3", "RA_580_02_0", "RA_580_02_1", "RA_580_02_2", "RA_580_02_3", "RA_580_02_4", "RA_580_04_0", "RA_660_00_0", "RA_660_00_1", "RA_660_01_0", "RA_660_02_0", "RA_660_02_1", "RA_660_02_2", "RA_660_02_3", "RA_660_02_4", "RA_660_03_0", "RA_660_03_1", "RA_660_03_2", "RA_660_03_3", "RA_660_04_0", "RA_660_04_1", "RA_660_04_2", "RA_660_04_3", "RA_660_04_4", "RA_670_00_0", "RA_670_02_0", "RA_670_02_1", "RA_670_02_2", "RA_670_02_3", "RA_670_02_4", "RA_670_04_0", "RA_680_00_0", "RA_680_00_1", "RA_680_01_0", "RA_680_02_0", "RA_680_02_1", "RA_680_02_2", "RA_680_02_3", "RA_680_02_4", "RA_680_03_0", "RA_680_04_0", "RA_755_00_0", "RA_755_02_0", "RA_755_02_1", "RA_755_02_2", "RA_755_02_3", "RA_755_02_4", "RA_760_00_0", "RA_760_00_1", "RA_760_00_2", "RA_760_01_0", "RA_760_02_0", "RA_760_02_1", "RA_760_02_2", "RA_760_02_3", "RA_760_02_4", "RA_760_04_0", "RA_760_04_1", "RA_770_00_0", "RA_770_00_1", "RA_770_01_0", "RA_770_02_0", "RA_770_02_1", "RA_770_02_2", "RA_770_02_3", "RA_770_02_4", "RA_770_04_0", "RA_770_04_1", "RA_770_04_2", "RA_770_04_3", "RA_770_04_4", "RA_780_00_0", "RA_780_02_0", "RA_780_02_1", "RA_780_02_2", "RA_780_02_3", "RA_780_02_4", "RA_870_00_0", "RA_870_02_0", "RA_870_02_1", "RA_870_02_2", "RA_870_02_3", "RA_870_02_4", "RA_960_00_0", "RA_960_00_1", "RA_960_01_0", "RA_960_02_0", "RA_960_02_1", "RA_960_02_2", "RA_960_02_3", "RA_960_02_4", "RA_960_03_0", "RA_960_03_1", "RA_960_04_0", "RA_960_04_1", "RA_960_04_2", "RA_960_04_3", "RA_960_04_4", "RA_960_04_5", "RA_960_04_6", "RA_960_04_7", "RA_960_04_8", "RA_965_00_0", "RA_965_01_0", "RA_965_01_1", "RA_965_02_0", "RA_965_02_1", "RA_965_02_2", "RA_965_02_3", "RA_965_02_4", "RA_970_00_0", "RA_970_00_1", "RA_970_01_0", "RA_970_02_0", "RA_970_02_1", "RA_970_02_2", "RA_970_02_3", "RA_970_02_4", "RA_970_04_0", "RA_980_00_0", "RA_980_00_1", "RA_980_01_0", "RA_980_01_1", "RA_980_01_2", "RA_980_02_0", "RA_980_02_1", "RA_980_02_2", "RA_980_02_3", "RA_980_02_4", "RA_980_03_0", "RA_980_04_0", "RA_980_04_1", "RA_M85_00_0", "RA_M85_02_0", "RA_M85_02_1", "RA_M85_02_2", "RA_M85_02_3", "RA_M85_02_4", "RA_M85_03_0", "RA_M85_04_0", "RA_M85_04_1"]};
const {names,sets}=data
ids=data.ids
const types={BD:'Blade',LC:'Lock Chip',MB:'Main Blade',AB:'Assist Blade',MtB:'Metal Blade',OB:'Over Blade',RA:'Ratchet',BT:'Bit'}
const base=k=>k.split('_').slice(0,-2).join('_'), type=k=>k.split('_')[0],short=k=>base(k).split('_')[1]
const nameOf=k=>data.editionNames?.[k]||names[base(k)],norm=s=>s.toLowerCase().replace(/[^a-z0-9]/g,'')
const byPart=new Map()
for(const k of ids){
 if(!byPart.has(base(k)))byPart.set(base(k),[])
 byPart.get(base(k)).push(k)
}
const variantsOf=k=>byPart.get(base(k))||[]
const get=(a,t)=>a.find(i=>type(i)===t)
const title=a=>a.map(k=>['BD','LC','MB','MtB'].includes(type(k))?nameOf(k):'').filter(Boolean).join(' ')
const spec=a=>a.map(k=>type(k)==='RA'?nameOf(k):['BT','OB','AB'].includes(type(k))?short(k):'').filter(Boolean).join(' ').replace(/(\d-\d\d) /,'$1')
const physicalMode=typeof retail!=='undefined'&&retail.entries.size>0
const fallbackParts=sets.find(s=>s[2][0].startsWith('BD_01_'))[2]
let initial=sets.find(a=>a[1]===queryParams.get('set'))||sets.find(a=>['BD_32_00_0','BD_32_real_Teal'].includes(a[2][0])),combo=initial[2].slice(),isolated=false
group='Game'
const picker=document.getElementById('partPicker'),partMenu=document.getElementById('partMenu')
const partButtons=[]
function closeParts(restore=false){
 if(partMenu.hidden)return
 picker.setAttribute('aria-expanded','false')
 partMenu.inert=true
 if(restore)picker.focus({preventScroll:true})
 const hide=()=>{if(partMenu.inert)partMenu.hidden=true}
 if(motion.matches)hide()
 else partMenu.animate([{opacity:1},{opacity:0,translate:'0 -5px'}],{duration:155,easing:ease}).onfinish=hide
}
function openParts(){
 filterPanel(false)
 partMenu.getAnimations().forEach(a=>a.cancel())
 partMenu.hidden=false;partMenu.inert=false
 picker.setAttribute('aria-expanded','true')
 for(const b of partButtons)b.setAttribute('aria-checked',String(b.value===category.value))
 const bounds=partMenu.closest('aside').getBoundingClientRect()
 partMenu.style.maxHeight=Math.max(100,bounds.bottom-picker.getBoundingClientRect().bottom-22)+'px'
 softEntry(partMenu)
 partButtons.find(b=>b.value===category.value)?.focus({preventScroll:true})
 partMenu.querySelector('[aria-checked=true]')?.scrollIntoView({block:'nearest'})
}
for(const [k,v] of Object.entries(types)){
 category.add(new Option(v,k))
 const b=document.createElement('button')
 b.type='button';b.value=k;b.textContent=v;b.tabIndex=-1
 b.setAttribute('role','menuitemradio')
 b.onclick=()=>{
  closeParts(true)
  if(category.value!==k){category.value=k;category.onchange()}
 }
 partButtons.push(b);partMenu.append(b)
}
picker.onclick=()=>partMenu.hidden||partMenu.inert?openParts():closeParts(true)
picker.onkeydown=e=>{if(['ArrowDown','ArrowUp'].includes(e.key)){e.preventDefault();openParts()}}
partMenu.onkeydown=e=>{
 const i=partButtons.indexOf(document.activeElement),n=partButtons.length
 const next={ArrowDown:(i+1)%n,ArrowUp:(i+n-1)%n,Home:0,End:n-1}[e.key]
 if(next!==undefined){e.preventDefault();partButtons[next].focus()}
 if(e.key==='Escape'){e.stopPropagation();closeParts(true)}
 if(e.key==='Tab')closeParts(true)
}
document.addEventListener('pointerdown',e=>{if(!picker.parentElement.contains(e.target))closeParts()})
window.addEventListener('resize',()=>closeParts())

const isPart=()=>group==='parts'
function show(){
 const selected=get(combo,category.value)
 const single=isolated&&isPart()&&selected
 window.paintStudio?.sync();window.stickers?.sync()
 const changed=combo.join()!=initial[2].join()||!!window.paintStudio?.changed||!!window.stickers?.changed
 explodeBtn.disabled=!!single||combo.length<2
 if(explodeBtn.disabled){spread=0;explodeBtn.setAttribute('aria-pressed','false')}
 const previous=id;id=(single?[selected]:combo).map(k=>'E:'+k).join('~')
 dialElement.parentElement.classList.toggle('isolated',!!single)
 showBlader(single||editing||changed?null:base(combo[0]))
 titleId.textContent=single?nameOf(selected):title(combo)
 document.getElementById('specification').textContent=single?types[type(selected)]:spec(combo)
 document.getElementById('family').textContent=bladeLines[base(combo[0])]||'CX'
 document.getElementById('identity').dataset.type=bitType(combo)
 document.getElementById('identity').textContent=[bitType(combo),(editing||changed)?'Custom':''].filter(Boolean).join(' · ')
 renderLoadout(selected);saveBuild.querySelector('span').textContent='Save'
 ref.textContent=single?nameOf(selected):combo.map(nameOf).join(' / ')
 restore.hidden=!changed;restore.textContent='Reset combo'
 solo.hidden=!isPart()||!selected;solo.textContent=single?'View combo':'Isolate part'
 variants.replaceChildren()
 variantLabel.hidden=variants.hidden=!isPart()
 document.querySelector('footer').hidden=!isPart()&&!changed
 variantLabel.textContent=isPart()?(selected?'Variants · '+nameOf(selected):'Choose a part'):'Combo parts'
 if(isPart()&&selected&&physicalMode)retail.sources(variantLabel,selected)
 const choices=isPart()?(selected?variantsOf(selected).filter(k=>!partOptions.size||window.inventory?.count(k)):[]):[]
 for(const k of choices){
  let b=document.createElement('button');b.title=types[type(k)]+' · '+k
  if(!physicalMode)b.textContent=isPart()?k.split('_').slice(-2).map(Number).join('.'):types[type(k)]
  if(physicalMode){
   const item=retail.entries.get(k)
   b.setAttribute('aria-label',item.color)
   b.setAttribute('aria-pressed',String(k===selected))
   b.title=item.color+' · '+item.releases.join(' / ')
   b.style.setProperty('--swatch','#'+item.hex)
   const core=finishProfiles[k]?.core
   if(core)b.style.setProperty('--swatch','radial-gradient(circle, #'+core+' 42%, #'+item.hex+' 46%)')
   b.className='physicalColor'
   const preview=thumb([k],true)
   preview.addEventListener('load',()=>b.classList.add('loaded'))
   b.append(preview);window.workspace?.hover(b,k)
  }
  b.style.cssText+=';width:auto;padding:0 10px;border-radius:14px;font-size:12px'
  b.classList.toggle('on',isPart()&&k===selected)
  b.onclick=()=>{if(isPart())swap(k);else{line='All';switchTab('parts');category.value=type(k);menu()}}
  if(!physicalMode&&mobileLayout.matches){
   const code=b.textContent
   const img=thumb([k],false)
   observer.unobserve(img)
   img.loading='lazy';loadThumb(img)
   b.setAttribute('aria-label','Variant '+code)
   b.prepend(img)
  }
  variants.append(b)
  if(physicalMode&&k===selected)requestAnimationFrame(()=>{if(b.isConnected)b.scrollIntoView({block:"nearest",inline:"nearest"})})
 }
 const marker=list.querySelector('button.on')
 for(const b of list.children)b.classList.toggle('on',isPart()?!!selected&&b.dataset.k===base(selected):!editing&&!changed&&b.dataset.k===initial[1])
 const marked=list.querySelector('button.on')
 if(marker&&marked&&marker!==marked&&!motion.matches&&typeof KeyframeEffect!=='undefined'&&'pseudoElement' in KeyframeEffect.prototype){
  const dy=marker.offsetTop-marked.offsetTop
  if(Math.abs(dy)<list.clientHeight)marked.animate([{transform:'translateY('+dy+'px)'},{transform:'translateY(0)'}],{pseudoElement:'::before',duration:260,easing:'cubic-bezier(.2,.75,.3,1)'})
 }
 if(physicalMode)retail.comboProducts()
 window.deckView?.sync()
 window.inventory?.refresh();window.workspace?.record()
 fitHeading()
 if(previous!==id){softEntry(document.querySelector('.caption'));if(x!==undefined)draw()}
}
function partsWith(k,combo){
 const t=type(k),i=combo.findIndex(a=>type(a)===t)
 const integrated=b=>['BT_Tr','BT_Op'].includes(base(b))
 const donor=sets.find(s=>s[2].includes(k))||sets.find(s=>s[2].some(b=>base(b)===base(k)))
 if(i<0){
  if(t==='RA'){
   if(['BD_68','BD_69','BD_71','BD_72'].includes(base(get(combo,'BD')||'')))combo=[fallbackParts[0],get(combo,'BT')]
   if(!get(combo,'RA'))combo.splice(-1,0,k)
   if(integrated(get(combo,'BT')))combo[combo.length-1]=fallbackParts.at(-1)
  }else{
   const top=donor?donor[2]:sets.find(s=>get(s[2],t))[2]
   combo=[...top.filter(b=>!['RA','BT'].includes(type(b))),...combo.filter(b=>['RA','BT'].includes(type(b)))]
  }
 }
 combo[combo.findIndex(b=>type(b)===t)]=k
 if(t==='BT'&&integrated(k)||t==='BD'&&['BD_68','BD_69','BD_71','BD_72'].includes(base(k)))combo=combo.filter(b=>type(b)!=='RA')
 if(!get(combo,'RA')&&!integrated(get(combo,'BT'))&&!['BD_68','BD_69','BD_71','BD_72'].includes(base(get(combo,'BD')||'')))combo.splice(-1,0,get(initial[2],'RA')||fallbackParts[1])
 return combo
}
function swap(k){
 const old=get(combo,type(k))
 combo=partsWith(k,combo.slice())
 if(old!==k&&typeof webRenderer!=='undefined')webRenderer.fitPart(old,k)
 show()
}
function menu(){
 const part=isPart(),q=norm(search.value)
 seriesBar.hidden=part
 const filters=configureFilters(part?category.value:'library')
 search.placeholder=part?'Search parts':'Search Beyblades'
 markLine()
 picker.hidden=!part
 picker.setAttribute('aria-label','Part type, '+types[category.value])
 if(!part)closeParts()

 observer.disconnect();queue.clear();list.replaceChildren();softEntry(list)
 let rows=[]
 if(part){
  for(const key of new Set(ids.filter(k=>type(k)===category.value).map(base))){
   const family=bladeLines[key]||(['BT','RA'].includes(key.split('_')[0])?'':'CX')
   
   const all=variantsOf(key+'_00_0').filter(k=>!partOptions.size||window.inventory?.count(k))
   if(!all.length)continue
   const value=category.value==='BD'?family:category.value==='RA'?names[key].split('-').at(-1):category.value==='BT'?bitTypes.get(key.slice(3)):all.length<=3?'1–3':all.length<=6?'4–6':all.length<=9?'7–9':'10+'
   if(filters.size&&!filters.has(value))continue
   if(category.value==='RA'&&ratchetNumbers.size&&!ratchetNumbers.has(names[key].split('-')[0]))continue
   const target=all.find(i=>norm(i)===q)||(physicalMode&&q&&all.find(i=>q.includes(norm(retail.entries.get(i).color))))||[...combo,...initial[2]].find(i=>all.includes(i))||all[0]
   rows.push([names[key],short(target)+' · '+all.length+(physicalMode?' color':' variant')+(all.length===1?'':'s'),key,()=>{search.blur();category.value=type(target);swap(target)},[...all.map(k=>physicalMode?k+' '+retail.entries.get(k).color+' '+retail.entries.get(k).releases.join(' '):k),
    ...(physicalMode&&category.value==='BD'?sets.filter(s=>base(s[2][0])===key).flatMap(s=>[...(data.regionalNames[title(s[2])]||[]),...data.products[s[1]].map(product=>retail.keywords(product,s[2]))]):[])].join(' '),[target]])
  }
 }else for(const s of sets){
  const a=s[2]
  const family=bladeLines[base(a[0])]||'CX'
  if(!inLine(family)||(chosenTypes.size&&!chosenTypes.has(bitType(a))))continue
  const products=physicalMode?(data.products[s[1]]||[]).map(retail.brand):[]
  rows.push([title(a),family+' · '+spec(a)+' · '+(products.join(' / ')||bitType(a)),s[1],()=>{search.blur();if(!swipingVariant)setSheet(false);window.stickers?.load();window.paintStudio?.load();editing=null;initial=s;combo=a.slice();isolated=false;show();draw();window.inventory?.onSelected()},[...(data.regionalNames?.[title(a)]||[]),...a.map(nameOf),names[base(a[0])],...products,...products.map(product=>retail.keywords(product,a)),physicalMode?retail.entries.get(a[0])?.color:'',a[0]==='BD_54_real_Orange'?'Yellow':''].join(' '),a])
 }
 if(!part&&physicalMode)for(const photo of data.photos){
  const kind=bitTypes.get(photo.bit)||''
  if(!inLine(photo.family)||(chosenTypes.size&&!chosenTypes.has(kind)))continue
  const label=photo.name+(photo.variant?' · '+photo.variant:'')
  const sub=[photo.ratchet+photo.bit,photo.brand,photo.product.split(' ')[0],'Photo'].join(' · ')
  rows.push([label,sub,photo.key,()=>{search.blur();retail.photo(photo)},[...Object.entries(data.regionalNames||{}).filter(([n,list])=>n===photo.name||list.includes(photo.name)).flatMap(([n,list])=>[n,...list]),photo.product,...(photo.otherProducts||[]),photo.also,photo.also?'Takara Tomy':'',kind,photo.family,...photo.parts.flat()].join(' '),[],photo])
 }
 const words=search.value.trim().split(/\s+/).map(norm).filter(Boolean)
 rows=rows.filter(([label,sub,key,,details,pieces,photo])=>{
  if(!part&&libraryOptions.size){
   const has=k=>libraryOptions.has(k)
   if(photo&&(has('3D only')||has('Owned')||has('Buildable')))return false
   if(has('Owned')&&!pieces.every(k=>window.inventory?.count(k)))return false
   if(has('Buildable')&&!pieces.every(k=>variantsOf(k).some(i=>window.inventory?.count(i))))return false
   const makers=photo?[photo.brand,photo.also?'Takara Tomy':'']:(data.products[key]||[]).map(retail.brand)
   if(['Hasbro','Takara Tomy'].some(has)&&!makers.some(m=>['Hasbro','Takara Tomy'].some(x=>has(x)&&m.startsWith(x))))return false
  }
  if(!words.length)return true
  const owner=bladerByBlade.get(base(pieces[0]||""))?.name||''
  const index=norm([label,part?'':spec(pieces),sub,details,key,owner,...pieces,...(physicalMode?pieces.flatMap(k=>[nameOf(k),short(k),retail.entries.get(k)?.color]):[])].join(' '))
  return words.every(word=>index.includes(word))
 }).sort((a,b)=>Number(norm(b[0]).startsWith(q))-Number(norm(a[0]).startsWith(q))||a[0].localeCompare(b[0],'en',{numeric:true})||Number(!a[5][0]?.includes('_00_'))-Number(!b[5][0]?.includes('_00_')))
 if(!part&&physicalMode){
  const groups=new Map()
  for(const r of rows){
   const name=r[6]?.name||r[0]
   if(!groups.has(name))groups.set(name,[])
   groups.get(name).push(r)
  }
  if(groups.get(variantGroup)?.length>1){
   rows=groups.get(variantGroup)
  }else{
   variantGroup=''
   rows=[...groups].map(([name,items])=>{
    if(items.length===1)return items[0]
    const r=(items.find(a=>a[2]===initial[1])||items.find(a=>!a[6])||items[0]).slice()
    r[7]=items.filter(item=>item[2]!==r[2]).slice(0,3)
    r[0]=name;r[1]=items.length+' variants';r[3]=()=>{groupScroll=list.scrollTop;variantGroup=name;menu()}
    return r
   })
  }
 }
 const back=document.getElementById('back')
 back.hidden=!part&&!variantGroup
 back.title='Back to Library';back.setAttribute('aria-label',back.title)
 const heading=document.querySelector('.partHeading h2')
 const headingText=part?types[category.value]:variantGroup?'Variants':'Library'
 if(heading.textContent!==headingText){heading.textContent=headingText;softEntry(heading)}
 for(const [label,sub,key,click,_,pieces,photo,samples] of rows){
  let b=document.createElement('button'),info=document.createElement('span')
  if(!part&&sub.endsWith(' variants'))b.dataset.group='true'
  b.dataset.k=key;b.title=part?label:label+' · '+sub;const txt=document.createElement('b');txt.textContent=label;info.textContent=sub;b.append(photo?retail.picture(photo):thumb(pieces),txt,info);b.onclick=click;list.append(b)
  if(samples){
   const strip=document.createElement('i')
   strip.className='variantSamples';strip.setAttribute('aria-hidden','true')
   for(const item of samples){
    const image=item[6]?retail.picture(item[6]):thumb(item[5])
    image.title=item[1]
    strip.append(image)
   }
   info.prepend(strip)
  }
  if(part)window.workspace?.hover(b,pieces[0])
  else if(!b.dataset.group){
   b.dataset.format=photo?'Photo':'3D'
   info.textContent=sub.replace(/ · Photo$/,'')
   info.title=info.textContent
   b.setAttribute('aria-label',label+' · '+info.textContent+' · '+b.dataset.format)
  }
  if(!part&&!photo&&!b.dataset.group&&physicalMode){
   b.oncontextmenu=e=>{e.preventDefault();window.inventory?.choose(pieces)}
   b.title+=' · Right-click to add to Inventory'
  }
 }

 if(!rows.length){
  const clear=document.createElement('button')
  clear.className='clearResults';clear.textContent='No matches · Clear filters'
  clear.onclick=()=>{search.value='';line='All';document.getElementById('clearTypes').click()}
  list.append(clear)
 }
 if(part)window.workspace?.recentParts()
 list.scrollTop=0;show();if(!list.querySelector(".recentStrip"))reveal()
}
function switchTab(t){
 if(t==='Game'&&isPart()&&window.workspace?.back())return
 variantGroup='';group=t;if(t==='parts'){category.value=line==='CX'?'LC':'BD'}search.value='';isolated=false;menu()}
document.getElementById('back').onclick=()=>{
 if(isPart()||!variantGroup)return switchTab('Game')
 const opened=variantGroup
 variantGroup='';menu();list.scrollTop=groupScroll
 const original=[...list.children].find(b=>b.dataset.group&&b.querySelector('b')?.textContent===opened)
 original?.focus({preventScroll:true})
}
category.onchange=()=>{line='All';search.value='';isolated=false;menu()}
search.oninput=()=>{cancelAnimationFrame(searchFrame);searchFrame=requestAnimationFrame(menu)}
let searchFrame
search.addEventListener('input',()=>variantGroup='',true)
search.onkeydown=e=>{if(e.key==='Enter')list.querySelector('button')?.click()}
restore.onclick=()=>{window.stickers?.load();window.paintStudio?.load();editing=null;combo=initial[2].slice();isolated=false;show();draw()}
solo.onclick=()=>{isolated=!isolated;show()}

model.onwheel=e=>{e.preventDefault();zoom(Math.exp(-e.deltaY*.001))}
const theme=document.querySelector('#theme')




// Swipes belong to the variant list, never the 3D camera.
let variantTouch,swipingVariant=false
list.addEventListener('pointerdown',e=>{
 variantTouch=e.isPrimary&&e.pointerType==='touch'&&variantGroup&&!isPart()?e:null
})
list.addEventListener('pointercancel',()=>{variantTouch=null})
list.addEventListener('pointerup',e=>{
 const start=variantTouch
 variantTouch=null
 if(!start||start.pointerId!==e.pointerId||!variantGroup||isPart())return
 const dx=e.clientX-start.clientX
 if(Math.abs(dx)<52||Math.abs(dx)<2*Math.abs(e.clientY-start.clientY))return
 const rows=[...list.querySelectorAll('button[data-format="3D"]')]
 if(!rows.length)return
 const active=rows.findIndex(b=>b.dataset.k===initial[1])
 const next=rows[active<0?0:(active+(dx<0?1:-1)+rows.length)%rows.length]
 const block=ev=>{if(ev.isTrusted){ev.preventDefault();ev.stopImmediatePropagation()}}
 list.addEventListener('click',block,true)
 setTimeout(()=>list.removeEventListener('click',block,true),300)
 swipingVariant=true
 try{next.click()}finally{swipingVariant=false}
 next.scrollIntoView({block:'nearest',behavior:motion.matches?'instant':'smooth'})
})
