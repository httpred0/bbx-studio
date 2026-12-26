// Box look: builds the retail box around the shared studio.
// It only reads what the app already shows, so no behaviour lives here, but for the charm beside the logo.
;(()=>{
 const analysis=document.querySelector('.deckHint button:not([aria-pressed])')
 analysis?.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 19V9m6 10V4m6 15v-6m5 6H3"/></svg>')
 const root=document.documentElement,get=id=>document.getElementById(id)
 // Reuse the actual filter controls, so selections survive rotation and editing.
 const options=get('typeOptions'),toggle=get('typeToggle')
 const filterHome=document.createComment('filters')
 options.before(filterHome)
 // A tap leaves :hover on whatever was tapped until something else is, so on a touch screen a button would stay washed
 // grey, and the handle of a sheet with it. While the page is being used by touch the root is marked, and the build has
 // written every :hover of these stylesheets so that it holds only where the root is not (build-web.mjs).
 const touched=on=>document.documentElement.classList.toggle('touch',on)
 if(matchMedia('(hover:none)').matches)touched(true)
 addEventListener('touchstart',()=>touched(true),{capture:true,passive:true})
 addEventListener('pointermove',e=>{if(e.pointerType==='mouse'&&document.documentElement.classList.contains('touch'))touched(false)},{capture:true,passive:true})
 // First visit on a phone: one line under the Bey says what answers to a finger. Shown once the box is open, gone at the
 // first touch of the Bey or of a part, and not shown again.
 try{
  if(!localStorage.getItem('bbx.coach')){
   const main=document.querySelector('main'),coach=document.createElement('div')
   coach.id='coach';coach.setAttribute('role','status');coach.textContent='Drag the Bey to turn it · Tap a part to change it'
   main.append(coach)
   const show=()=>{if(!document.querySelector('.lid'))coach.classList.add('on');else setTimeout(show,400)}
   setTimeout(show,1200)
   const done=e=>{if(!e.target.closest?.('#model,#loadout'))return;coach.classList.remove('on');try{localStorage.setItem('bbx.coach','1')}catch{};removeEventListener('pointerdown',done,true);setTimeout(()=>coach.remove(),400)}
   addEventListener('pointerdown',done,true)
  }
 }catch{}
 const filters=document.createElement('dialog')
 filters.className='productSheet phoneFilters'
 filters.setAttribute('aria-label','Filters')
 filters.innerHTML='<button aria-label="Close"></button><h2>Filters</h2><button class="showMatches">Show results</button>'
 document.body.append(filters)
 const results=filters.querySelector('.showMatches')
 function refreshMatches(){
  const count=get('list').querySelectorAll(':scope > button:not(.clearResults)').length
  results.textContent=count?'Show '+count+(count===1?' result':' results'):'Back to results'
 }
 const matchWatch=new MutationObserver(refreshMatches)
 function releaseFilters(){
  if(filters.open||options.parentNode!==filters)return
  options.hidden=true;filterHome.after(options)
 }
 filters.addEventListener('close',()=>{
  if(filters.open)return
  matchWatch.disconnect()
  toggle.setAttribute('aria-expanded','false')
  setTimeout(releaseFilters,200)
 })
 filters.onclick=e=>{
  if(e.target===results||e.target.closest('button[aria-label=Close]')||e.target===filters&&e.clientY<filters.getBoundingClientRect().top)filters.close()
 }
 mobileLayout.addEventListener('change',()=>{
  if(filters.open)filters.close()
  releaseFilters()
  if(mobileLayout.matches&&!options.hidden)filterPanel(false)
 })
 window.phoneFilters=open=>{
  if(!mobileLayout.matches)return false
  if(open){
   results.before(options)
   options.hidden=false;options.inert=false
   refreshMatches()
   matchWatch.observe(get('list'),{childList:true})
   filters.showModal()
  }else if(filters.open)filters.close()
  else if(options.parentNode!==filters)options.hidden=true
  return true
 }
 // Wording exactly as printed in Japanese on the official boxes.
 const kana={Blade:'ブレード',Ratchet:'ラチェット',Bit:'ビット','Lock Chip':'ロックチップ','Main Blade':'メインブレード','Metal Blade':'メタルブレード','Over Blade':'オーバーブレード','Assist Blade':'アシストブレード'}
 const lineName={BX:'ベーシックライン',UX:'ユニークライン',CX:'カスタムライン'}
 // The names as Takara Tomy writes them, each one read on its official product page (beyblade.takaratomy.co.jp, December 2026).
 // The few names no official page spells out are in a table of their own further down, written by sound.
 const jaBlade={'Aero Pegasus':'エアロペガサス','Bear Scratch':'ベアスクラッチ','Black Shell':'ブラックシェル','Bullet Griffon':'バレットグリフォン','Clock Mirage':'クロックミラージュ','Cobalt Dragoon':'コバルトドラグーン','Cobalt Drake':'コバルトドレイク','Crimson Garuda':'クリムゾンガルーダ','Draciel Shield':'ドラシエルシールド','Dragoon Storm':'ドラグーンストーム','Dran Buster':'ドランバスター','Dran Dagger':'ドランダガー','Dran Strike':'ドランストライク','Dran Sword':'ドランソード','Dranzer Spiral':'ドランザースパイラル','Driger Slash':'ドライガースラッシュ','Ghost Circle':'ゴーストサークル','Glory Valkyrie':'グローリーワルキューレ','Goat Tackle':'ゴートタックル','Golem Rock':'ゴーレムロック','Heavens Ring':'ヘブンズリング','Hells Chain':'ヘルズチェイン','Hells Hammer':'ヘルズハンマー','Hells Nether':'ヘルズネザー','Hells Scythe':'ヘルズサイズ','Impact Drake':'インパクトドレイク','Knight Lance':'ナイトランス','Knight Mail':'ナイトメイル','Knight Shield':'ナイトシールド','Leon Claw':'レオンクロー','Leon Crest':'レオンクレスト','Lightning L-Drago Rapid Hit':'ライトニングエルドラゴ','Lightning L-Drago Upper':'ライトニングエルドラゴ','Mammoth Tusk':'マンモスタスク','Meteor Dragoon':'メテオドラグーン','Mummy Curse':'マミーカース','Phoenix Rudder':'フェニックスラダー','Phoenix Wing':'フェニックスウイング','Ptera Swing':'プテラスイング','Rhino Horn':'ライノホーン','Rock Leone':'ロックレオーネ','Samurai Calibur':'サムライカリバー','Samurai Saber':'サムライセイバー','Scorpio Spear':'スコーピオスピア','Shark Edge':'シャークエッジ','Shark Gill':'シャークギル','Shark Scale':'シャークスケイル','Shelter Drake':'シェルタードレイク','Shinobi Shadow':'シノビシャドウ','Silver Wolf':'シルバーウルフ','Sphinx Cowl':'スフィンクスカウル','Storm Pegasis':'ストームペガシス','Storm Sprigan':'ストームスプリガン','Tricera Press':'トリケラプレス','Tyranno Beat':'ティラノビート','Tyranno Roar':'ティラノロア','Unicorn Sting':'ユニコーンスティング','Vice Tiger':'ヴァイスタイガー','Victory Valkyrie':'ビクトリーヴァルキリー','Viper Tail':'ヴァイパーテイル','Whale Wave':'ホエールウェーブ','Wizard Arrow':'ウィザードアロー','Wizard Rod':'ウィザードロッド','Wyvern Gale':'ワイバーンゲイル','Wyvern Hover':'ワイバーンホバー','Xeno Xcalibur':'ゼノエクスカリバー'}
 const jaChip={Bahamut:'バハムート',Brachio:'ブラキオ',Cerberus:'ケルベロス',Drake:'ドレイク',Dran:'ドラン',Emperor:'エンペラー',Fox:'フォックス',Hells:'ヘルズ',Knight:'ナイト',Pegasus:'ペガサス',Perseus:'ペルセウス',Phoenix:'フェニックス',Ragna:'ラグナ',Rhino:'ライノ',Sol:'ソル',Unicorn:'ユニコーン',Valkyrie:'ワルキューレ',Whale:'ホエール',Wizard:'ウィザード',Wolf:'ウルフ'}
 const jaMain={Arc:'アーク',Blast:'ブラスト',Brave:'ブレイブ',Brush:'ブラッシュ',Dark:'ダーク',Eclipse:'エクリプス',Flame:'フレイム',Flare:'フレア',Hunt:'ハント',Might:'マイト',Reaper:'リーパー',Volt:'ボルト',Blitz:'ブリッツ',Delta:'デルタ',Fortress:'フォートレス',Rage:'レイジ',Whip:'ウィップ'}
 const jaWhole={'Bucks Antlers':'バックスアントラーズ','Kraken Wriggle':'クラーケンリグル','Hornet Fort':'ホーネットフォート'}
 // Phonetic fallbacks for regional products and custom chip/blade combinations.
 Object.assign(jaChip,{Leon:'レオン',Kraken:'クラーケン',Bucks:'バックス',Hornet:'ホーネット',Kid:'キッド',Tiga:'ティガ',AFC:'エーエフシー',NFC:'エヌエフシー',EVA:'エヴァ'})
 Object.assign(jaMain,{Fang:'ファング',Wriggle:'リグル',Antlers:'アントラーズ',Fort:'フォート'})
 const phonetic={
  "Shinobi Knife": "シノビナイフ",
  "Samurai Steel": "サムライスチール",
  "Orochi Cluster": "オロチクラスター",
  "Bison Valor": "バイソンヴァラー",
  "Croc Crunch": "クロッククランチ",
  "Spinosaurus": "スピノサウルス",
  "Quetzalcoatlus": "ケツァルコアトルス",
  "The Mandalorian": "マンダロリアン",
  "Moff Gideon": "モフ・ギデオン",
  "Yell Kong": "エールコング",
  "Iron Man": "アイアンマン",
  "Thanos": "サノス",
  "Spider-Man": "スパイダーマン",
  "Venom": "ヴェノム",
  "Luke Skywalker": "ルーク・スカイウォーカー",
  "Darth Vader": "ダース・ベイダー",
  "Optimus Primal": "オプティマスプライマル",
  "Starscream": "スタースクリーム",
  "Optimus Prime": "オプティマスプライム",
  "Megatron": "メガトロン",
  "Captain America": "キャプテン・アメリカ",
  "Red Hulk": "レッドハルク",
  "Miles Morales": "マイルス・モラレス",
  "Green Goblin": "グリーンゴブリン",
  "Bumblebee": "バンブルビー",
  "Shockwave": "ショックウェーブ",
  "Obi-Wan Kenobi": "オビ＝ワン・ケノービ",
  "General Grievous": "グリーヴァス将軍",
  "Chewbacca": "チューバッカ",
  "Stormtrooper": "ストームトルーパー",
  "Gust Bat": "ガストバット",
  "Stun Medusa": "スタンメデューサ",
  "Hurricane Enlil IS": "ハリケーンエンリルIS",
  "Hack Viking": "ハックバイキング",
  "Clamp Crab": "クランプクラブ",
  "Grogu": "グローグー",
  "Snowtrooper": "スノートルーパー",
  "Mister Fantastic": "ミスター・ファンタスティック",
  "Doctor Doom": "ドクター・ドゥーム",
  "Hulk": "ハルク",
  "Ridge Triceratops": "リッジトリケラトプス",
  "Shatter Horus": "シャッターホルス",
  "Glare Cyclops": "グレアサイクロプス",
  "Luster Dragoon": "ラスタードラグーン",
  "Sieg Superion": "ジークスペリオン",
  "Croco Tread": "クロコトレッド",
  "Phoenix Force WH": "フェニックスフォースWH",
  "Horus Shatter": "ホルスシャッター",
  "T. Rex": "ティラノサウルス",
  "Mosasaurus": "モササウルス",
  "Cutter Shinobi": "カッターシノビ",
  "Rampart Aegis": "ランパートイージス",
  "Vanish Lucifer": "ヴァニッシュルシファー",
  "Seize Jaguar": "シーズジャガー"
}
 // Phoenix Feather: Takara Tomy CX-20 manual.
 jaBlade['Phoenix Feather']='フェニックスフェザー'
 const jaName=t=>{
  if(jaWhole[t]||jaBlade[t])return jaWhole[t]||jaBlade[t]
  const cut=t.indexOf(' '),chip=jaChip[t.slice(0,cut)],blade=jaMain[t.slice(cut+1)]
  return cut>0&&chip&&blade?chip+blade:phonetic[t]||''
 }
 window.boxJapaneseName=jaName
 const esc=t=>t.replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')
 const el=(tag,cls,html='')=>{const e=document.createElement(tag);e.className=cls;e.setAttribute('aria-hidden','true');e.innerHTML=html;return e}
 const shown=e=>e&&e.checkVisibility({visibilityProperty:true,opacityProperty:true})&&e.getBoundingClientRect().height>0

 // Every print below comes from one fixed sequence, so the box never changes between visits.
 let seed=7
 const rand=()=>(seed=seed*16807%2147483647)/2147483647
 const n1=v=>v.toFixed(1)

 // Speed lines in the Bey's own colour. They only show while it spins.
 const streaks=Array.from({length:22},(_,i)=>{
  const y=-120+240*rand(),x=-60+200*rand(),len=180+330*rand(),w=1.2+(i%5?4:11)*rand()
  return `<path class="s${i%3}" opacity="${(.45+.55*rand()).toFixed(2)}" d="M${x|0} ${n1(y-w)}l${len|0} ${n1(w)}l${-len|0} ${n1(w)}z"/>`
 }).join('')
 get('scene')?.prepend(el('div','trail',`<svg viewBox="-500 -400 1000 800"><g transform="rotate(-15)">${streaks}</g></svg>`))

 // The speed field printed on the face of the box, drawn as on the real ones: fine streaks at the angle of the band, swept
 // behind the Bey and fraying out on both sides of it. No streak hangs from an edge of the sheet: each one is a needle with
 // a point at both ends, so the field reads as one pass of a dry brush, and no end is ever cut off, blunt or faded.
 // Tones, painted in this order: 0 neutral, 1 the Bey's colour, 2 its tint, 3 its shade, 4 ink, 5 bare paper (the slits a
 // dry brush leaves in its own stroke).
 const COS=Math.cos(Math.PI/12),SIN=Math.sin(Math.PI/12)
 // The field is printed in three planes, one over the other: far (tones 6 to 9), the stroke itself (0 to 5), near (10 to 12).
 const TONES=[6,7,8,9,0,1,2,3,4,5,10,11,12]
 // The field is composed once, in its own units (one is a pixel on the smallest stage): u runs along the band from the Bey,
 // towards the lower left; w runs across it, away from the band. Printing only places the composition on the sheet and trims it.
 const sweep=(()=>{
  seed=23
  const over=[],under=[]
  // A slow, uneven rise and fall, so that the end of a stroke is a few splinters of different lengths and not a comb.
  const drift=span=>{const k=[rand(),rand()];return y=>{const i=Math.floor(y/span),f=y/span-i;while(k.length<i+2)k.push(rand());return k[i]+(k[i+1]-k[i])*f*f*(3-2*f)}}
  // A stroke is a sheaf of fine lanes, like the bristles of a brush: each has its own width, tone, reach and points. It is
  // fullest at c across its width and thins out to its edges. w, T: where it lies and how thick; L, Rr: its reach to the left and right.
  // fine: the share of hair-thin lanes (the rest are broader, and the stroke reads as more solid). grain, slit, dust: how
  // much it is lined with its own lighter and darker tones, split by bare paper, and broken up where the brush ran dry.
  const stroke=(list,k,w,T,L,Rr,{c=.5,fall=.5,mix={},bare=.06,at=0,rag=.34,slit=1,fine=.5,grain=0,dust=0}={})=>{
   const hair=(tone,y,wd,from,to)=>list.push({k:tone,w0:y,w1:y+wd,r:from,l:to,tr:(to-from)*.44,tl:(to-from)*.44,pr:.5,pl:.5,qr:rand(),ql:rand(),f:[]})
   const left=drift(24+22*rand()),right=drift(24+22*rand())
   for(let y=0;y<T-.5;){
    const r=rand(),wd=Math.min(r<fine?1.1+1.9*rand():r<fine+(1-fine)*.64?3.2+3.8*rand():7+5*rand(),T-y)
    const body=1-fall*Math.pow(Math.abs((y+wd/2)/T-c)/Math.max(c,1-c),1.5)
    let l=L*body*(.74+.28*left(y)+.16*(rand()-.5)),rr=Rr*body*(.74+.28*right(y)+.16*(rand()-.5))
    // now and then a single fine bristle runs on well past its neighbours
    const odd=rand(),more=1.16+.46*rand()
    if(wd<3.2){if(odd<.1)l*=more;else if(odd>.9)rr*=more}
    let tone=k,q=rand()
    const skip=wd<3.2&&rand()<bare
    if(wd<7)for(const m in mix)if((q-=mix[m])<0){tone=+m;break}
    const lane={k:tone,w0:w+y,w1:w+y+wd,r:at-rr,l:at+l,tr:wd*(8+14*rand()),tl:wd*(8+14*rand()),pr:rand(),pl:rand(),qr:rand(),ql:rand(),f:[]}
    // where the brush runs dry, a sliver or two of the same streak carries on past its point
    for(const side of [0,1]){
     const dry=rand()<rag,two=rand()<.4
     for(let i=0,gap=0;i<(dry?two?2:1:0);i++){gap+=6+20*rand();const len=18+46*rand();lane.f.push([side,gap,len,.9+1.1*rand()]);gap+=len}
    }
    if(!skip)list.push(lane)
    y+=wd
   }
   // hairlines of its lighter and darker tone, drawn through the stroke along its whole length
   for(let n=Math.round(T*grain/4.5);n-->0;){
    const y=w+T*(.04+.92*rand()),len=120+300*rand(),mid=at+(L-Rr)/2+(L+Rr)*.84*(rand()-.5)
    hair(rand()<.6?2:3,y,.7+1*rand(),mid-len/2,mid+len/2)
   }
   // bare paper showing through the stroke in fine lines, mostly towards its ends
   for(let n=Math.round(T*slit/5.5);n-->0;){
    const y=w+T*rand(),side=rand()<.5?-1:1,len=70+210*rand(),mid=at+side*(side<0?Rr:L)*(.42+.56*rand())
    hair(5,y,.8+1*rand(),mid-len/2,mid+len/2)
   }
   // and in short dashes, one after another on the same line, where the brush ran dry before its end
   for(let n=Math.round(T*dust/13);n-->0;){
    const y=w+T*rand(),wd=.7+.9*rand(),side=rand()<.5?-1:1
    for(let i=2+Math.floor(3*rand()),x=at+side*(side<0?Rr:L)*(.5+.26*rand());i-->0;){
     const len=16+30*rand()
     hair(5,y,wd,Math.min(x,x+side*len),Math.max(x,x+side*len))
     x+=side*(len+5+15*rand())
    }
   }
  }
  // Needles are fine streaks on their own, pointed over most of their length; they come in twos and threes, never evenly spaced.
  const needles=(list,k,w,n,r,l)=>{
   for(let i=0,y=w;i<n;i++){
    const wd=1.1+1.5*rand(),a=r+(l-r)*.16*rand()*(i?1:0),b=l-(l-r)*.2*rand()*(i?1:0)
    list.push({k,w0:y,w1:y+wd,r:a,l:b,tr:(b-a)*(.3+.16*rand()),tl:(b-a)*(.3+.16*rand()),pr:rand(),pl:rand(),qr:rand(),ql:rand(),f:[]})
    y+=wd+2.2+4.4*rand()
   }
  }
  // Above the band: the body of the stroke rests on it, behind the Bey; a second, lighter pass lies over it with clear
  // paper between the two, and the neutral passes fill in around them. The Bey's colour takes about a tenth of the sheet.
  stroke(over,0,5,36,372,540,{c:.5,fall:.3,rag:.2,slit:.5,fine:.7,bare:.34})
  stroke(over,3,0,8,318,384,{c:.4,fall:.4,mix:{1:.3},slit:.5})
  stroke(over,1,13,62,352,452,{c:.5,fall:.4,mix:{2:.15,3:.08},bare:.06,fine:.36,grain:.5,dust:1})
  stroke(over,2,100,7,284,330,{c:.5,fall:.5,bare:.2,slit:.4})
  stroke(over,1,122,20,320,284,{c:.25,fall:.55,mix:{2:.22,3:.06},at:30,grain:.4,dust:.8})
  stroke(over,0,148,40,356,440,{c:.3,fall:.5,rag:.2,slit:.5,fine:.7,bare:.34})
  stroke(over,2,204,9,250,10,{c:.5,fall:.5,at:60,slit:.3})
  needles(over,1,82,2,-310,322);needles(over,4,92,1,-486,344);needles(over,3,181,3,-96,276);needles(over,4,197,1,-150,310)
  needles(over,1,230,2,40,300);needles(over,4,245,1,70,282);needles(over,2,164,2,-336,-30)
  // Under the band: the stroke shows again, off to the right, with a hair of ink close under the band as on the box.
  stroke(under,1,8,17,176,470,{c:.35,fall:.5,mix:{2:.2,3:.12},at:-150,fine:.4,grain:.4,dust:.8})
  stroke(under,0,34,34,124,480,{c:.5,fall:.5,at:-190,rag:.2,slit:.5,fine:.7,bare:.34})
  stroke(under,1,84,8,150,260,{c:.5,fall:.5,mix:{2:.25},at:-270})
  needles(under,4,1,2,-486,256);needles(under,3,30,1,-420,64);needles(under,2,74,2,-444,-90);needles(under,4,98,2,-452,-170)
  // The upper neutral pass carries a pass of the Bey's colour too, over the Bey's right shoulder: a little colour where the
  // field was all grey. (Composed after the rest and from a seed of its own, so that nothing else moves.)
  seed=37
  stroke(over,1,155,19,160,270,{c:.5,fall:.45,mix:{2:.2,3:.05},at:-140,fine:.34,grain:.3,dust:.6})
  // ---- The planes ----
  // The stroke above is the middle plane of the field. Behind it lies a far plane, out of focus: a few broad passes of
  // the neutral, soft and pale (6), and many hairlines, short and pale, scattered wide of the stroke and thinning out
  // away from the band (7 and 8: two strengths of the neutral; 9: a breath of the Bey's tint). In front of it lies a near
  // plane: a few long spears, crisp and dark, thick at the head and drawn out to a long tail (11 ink, 12 the Bey's
  // shade); each is trapped in a hairline of bare paper (10) where it crosses the stroke, as overprinted ink is.
  // They are composed after the stroke and from a seed of their own, so that neither changes when the other is tuned.
  seed=61
  const mist=(list,w,T,r,l)=>list.push({k:6,w0:w,w1:w+T,r,l,tr:(l-r)*(.3+.14*rand()),tl:(l-r)*(.3+.14*rand()),pr:.2+.6*rand(),pl:.2+.6*rand(),qr:rand(),ql:rand(),f:[]})
  // L, Rr: how far from the Bey their middles may lie on its left and on its right
  const haze=(list,w0,w1,n,L,Rr,long)=>{
   for(let i=0;i<n;i++){
    const y=w0+(i+rand())*(w1-w0)/n,out=(y-w0)/(w1-w0)
    const len=(long[0]+(long[1]-long[0])*Math.pow(rand(),1.6))*(1-.35*out)
    const mid=rand()<L/(L+Rr)?90+(L-90)*rand():-90-(Rr-90)*rand(),wd=1+1.5*rand()*(1-.4*out),q=rand()
    list.push({k:q<.08?9:q<.42+.3*out?8:7,w0:y,w1:y+wd,r:mid-len/2,l:mid+len/2,tr:len*(.26+.16*rand()),tl:len*(.26+.16*rand()),pr:rand(),pl:rand(),qr:rand(),ql:rand(),f:[]})
   }
  }
  mist(over,77,12,-440,120);mist(over,108,11,10,372);mist(over,214,12,-330,352);mist(over,252,13,-160,330);mist(over,281,11,-420,-40)
  mist(under,96,12,-480,-100);mist(under,122,11,-450,-180);mist(under,146,10,-400,-220)
  haze(over,2,296,88,210,440,[80,320])
  haze(under,2,152,44,0,470,[80,280])
  // head: the side its thick end points to (1 left, 0 right)
  const spear=(list,k,w,wd,r,l,head)=>{
   for(const [tone,grow] of [[10,1.3],[k,0]])
    list.push({k:tone,w0:w-grow,w1:w+wd+grow,r:r-grow*6,l:l+grow*6,tr:(l-r)*(head?.8:.12),tl:(l-r)*(head?.12:.8),cr:head?.8:.12,cl:head?.12:.8,pr:.5,pl:.5,qr:.5,ql:.5,f:[]})
  }
  spear(over,11,78,4.6,-40,376,1)
  spear(over,11,43,4,-352,70,0)
  spear(under,11,27,3.6,-352,10,0)
  // Thin the finished composition once, so resizing never reshuffles the ink.
  // Keep paper cutouts and the paired outlines of the three accent strokes.
  const thin=lanes=>lanes.filter(({k})=>k===5||k>=10||rand()>=.30)
  const field={over:thin(over),under:thin(under)}
  // Deepen every sixth tinted stroke without changing the seeded layout.
  for(const group of Object.values(field)){
   let tinted=0
   for(const lane of group)if(lane.k===2&&++tinted%6===3)lane.k=3
  }
  return field
 })()
 function printField(g){
  const out=TONES.map(()=>[]),{R,oy,s}=g
  const pt=(a,b)=>n1(R-a*COS+b*SIN)+' '+n1(oy+a*SIN+b*COS)
  const spike=(k,a0,a1,b0,b1,t0,t1,p0,p1)=>out[k].push('M'+pt(a0,b0+(b1-b0)*p0)+'L'+pt(a0+t0,b0)+'L'+pt(a1-t1,b0)+'L'+pt(a1,b0+(b1-b0)*p1)+'L'+pt(a1-t1,b1)+'L'+pt(a0+t0,b1)+'z')
  // Under the library sheet a streak is out of sight; one that would end right at the sheet's edge is run on under it.
  const hidden=(a,b)=>g.sheet&&R-a*COS+b*SIN>R+2
  const lay=(lane,base,dir)=>{
   let b0=base+dir*lane.w0*s,b1=base+dir*lane.w1*s
   if(b0>b1)[b0,b1]=[b1,b0]
   b1=Math.max(b1,b0+.9)+(lane.k<5?.5:0)
   const b=(b0+b1)/2
   // The stretch of its own line a streak may take: under the flat top, inside the window, above the floor,
   // and clear of what stands on the sheet (the camera tools, the row of parts, the line's logo).
   const sky=-(6+b*COS)/SIN,far=(R-g.W-30+b*SIN)/COS,lo=Math.max(sky,far),hi=Math.min((R-g.left+b*SIN)/COS,(g.floor-oy-b*COS)/SIN)
   const r=g.aB+g.along(lane.r),l=g.aB+g.along(lane.l)
   let from=Math.max(r,lo),to=Math.min(l,hi),cutR=from>r&&sky>far,cutL=to<l
   for(const [x0,y0,x1,y1] of g.blocks){
    const into=Math.max((R+b*SIN-x1)/COS,(y0-oy-b*COS)/SIN),past=Math.min((R+b*SIN-x0)/COS,(y1-oy-b*COS)/SIN)
    if(into>=past||past<=from||into>=to)continue
    // it keeps the longer of the two stretches the block leaves it
    if(into-from>=to-past){to=into;cutL=true}else{from=past;cutR=true}
   }
   if(cutR&&!hidden(from,b))from+=(8+112*Math.pow(lane.qr,1.6))*s
   if(cutL)to-=(6+120*Math.pow(lane.ql,1.6))*s
   // no point comes to rest against the edge of the sheet
   if(g.sheet){
    const at=b*SIN/COS,under=at-(36+50*lane.qr)/COS
    if(from>at-34/COS&&from<at+26/COS)from=under>=lo?under:at+(26+34*lane.qr)/COS
   }
   if(to-from<(lane.k===5?14:26)*s)return
   const seen=!hidden(from,b)
   spike(lane.k,from,to,b0,b1,Math.min(lane.tr*s,(to-from)*(lane.cr||.46)),Math.min(lane.tl*s,(to-from)*(lane.cl||.46)),lane.pr,lane.pl)
   for(const [side,gap,len,thin] of lane.f){
    const wd=Math.min(Math.max(.9,thin*s),b1-b0),c=b0+(b1-b0)*(side?lane.pr:lane.pl),y=Math.min(Math.max(c-wd/2,b0),b1-wd)
    if(side?cutR||!seen:cutL)continue
    const a0=side?from-(gap+len)*s:to+gap*s,a1=a0+len*s
    if(a0<lo+4||a1>hi-4||(side&&g.sheet&&a0<b*SIN/COS+10/COS))continue
    if(g.blocks.some(([x0,y0,x1,y1])=>Math.max((R+b*SIN-x1)/COS,(y0-oy-b*COS)/SIN,a0)<Math.min((R+b*SIN-x0)/COS,(y1-oy-b*COS)/SIN,a1)))continue
    spike(lane.k,a0,a1,y,y+wd,len*s*.45,len*s*.45,.5,.5)
   }
  }
  for(const lane of sweep.over)lay(lane,g.top,-1)
  if(isFinite(g.low))for(const lane of sweep.under)lay(lane,g.low,1)
  return out.map(d=>d.join(''))
 }

 // The hang slot punched in the top of the box, in the shape every peg hook takes.
 const slot='<svg class="hole" viewBox="-1 -1 66 26"><defs><linearGradient id="slotDepth" x2="0" y2="1"><stop/><stop offset=".7"/></linearGradient></defs><path d="M7 10H19.4A13 13 0 0 1 44.6 10H57a7 7 0 0 1 0 14H7A7 7 0 0 1 7 10z"/></svg>'
 // The box: printed face, code band, line logo, the unprinted top with its hang slot, and the shadow of the library sheet.
 const box=el('div','box',`<i class="face"></i>
<div class="boxArt"><svg class="strokes"><defs>
 ${['blade','bladeTint','bladeDeep'].map((tone,i)=>`<linearGradient id="ink-${tone}" x1="0" y1="1" x2="1" y2="0" style="--tone:var(--${tone})">
 ${[0,18,43,63,82,100].map((at,j)=>`<stop offset="${at}%" style="--strength:${[[30,93,42,58,100,32],[70,42,85,45,80,30],[38,80,34,90,55,25]][i][j]}%"/>`).join('')}
 </linearGradient>`).join('')}</defs>${TONES.map(k=>`<path class="k${k}"/>`).join('')}</svg>
<div class="band"><div class="bandIn"><b class="code"></b><div class="bandName"><span></span><strong></strong></div></div></div>
</div><div class="lineLogo"><b></b><span lang="ja"></span></div>
<i class="flap"></i>
<i class="tooth"><b></b><b></b></i>
${slot}
<div class="cast"><i></i></div>`)
 document.body.prepend(box)
 const band=box.querySelector('.band'),code=band.querySelector('.code'),bandName=band.querySelector('.bandName')
 const logo=box.querySelector('.lineLogo'),note=get('note'),loadout=get('loadout'),cast=box.querySelector('.cast')

 const spin=el('span','spinSeal');spin.removeAttribute('aria-hidden')
 document.querySelector('.caption .eyebrow')?.append(spin)

 // Some Beys were also sold in another line's set, so only a product from their own line is printed.
 const official=line=>(data.products?.[initial?.[1]]||[]).join(' ').match(RegExp('\\b'+line+'-\\d\\d'))?.[0]
 // ---- The charm ----
 // A seal beside the logo, parted from it by a rule: a round face in one line, brows set like a blader's before a
 // battle. Pressing it launches the Bey that is on the box. It spins up where it stands, in its three-quarter view,
 // flies out of the box past you, then comes back down the middle of the box, still spinning, and settles as it
 // stood. One animation on the canvas is the clock: the angle the renderer draws is read off it on every frame, so the
 // flight and the spin cannot drift apart. The view stays the app's: if a drag or the app's own camera moves it while
 // the Bey is in the air, the charm lets go of the angle and only the flight plays out.
 // ---- Dialogs leave ----
 // The app removes most dialogs from the page the moment they close, which cuts their leaving short (box.css). A closed
 // dialog is kept for the length of that move, then removed as asked.
 const removeNow=Element.prototype.remove
 HTMLDialogElement.prototype.remove=function(){
  if(this.open||!this.isConnected||matchMedia('(prefers-reduced-motion:reduce)').matches)return removeNow.call(this)
  setTimeout(()=>{if(!this.open)removeNow.call(this)},200)
 }

 const charm=document.createElement('button'),charmRule=document.createElement('i')
 charm.id='beyCharm';charm.type='button';charm.title='Launch the Bey';charm.setAttribute('aria-label','Launch the Bey')
 charm.innerHTML='<svg viewBox="0 0 32 32" aria-hidden="true"><circle class="head" cx="16" cy="16" r="13.3"/><path d="M8.6 9.6L16 14.9L23.4 9.6M16 14.9V18.2"/><circle class="eye" cx="10.6" cy="16.4" r="1.6"/><circle class="eye" cx="21.4" cy="16.4" r="1.6"/><path d="M10.6 21.2q5.4 4.4 10.8 0"/></svg>'
 charmRule.className='charmRule';charmRule.setAttribute('aria-hidden','true')
 document.querySelector('header .logo')?.append(charmRule,charm)
 const FLIGHT=1800,GONE=.35,BACK=.44,WINDUP=9,TURNS=4
 let aloft=null
 charm.onclick=()=>{
  const bey=get('model'),still=matchMedia('(prefers-reduced-motion:reduce)').matches
  if(aloft||!bey||typeof draw!=='function'||typeof id==='undefined'||!id)return
  const from=y,way=typeof spinWay==='function'?spinWay():1
  // The seal spins with it: whole turns, so the face comes to rest as it was.
  if(!still)charm.firstChild.animate([{rotate:'0deg'},{rotate:way*720+'deg'}],{duration:FLIGHT,easing:'cubic-bezier(.3,0,.2,1)',composite:'add'})
  // Where the Bey is not on show (the deck has stages of its own) there is nothing to launch.
  if(!bey.offsetWidth)return
  if(still){bey.animate([{opacity:1},{opacity:0,offset:.45},{opacity:1}],{duration:560,easing:'ease'});return}
  let wrote=y,mine=true,frame=0
  aloft=bey.animate([
   {offset:0,scale:1,opacity:1,filter:'blur(0px)',easing:'cubic-bezier(.55,0,.9,.4)'},
   {offset:GONE*.72,opacity:1,easing:'ease-in'},
   {offset:GONE,scale:4.6,opacity:0,filter:'blur(7px)',easing:'steps(1,end)'},
   {offset:BACK,scale:.1,opacity:0,filter:'blur(3px)',easing:'cubic-bezier(.16,1,.3,1)'},
   {offset:BACK+.07,opacity:1},
   {offset:BACK+.2,filter:'blur(0px)'},
   {offset:1,scale:1,opacity:1,filter:'blur(0px)'}],{id:'beyFlight',duration:FLIGHT})
  root.classList.add('beyFlight')
  if(typeof viewHeld==='boolean')viewHeld=true
  const pose=()=>{
   const at=Math.min(1,Math.max(0,(Number(aloft.currentTime)||0)/FLIGHT))
   const out=Math.min(1,at/GONE),back=Math.max(0,(at-BACK)/(1-BACK))
   root.classList.toggle('beyAloft',at<(GONE+BACK)/2)
   if(y!==wrote)mine=false
   if(mine)wrote=y=from-way*(back?WINDUP+(TURNS*2*Math.PI-WINDUP)*(1-(1-back)**3):WINDUP*out**2.4)
   if(!actionFrame)speed=(back?(1-back)**2.2:Math.min(1,out*1.7)**2)/2
   draw()
  }
  const fly=()=>{pose();frame=requestAnimationFrame(fly)}
  const land=()=>{
   cancelAnimationFrame(frame)
   if(mine&&y===wrote)y=from
   if(!actionFrame)speed=0
   if(typeof viewHeld==='boolean')viewHeld=false
   root.classList.remove('beyFlight','beyAloft');aloft=null;draw()
  }
  aloft.onfinish=aloft.oncancel=land
  fly()
 }

 // A list that has moved wears the shadow of the head it runs under (the rule is in box.css).
 document.addEventListener('scroll',e=>{
  const list=e.target
  if(list.nodeType===1&&(list.id==='list'||list.id==='savedList'||list.classList.contains('invList')))list.toggleAttribute('data-scrolled',list.scrollTop>1)
 },{capture:true,passive:true})

 // ---- The second ink ----
 // The band and the rule under each part are printed in a colour chosen to go with the Bey's own:
 // the one across the colour wheel from it, steered where the plain opposite would be harsh (a violet Bey takes gold, a
 // magenta one teal). A grey Bey takes black. Only the tag of the product line keeps the line's own colour.
 // Each ink is taken as dark or as light as its lettering needs to stay readable.
 const lin=v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4
 const lum=(h,s,l)=>{s/=100;l/=100;const a=s*Math.min(l,1-l),f=n=>{const k=(n+h/30)%12;return l-a*Math.max(-1,Math.min(k-3,9-k,1))};return .2126*lin(f(0))+.7152*lin(f(8))+.0722*lin(f(4))}
 const against=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05)
 // The lightness, from "from" towards "to", at which the ink first stands "need" clear of a ground of luminance "ground".
 const toned=(h,s,from,to,ground,need)=>{let l=from;const step=to<from?-1:1;while(l!==to&&against(lum(h,s,l),ground)<need)l+=step;return l}
 // The Bey's hue, and the hue printed with it: red with cyan, orange with azure, yellow with blue, lime with violet,
 // green with purple, teal with crimson, blue with orange, indigo, violet and purple with gold, magenta and rose with teal.
 const WHEEL=[[0,188],[30,212],[60,238],[90,268],[120,295],[150,325],[180,352],[210,382],[240,396],[270,404],[296,410],[306,546],[330,548],[360,548]]
 const across=h=>{for(let i=1;i<WHEEL.length;i++){const [a,fa]=WHEEL[i-1],[b,fb]=WHEEL[i];if(h<=b)return Math.round(fa+(fb-fa)*(h-a)/(b-a))%360}return 188}
 function secondInk({weights}){
  const peak=Math.max(...weights),at=weights.indexOf(peak),set=(k,v)=>root.style.setProperty('--'+k,v)
  if(peak<=14){
   // A grey Bey: the band is inked like the rest of the lettering.
   set('beyBand','var(--ink)');set('onBeyBand','var(--paper)')
   return
  }
  // The Bey's hue is read between the bins: the peak and its two neighbours, by weight.
  const side=k=>weights[(at+k+36)%36],own=(at*10+10*(side(1)-side(-1))/(side(-1)+side(0)+side(1))+360)%360
  const hue=across(own),sat=82
  // White lettering where the ink can carry it at a lively strength; black on the inks that cannot (yellow, lime).
  let l=toned(hue,sat,48,37,1,3),on='#fff'
  if(against(lum(hue,sat,l),1)<3){l=52;on='#0c0d10'}
  set('beyBand',`hsl(${hue} ${sat}% ${l}%)`);set('onBeyBand',on)
 }
 document.addEventListener('paintsample',e=>secondInk(e.detail))
 if(typeof paintSample==='object'&&paintSample)secondInk(paintSample)

 const put=(node,text)=>{if(node.textContent!==text)node.textContent=text}
 function print(){
  const line=get('family').textContent.trim()||'CX'
  root.dataset.line=line
  // The band reads like the one on the box: the product code, then the name in Latin letters over the name and the build.
  // A single part shown on its own keeps the build alone on the large line.
  const name=get('titleId').textContent.trim(),build=get('specification').textContent.trim()
  // A new name is set line by line (box.css, "Touch"), in step with the Bey that arrives.
  if(name&&name!==root.dataset.named){
   if(root.dataset.named){root.classList.remove('renamed');void root.offsetWidth;root.classList.add('renamed');clearTimeout(print.timer);print.timer=setTimeout(()=>root.classList.remove('renamed'),800)}
   root.dataset.named=name
  }
  const ja=document.querySelector('#scene.isolated')?'':jaName(name)
  const large=ja?`<i lang="ja" style="--n:${[...ja].length}">${ja}</i>${esc(build.replace(/\s+/g,''))}`:esc(build)
  put(code,official(line)||line)
  put(bandName.firstChild,name)
  if(bandName.dataset.print!==large){bandName.dataset.print=large;bandName.lastChild.innerHTML=large}
  fitBand()
  put(logo.firstChild,line);put(logo.lastChild,lineName[line]||'')
  const left=typeof spinWay==='function'&&spinWay()<0
  const side=left?'L':'R'
  if(spin.dataset.side!==side){
   spin.dataset.side=side
   const letter=left?'M4.9 3.5h1.9V9h3.1v1.5h-5z':'M4.2 3.5h3.2q2.55 0 2.55 2.3 0 1.5-1.4 2.05l1.7 2.65H8.1L6.7 8.1H6v2.4H4.2zM6 5v1.7h1.3q.85 0 .85-.85T7.3 5z'
   spin.innerHTML=`<svg aria-hidden="true" viewBox="0 0 14 14"><circle cx="7" cy="7" r="7" fill="var(--ink)"/><path fill="var(--paper)" fill-rule="evenodd" d="${letter}"/></svg>`+(left?'<i lang="ja">\u5de6\u56de\u8ee2</i>Left spin':'Right spin')
  }
  spin.hidden=typeof spinWay!=='function'||!get('titleId').textContent.trim()
  for(const small of loadout.querySelectorAll('button[data-code] small')){
   const jp=kana[small.dataset.short]||kana[small.textContent.trim()]||''
   if(jp&&small.dataset.kana!==jp)small.dataset.kana=jp
  }
  // The stage needs no instructions printed on it; loading and error messages still show.
  note.classList.toggle('hint',/rotate/i.test(note.textContent))
  trim()
 }
 // The parts are one piece: the two outer corners of its top row are cut, and and the labels carry their Japanese only when every one of them fits.
 function trim(){
  const cards=[...loadout.children].filter(shown),top=Math.min(...cards.map(c=>c.getBoundingClientRect().top))
  const row=cards.filter(c=>c.getBoundingClientRect().top<top+4)
  const labels=[...loadout.querySelectorAll('small[data-kana]')]
  for(const card of loadout.children){card.classList.toggle('cutLeft',card===row[0]);card.classList.toggle('cutRight',card===row.at(-1))}
  for(const small of labels)small.removeAttribute('data-tight')
  const tight=labels.some(small=>small.scrollWidth>small.clientWidth+1)
  for(const small of labels)small.toggleAttribute('data-tight',tight)
 }
 // The action strip is cut at its top-left and bottom-right corners; the buttons at both ends follow those cuts.
 function caps(){
  const all=[...document.querySelectorAll('.viewerActions>button')],on=all.filter(shown)
  for(const b of all){b.classList.toggle('capTop',b===on[0]);b.classList.toggle('capBottom',b===on.at(-1))}
 }
 // The print on the band never runs under the action strip or the sheet: the large line is set smaller until it ends before them.
 let bandEnd=0
 function fitBand(){
  const inner=band.firstChild,large=bandName.lastChild
  band.style.setProperty('--fit',1)
  if(!bandEnd||!shown(bandName))return
  const natural=inner.offsetWidth,room=(bandEnd+40)/COS-14
  if(natural>room)band.style.setProperty('--fit',Math.max(.55,(room-natural+large.offsetWidth)/large.offsetWidth).toFixed(3))
 }
 const watch=new MutationObserver(print)
 for(const id of ['family','titleId','specification','loadout','note'])watch.observe(get(id),{childList:true,characterData:true,subtree:true})
 print()

 const spinning=()=>root.classList.toggle('spinningBey',get('spinBtn').getAttribute('aria-pressed')==='true')
 new MutationObserver(spinning).observe(get('spinBtn'),{attributes:true,attributeFilter:['aria-pressed']});spinning()

 // The white top of the box ends in a straight printed edge, just under the name and its blader.
 const caption=document.querySelector('.caption'),name=document.querySelector('.modelName'),prompt=document.querySelector('.collectionPrompt'),who=get('blader')
 const bar=document.querySelector('.viewerActions'),header=document.querySelector('header'),panel=document.querySelector('aside'),tools=get('viewTools'),scene=get('scene')
 const BEY=[.165,.86],APART=[.06,.94]
 // On a phone the camera tools are one run that slides sideways inside the strip's frame (box.css). The Appearance panel
 // stays outside the run, so the run does not clip it. On a desktop the tools are the strip's own children again.
 const phone=matchMedia('(max-width:800px) and (orientation:portrait),(max-width:599px)'),run=document.createElement('div')
 run.className='toolRun'
 const runTools=()=>{
  if(!tools)return
  if(phone.matches&&!run.isConnected){
   const mine=[...tools.children].filter(n=>n.id!=='lightPanel')
   if(mine.length){mine[0].before(run);run.append(...mine)}
  }else if(!phone.matches&&run.isConnected)run.replaceWith(...run.childNodes)
 }
 phone.addEventListener('change',runTools);runTools()
 let folding=0
 const foldSoon=()=>{folding||=requestAnimationFrame(()=>{folding=0;fold()})}
 new MutationObserver(foldSoon).observe(get('explodeBtn'),{attributes:true,attributeFilter:['aria-pressed']})
 let lift=0
 // Where the sheet lies in the layout, whatever it is doing at the moment (a tab change fades it, expanding slides it away).
 const lies=()=>{const at=panel.offsetParent?.getBoundingClientRect()||{left:0,top:0},left=at.left+panel.offsetLeft,top=at.top+panel.offsetTop
  return {left,top,width:panel.offsetWidth,height:panel.offsetHeight,right:left+panel.offsetWidth,bottom:top+panel.offsetHeight}}
 // A sheet that lists only a few rows (the variants of one Bey) drops its search and line tabs and stands only as tall
 // as its rows. The app marks nothing for this, so it is read from the sheet itself.
 // A phone lying down gets a note asking for it to be turned upright (shown by the stylesheet alone).
 if(matchMedia('(pointer:coarse)').matches&&!get('upright')){
  const turn=document.createElement('div');turn.id='upright';turn.setAttribute('role','status')
  turn.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="7" y="2.5" width="10" height="19" rx="2"/><path d="M10.5 18.5h3"/></svg><b>Turn your phone upright</b><span>BBX Station is laid out for a phone held upright.</span>'
  document.body.append(turn)
 }
 const shortSheet=()=>{
  const list=get('list'),back=get('back'),search=get('search'),head=panel.querySelector('.partHeading')
  const rows=list?[...list.children].filter(shown):[]
  const on=innerWidth<=800&&document.body.classList.contains('browsing')&&!!back&&!back.hidden&&/^\s*Variants/.test(head?.textContent||'')&&!search?.value&&rows.length>0&&rows.length<=6
  if(on){
   // what stands above and below the list keeps its height whatever the sheet's own height is
   const pr=panel.getBoundingClientRect(),lr=list.getBoundingClientRect()
   const need=(lr.top-pr.top)+rows.reduce((h,r)=>h+r.offsetHeight,0)+(pr.bottom-lr.bottom)+4
   root.style.setProperty('--short',Math.round(Math.min(innerHeight*.72,Math.max(innerHeight*.34,need)))+'px')
  }
  if(panel.classList.contains('shortList')!==on){panel.classList.toggle('shortList',on);document.body.classList.toggle('shortSheet',on)}
 }
 const fold=()=>{
  shortSheet()
  // The line's logo beside the parts stands on the middle of their row (--partsMid, read by the stylesheet).
  if(shown(logo)){
   const row=[...loadout.children].filter(shown).map(e=>e.getBoundingClientRect())
   if(row.length){
    const mid=(Math.min(...row.map(r=>r.top))+Math.max(...row.map(r=>r.bottom)))/2,up=Math.round(((logo.offsetParent||box).getBoundingClientRect().bottom-mid)*2)/2+'px'
    if(root.style.getPropertyValue('--partsMid')!==up)root.style.setProperty('--partsMid',up)
   }
  }
  let edge=header.getBoundingClientRect().bottom+14
  if(shown(caption))edge=Math.max(caption.getBoundingClientRect().top,...[name,prompt,who].filter(shown).map(e=>e.getBoundingClientRect().bottom))+12
  // The code band runs just above the row of parts, so nothing ever covers its print.
  const dock=bar.getBoundingClientRect(),first=[...loadout.children].find(shown)?.getBoundingClientRect()
  let low=innerHeight-34
  if(first)low=first.top-30+first.left*.268
  if(dock.width>dock.height*2)low=Math.min(low,dock.top-12+dock.left*.268)
  // While painting on a phone the paint dock stands where the row of parts was: the band runs just above the dock instead,
  // so the Bey keeps its name and its field behind it.
  // On a phone View opens the camera tools as a strip above the action strip: the band clears that one as well.
  if(innerWidth<=800&&document.body.classList.contains('cameraOpen')&&tools?.offsetParent)low=Math.min(low,tools.offsetParent.getBoundingClientRect().top+tools.offsetTop-12)
  const easel=get('paintPanel')
  if(innerWidth<=800&&document.body.classList.contains('painting')&&easel?.offsetHeight)low=Math.min(low,innerHeight-easel.offsetHeight-14)
  // With a sheet open on a phone (Library, Collection, Inventory, a part's list) the Bey moves up into what is left of
  // the stage, and the band goes with it: it runs just above the sheet's top edge, so the picture stays whole.
  const under=lies()
  if(innerWidth<=800&&document.body.classList.contains('browsing')&&!document.body.classList.contains('deckMode')&&under.width>innerWidth*.6
   &&under.top-header.getBoundingClientRect().bottom>110)low=Math.min(low,under.top-10)
  // On a phone's main page the band stands a little above the strip, and the Bey goes up with it (--bandUp, read by the
  // stage in box.css): the picture then sits in the middle of the page, not low on it with bare paper over its head.
  const plain=innerWidth<=800&&!['browsing','painting','cameraOpen','expanded','deckMode'].some(c=>document.body.classList.contains(c))
  const rise=plain?Math.round(Math.min(96,Math.max(58,innerHeight*.1))):0
  low-=rise
  if(root.style.getPropertyValue('--bandUp')!==rise+'px')root.style.setProperty('--bandUp',rise+'px')
  // The camera tools stay clear of the band: they move up into the free paper first, then the band gives way a little.
  let up=0
  if(shown(tools)&&innerWidth>800){
   const t=tools.getBoundingClientRect(),thick=band.offsetHeight/.966,room=Math.max(0,t.top+lift-edge-34)
   const over=t.bottom+lift+12-(low-t.right*.268-thick)
   up=Math.round(Math.min(Math.max(0,over),room));low+=Math.min(18,Math.max(0,over-up))
  }
  if(up!==lift){lift=up;root.style.setProperty('--toolsUp',lift+'px')}
  const sheet=lies()
  // The Bey stands in the middle of the sheet, between the title block and the row of parts, over the band and whatever is
  // printed on it, as on the box. In the default view every Bey fills its picture from about a sixth to five sixths of the
  // height; the stage is set so that span is centred there, at the size that would fit above the print.
  if(innerWidth>800&&scene.offsetParent){
   const stage=scene.offsetParent.getBoundingClientRect(),mid=stage.left+scene.offsetLeft+scene.offsetWidth/2
   // Under the tip of the Bey the print is the large line; where the stage is narrow it is the small name above it, which stands higher.
   const small=bandName.firstChild,over=mid-46<(bandName.offsetLeft+small.offsetWidth)*COS-40
   // Taken apart, the parts fill the picture from top to bottom: they keep clear of the title and stop above the row of parts.
   const apart=get('explodeBtn').getAttribute('aria-pressed')==='true',[from,to]=apart?APART:BEY
   const top=edge+10,room=(first?first.top:innerHeight-26)-14-top
   const clear=apart?room:low-mid*SIN/COS-band.offsetHeight/COS*(over?.7:.45)-top
   const tall=Math.max(240,Math.min(stage.height*.72,scene.offsetWidth,clear/(to-from)))
   const at=top+Math.max(0,room-(to-from)*tall)/2-from*tall
   root.style.setProperty('--st',Math.round(at-stage.top)+'px');root.style.setProperty('--sb',Math.round(stage.bottom-at-tall)+'px')
  }
  bandEnd=dock.height>dock.width&&shown(bar)?dock.left-22:Math.min(sheet.left>innerWidth*.4?sheet.left:innerWidth,innerWidth)-20
  fitBand()
  caps();corner()
  field(Math.round(edge),Math.round(low),sheet)
  for(const [k,v] of [['y0',edge],['by',low],['ax',sheet.left],['ay',sheet.top],['aw',sheet.width],['ah',sheet.height]])root.style.setProperty('--'+k,Math.round(v)+'px')
  trim()
 }
 // The speed field is printed again whenever the box changes size: always the same composition, placed and trimmed anew.
 const inks=[...box.querySelectorAll('.strokes path')]
 let printed=''
 function field(y0,by,sheet){
  const W=innerWidth,H=innerHeight,bt=band.offsetHeight,beside=!document.body.classList.contains('expanded')&&sheet.left>W*.4&&sheet.height>H*.6
  const R=beside?Math.min(sheet.left,W):W,t=shown(tools)&&W>800?tools.getBoundingClientRect():null
  const mark=shown(logo)?logo.getBoundingClientRect():null,cards=[...loadout.children].filter(shown).map(e=>e.getBoundingClientRect())
  // The deck view shows three Beys and has no band. Its field runs behind them: it starts under the deck's own title bar,
  // and every streak ends above the names, which stand on clear paper.
  const deck=document.body.classList.contains('deckMode')?get('deckBoard'):null
  const names=deck?.querySelector('.deckGrid b'),rail=deck?.querySelector('.deckBar')
  const floor=names?.offsetParent?Math.round(names.getBoundingClientRect().top)-(W>800?20:12):0
  if(floor&&rail?.offsetParent)y0=Math.round(rail.getBoundingClientRect().bottom)-6
  // On a phone the sheet (Library, Collection, Inventory, a part's list) stands over the lower part of the stage and the
  // Bey moves up into what is left. The field goes with it: centred on the Bey again, and run on under the sheet's edge.
  const head=header.getBoundingClientRect().bottom
  const shelf=!deck&&W<=800&&document.body.classList.contains('browsing')&&sheet.width>W*.6&&sheet.top-head>110?Math.round(sheet.top)+30:0
  // What stands on the sheet keeps clear paper around it: every streak stops short of the camera tools, the row of parts
  // and the line's logo. Under the library sheet it simply runs on.
  const blocks=[]
  if(t)blocks.push([0,t.top-22,t.right+30,t.bottom+22])
  if(!floor&&!shelf&&cards.length)blocks.push([cards[0].left-14,cards[0].top-13,cards.at(-1).right+14,H])
  if(!floor&&mark)blocks.push([mark.left-18,mark.top-16,mark.right+18,mark.bottom+14])
  // Anchor the diagonal to the actual models, not the space between header and labels.
  const middle=floor&&deck.querySelector('.deckGrid button:nth-child(2) canvas')?.getBoundingClientRect()
  const modelY=middle?.height?Math.round(middle.top+middle.height/2):shelf?Math.round((head+sheet.top-8)/2):0
  const key=[W,H,y0,by,bt,Math.round(R),floor,shelf,modelY,...blocks.flat().map(Math.round)].join()
  if(key===printed)return
  printed=key
  // A phone's stage is narrow, which used to print the streaks at their smallest. There they are printed larger instead:
  // thicker, and spread further above and below the band.
  const oy=y0+14,s=Math.min(1.5,Math.max(W<=800?(floor?1.15:1.45):.6,R/783)),gap=Math.max(8,10*s),edge=(by-oy)*COS-R*SIN
  // The field is centred on the Bey, which stands in the middle of the stage (in the deck view, on the middle of the three).
  const xB=floor?((t?t.right+30:18)+R)/2:R/2,yB=modelY||(y0+10+(floor||(cards.length?cards[0].top:H-26))-14)/2
  // How far a streak reaches is set by the room on its side of the Bey (whose half width is taken as three eighths of the
  // stage's height): the stroke stays whole for half of that room, and its streaks end across the other half, the longest
  // at the camera tools on the left and, on the right, some way under the library sheet or past the edge of the window.
  const wide=.38*((floor||shelf||(cards.length?cards[0].top:H-26))-24-y0),roomL=xB-(t?t.right+30:18),roomR=R-xB
  const way=(room,u0,u1,end)=>{const near=Math.max(.6*room,Math.min(.9*room,wide+.5*(room-wide)));return u=>(u<=u0?u*near/u0:near+Math.pow((u-u0)/(u1-u0),.9)*(end-near))/COS}
  const toL=way(roomL,232,387,roomL),toR=way(roomR,298,497,roomR*1.3)
  const sheaf={W,H,R,oy,s,blocks,left:18,sheet:beside,aB:(R-xB)*COS+(yB-oy)*SIN,along:u=>u<0?-toR(-u):toL(u)}
  const d=printField(floor?{...sheaf,floor,top:(xB-R)*SIN+(yB-oy)*COS+108*s,low:Infinity}:{...sheaf,floor:H-14,top:edge-bt-gap,low:edge+bt*.095+gap})
  inks.forEach((path,i)=>path.setAttribute('d',d[TONES[i]]))
 }
 // Faders: the rule is inked up to the value. Each slider's value is mirrored into --f, which its track reads,
 // whether the person drags it or the app sets it (Reset, a new spin speed).
 const faders='#lightPanel input[type=range],#speedPanel input[type=range],#paintPanel label input[type=range]'
 const native=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value'),adopted=new WeakSet
 const mark=i=>i.style.setProperty('--f',+i.max>+i.min?((i.value-i.min)/(i.max-i.min)).toFixed(4):0)
 function adopt(){
  for(const i of document.querySelectorAll(faders)){
   if(adopted.has(i))continue
   adopted.add(i)
   Object.defineProperty(i,'value',{configurable:true,get(){return native.get.call(this)},set(v){native.set.call(this,v);mark(this)}})
   mark(i)
  }
 }
 addEventListener('input',e=>adopted.has(e.target)&&mark(e.target),true)
 adopt()

 // A sheet's bottom-right corner is cut. Whichever button lies in that corner takes the same cut, so the two edges run parallel.
 const paint=get('paintPanel'),light=get('lightPanel')
 function corner(){
  const desk=innerWidth>800,keep=new Set()
  for(const sheet of [...(desk?[panel,paint,...document.querySelectorAll('dialog[open]')]:[]),light]){
   if(!shown(sheet)||sheet.scrollHeight>sheet.clientHeight+1)continue
   const edge=sheet.getBoundingClientRect()
   for(const [dx,dy] of [[34,34],[28,42],[42,28]]){
    const b=document.elementsFromPoint(edge.right-dx,edge.bottom-dy).find(e=>e.tagName==='BUTTON'&&sheet.contains(e))
    if(!b)continue
    const r=b.getBoundingClientRect()
    if(Math.max(edge.right-r.right,edge.bottom-r.bottom)<40){keep.add(b);break}
   }
  }
  for(const b of document.querySelectorAll('.atCut'))if(!keep.has(b))b.classList.remove('atCut','lined')
  for(const b of keep){
   b.classList.add('atCut')
   const look=getComputedStyle(b)
   b.classList.toggle('lined',look.borderBottomStyle!=='none'&&parseFloat(look.borderBottomWidth)>0&&parseFloat(look.borderRightWidth)>0)
   // The cut is drawn in the outline's own weight (and, in box.css, its colour), so it reads as one line with it.
   if(b.classList.contains('lined'))b.style.setProperty('--cutWide',look.borderRightWidth)
  }
 }
 let cornerSoon=0,cornerLate=0
 new MutationObserver(()=>{
  cancelAnimationFrame(cornerSoon);cornerSoon=requestAnimationFrame(()=>{adopt();corner()})
  clearTimeout(cornerLate);cornerLate=setTimeout(corner,450)
 }).observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['open','hidden','inert','disabled']})

 // The library sheet cannot cast its own shadow once its corners are cut, so a twin under it does. It follows the sheet whenever the app slides it.
 const sheets=[panel,get('paintPanel')].filter(Boolean)
 let left=null
 // On a phone the sheet stays where it is while it changes view (Library, Collection, Inventory): its paper keeps its
 // place and only what is on it fades and settles. Faded as a whole, the sheet let the stage behind show through it.
 function swapOnPaper(sheet,native,frames,timing){
  const keys=frames.map(f=>f.translate==='0 42px'?{...f,translate:'0 12px'}:f)
  const lead=native.call(sheet,[{opacity:1},{opacity:1}],timing)
  const parts=[...sheet.children].filter(c=>c.id!=='sheetHandle').map(c=>c.animate(keys,timing))
  const cancel=lead.cancel
  lead.cancel=function(){for(const a of parts)a.cancel();cancel.call(this)}
  return lead
 }
 function swapSheet(sheet,native,frames,timing){
  if(sheet===panel&&innerWidth<=800&&Array.isArray(frames)&&frames.length===2&&document.body.classList.contains('browsing')
   &&!document.body.classList.contains('deckMode')&&frames.some(f=>+f.opacity<1))return swapOnPaper(sheet,native,frames,timing)
  const pair=Array.isArray(frames)&&frames.length===2&&getComputedStyle(cast).display!=='none'
  const out=pair&&+frames[1].opacity===0,into=pair&&+frames[0].opacity===0
  if(!out&&!into)return native.call(sheet,frames,timing)
   // The two moves as the app times them, redrawn: the old sheet leaves to the right, the new one comes in from there, and
   // the shadow plays the same move in the same call, so the two cannot part. A move called off half way (a second click)
   // hands the place it had reached to the next one, which starts from there.
   const from=left&&performance.now()-left.at<60?left:null
   left=null
   const keys=out?[{translate:from?.translate||'0 0',opacity:from?.opacity??1},{opacity:0,offset:.8},{translate:'56px 0',opacity:0}]
    :[{translate:'56px 0',opacity:0},{opacity:1,offset:.45},{translate:'0 0',opacity:1}]
   const time=out?{duration:170,easing:'cubic-bezier(.4,0,.9,.6)',fill:'forwards'}:{duration:400,easing:'cubic-bezier(.16,1,.3,1)'}
   const made=native.call(sheet,keys,time),twin=cast.animate(keys,time),cancel=made.cancel
   made.cancel=function(){
    if(made.playState==='running'){const now=getComputedStyle(sheet);left={translate:now.translate,opacity:+now.opacity,at:performance.now()}}
    twin.cancel();cancel.call(this)
   }
   return made
 }
 for(const sheet of sheets){
  const slide=sheet.animate
  sheet.animate=function(frames,timing){
   return swapSheet(this,slide,frames,timing)
  }
 }
 const folds=new ResizeObserver(foldSoon)
 for(const e of [caption,name,who,bar,loadout,get('scene'),panel,get('deckBoard'),get('paintPanel')])if(e)folds.observe(e)
 addEventListener('resize',foldSoon);fold()
 new MutationObserver(foldSoon).observe(document.body,{attributes:true,attributeFilter:['class']})
 if(get('list'))new MutationObserver(foldSoon).observe(get('list'),{childList:true})
 get('search')?.addEventListener('input',foldSoon)
 document.fonts?.ready.then(foldSoon)

 // Saved combos carry the seal of their own line. A name wraps between words only, never inside a spec such as 3-60F:
 // the card shows a copy of the name with fixed hyphens, and the name itself is left as the app wrote it.
 const cards=()=>{for(const card of document.querySelectorAll('#savedList .savedBey')){
  const part=decodeURIComponent(card.querySelector('img')?.dataset.url||'').match(/E:([^~&]+)/)?.[1]
  if(part)card.dataset.line=bladeLines[base(part)]||'CX'
  const name=card.querySelector('b'),fixed=name?.textContent.replace(/-/g,'\u2011')
  if(name&&name.dataset.name!==fixed)name.dataset.name=fixed
 }}
 new MutationObserver(cards).observe(get('savedList'),{childList:true,subtree:true,attributes:true,attributeFilter:['data-url']});cards()

 // The intro is the shipping carton the Bey arrives in, seen from above: two flaps of board meet at a seam closed with
 // clear tape, printed in one ink like the real cartons. When the app is ready the tape is slit along the seam and the
 // flaps swing open towards you. It sits under the app's own intro layer, which it ends as soon as the Bey is ready.
 const intro=get('intro')
 if(intro?.isConnected&&intro.style.pointerEvents!=='none'){
 // STATION is drawn, not set: wide letters, each made of two lanes of one track that bend through it side by side.
 // Cap height 100, leaned 19 degrees. `k` is a lane's distance from the middle of the stroke, so both keep their width in the bends.
 const word=document.querySelector('header .logo em')
 if(word&&!word.querySelector('svg')){
  const lane=11,slit=6.5,off=(lane+slit)/2,h=lane+slit/2,r=(100-2*h)/4,path=d=>`<path d="${d}"/>`,both=f=>path(f(off))+path(f(-off))
  const arc=(q,turn,x,y)=>`A${q} ${q} 0 0 ${turn} ${x} ${y}`,second=lane*1.5+slit
  const letters={
   S:x=>[98,both(k=>`M${x+98} ${h-k}H${x+36}${arc(r+k,0,x+36,50+k)}H${x+61}${arc(r-k,1,x+61,100-h-k)}H${x}`)],
   T:x=>[81,path(`M${x} ${lane/2}H${x+81}`)+path(`M${x} ${second}H${x+40.5-off}V100`)+path(`M${x+81} ${second}H${x+40.5+off}V100`)],
   // The bar of the A is two lanes too: the upper one closes the eye, the lower one joins the legs.
   A:x=>{const arch=(k,end)=>{const l=x+h-k,e=x+85-h+k,t=h-k,q=r+k;return `M${l} ${end}V${t+q}${arc(q,1,l+q,t)}H${e-q}${arc(q,1,e,t+q)}V${end}`},l=x+h+off,e=x+85-h-off;return [85,path(arch(off,100))+path(arch(-off,55)+'Z')+path(`M${l} 100V${55+lane+slit}H${e}V100`)]},
   I:x=>[2*h,both(k=>`M${x+h+k} 0V100`)],
   O:x=>[82,both(k=>{const l=x+h-k,e=x+82-h+k,t=h-k,u=100-h+k,q=r+k;return `M${l+q} ${t}H${e-q}${arc(q,1,e,t+q)}V${u-q}${arc(q,1,e-q,u)}H${l+q}${arc(q,1,l,u-q)}V${t+q}${arc(q,1,l+q,t)}Z`})],
   N:x=>[82,both(k=>{const l=x+h-k,e=x+82-h+k,t=h-k,q=r+k;return `M${l} 100V${t}H${e-q}${arc(q,1,e,t+q)}V100`})]}
  // The room after each letter: wide enough never to be read as a slit, and less beside the round shoulders of the A.
  const room=[11,7,9,13,15,14,0],lean=34.4
  let x=0,drawn='';[...'STATION'].forEach((c,i)=>{const [w,d]=letters[c](x);drawn+=d;x+=w+room[i]})
  const wide=x+lean+2
  word.setAttribute('role','img');word.setAttribute('aria-label','Station')
  word.innerHTML=`<svg viewBox="-1 0 ${wide} 100" aria-hidden="true" style="display:inline-block;width:${(wide*.00686).toFixed(3)}em;height:.686em;margin:0;vertical-align:baseline;overflow:visible"><g transform="matrix(1 0 -.344 1 ${lean} 0)" style="fill:none;stroke:currentColor;stroke-width:${lane};stroke-linecap:butt;stroke-linejoin:miter">${drawn}</g></svg>`
 }
  const emblem=intro.querySelector('.introMark')?.innerHTML||'',mark=(l=>{if(!l)return '';const c=l.cloneNode(true);c.querySelectorAll('#beyCharm,.charmRule').forEach(e=>e.remove());return c.innerHTML})(document.querySelector('header .logo')),status=get('bootMessage')
  // Both flaps carry the whole face and show their own half of it, so the print and the tape part exactly at the seam.
  const side=`<div class="face"><div class="art"><div class="print">
<i class="corner"><b lang="ja">こわれもの</b></i>
<div class="plates"><span lang="ja">取扱<br>注意</span><span>${emblem}</span></div>
<div class="upper"><div class="maker">${mark}</div></div>
<div class="lower"><div class="lot"><em lang="ja">1個入</em><div class="plate"><b>BX·UX·CX</b><p><span>Basic · Unique · Custom</span><strong lang="ja">ベーシック・ユニーク・カスタム</strong></p></div></div>
<p class="status"><b>Loading</b><span></span></p></div>
</div><i class="board"></i><i class="seam"></i><i class="tape"><i class="glint"></i></i><i class="shade"></i><i class="sheen"></i></div></div><i class="edge"></i>`
  const lid=el('div','lid',`<i class="inside"></i><div class="flap flapTop">${side}</div><div class="flap flapBottom">${side}</div><i class="slit"></i>`)
  document.body.append(lid)
  // The Bey is not lying in the box when it opens: it is kept out of sight and comes in as the flaps part.
  if(get('model'))get('model').style.opacity='0'
  const lines=lid.querySelectorAll('.status span')
  const say=()=>{if(intro.dataset.waitForSound)return;const now=status?.textContent.trim();if(now)for(const line of lines)put(line,now)}
  if(status)new MutationObserver(say).observe(status,{childList:true,characterData:true,subtree:true})
  say()
  const open=()=>{
   if(lid.classList.contains('opening'))return
   document.removeEventListener('keydown',hurry,true)
   lid.classList.add('opening')
   document.dispatchEvent(new CustomEvent('bbx:unbox'))
   // ... the way a newly chosen Bey does: from the right along the streaks, turning, and settling. It waits until the
   // flaps are nearly apart (they take .17 s to start and .6 s to part), so it arrives in an open box.
   setTimeout(()=>{const m=get('model');if(!m)return;window.beyEnter?.();m.style.opacity=''},690)
   lid.querySelector('.flapBottom').addEventListener('animationend',e=>{if(e.target.classList.contains('flap'))lid.remove()})
   setTimeout(()=>lid.remove(),1500)
  }
  // The carton never opens by itself. It carries a strip of paper tape that asks to be opened, from the first moment,
  // and waits for the press. Under it the status tells how far the Bey is; once it is ready, and the last message has
  // been read, it says Ready and Go Shoot! A press that comes before the Bey is ready is kept, and the carton opens the
  // moment it is.
  intro.dataset.manual='true'
  const openAt=Number(intro.dataset.openAt)||performance.now()+3000,bey=get('model'),button=get('skipIntro')
  const prompt='Pull to open'
  const call=el('div','openCarton','<em class="tapeStrip"><u class="tapeFace"><span></span></u><i class="tapeLift"><i class="tapePeel"><b></b></i><s class="tapeRoll"></s></i></em>')
  put(call.querySelector('span'),prompt)
  lid.append(call)
  button?.setAttribute('aria-label','Open the box')
  let passing=false,wanted=false
  const loaded=()=>!!bey?.dataset.combo
  const end=()=>{passing=true;button?.click()}
  // A press that opens: at once if the Bey is ready, otherwise kept until it is.
  const takePress=()=>{
   if(loaded())return end()
   if(wanted)return
   wanted=true;lid.classList.add('wanted')
   setTimeout(()=>{if(intro.isConnected&&!passing)end()},8000)
  }
  // The music plays on the shut carton. A browser that keeps a page silent until it is pressed cannot do that
  // (bbx:held, audio.js): there the first press is what starts it. So the carton is opened by pulling the tape: the
  // press starts the music, the pull tears the tape along the seam, and letting go opens the box. A plain press or a
  // key still opens it, for whoever cannot drag; where the music was waiting for that press, it only starts the music
  // and shows which way to pull, and the next one opens.
  let silent=false,asked=false
  const ask=()=>{if(!asked&&!passing&&intro.isConnected&&!lid.classList.contains('opening'))asked=silent=true}
  document.addEventListener('bbx:held',ask)
  if(window.bbxSound?.musicHeld?.())ask()
  // (Any key lets the browser play: the carton then no longer waits for a press to do it.)
  document.addEventListener('keydown',()=>setTimeout(()=>{if(silent&&!window.bbxSound?.musicHeld?.())silent=false},0),true)
  const calm=matchMedia('(prefers-reduced-motion:reduce)')
  const tapeHint=()=>{if(calm.matches)return;lid.classList.remove('hint');void lid.offsetWidth;lid.classList.add('hint')}
  // The pull: the tape peels like a sticker, its end folding back over the rest as the pointer goes (the fold and the
  // underside are drawn by the stylesheet from --peel). Past tapeReach enough of it is off for it to come away.
  let grip=null,pulledAt=-1e9
  const strip=call.firstChild
  const tapeReach=()=>Math.min(200,Math.max(92,lid.clientWidth*.15))
  // The fold leans (--tilt), most when only a corner is up and less as more of the strip comes off; --skew is what
  // that lean amounts to over the strip's height.
  let tiltBack=0
  const tapeSize=(tilt=12)=>{
   call.style.setProperty('--tilt',tilt.toFixed(1)+'deg')
   call.style.setProperty('--skew',(call.offsetHeight/2*Math.tan(tilt*Math.PI/180)).toFixed(1)+'px')
  }
  requestAnimationFrame(()=>tapeSize())
  const tapeTear=dx=>{
   const far=tapeReach(),a=Math.abs(dx)
   // At the reach two thirds of the strip are off; beyond it the rest gives only slowly.
   const lin=a<=far?a/far:1+Math.min(1.6,(a-far)/far)*.22
   // (The corner lifts gently: the first pixels of the pull count for less.)
   const part=lin<.25?lin*lin*2+lin*.5:lin
   lid.classList.toggle('leftward',dx<0)
   lid.classList.toggle('torn',a>=far)
   clearTimeout(tiltBack);tapeSize(12*(1-Math.min(1,part)))
   strip.style.setProperty('--peel',(part*.66*call.offsetWidth).toFixed(1)+'px')
  }
  const tapeDrop=()=>{strip.style.removeProperty('--peel');lid.classList.remove('pulling','torn');tiltBack=setTimeout(()=>tapeSize(),420)}
  intro.addEventListener('pointerdown',e=>{
   if(passing||grip||e.button>0||lid.classList.contains('opening')||lid.classList.contains('pulled'))return
   grip={id:e.pointerId,x:e.clientX,dx:0,moved:false}
  },true)
  intro.addEventListener('pointermove',e=>{
   if(!grip||e.pointerId!==grip.id)return
   grip.dx=e.clientX-grip.x
   if(!grip.moved){
    if(Math.abs(grip.dx)<7)return
    grip.moved=true;lid.classList.remove('hint');lid.classList.add('pulling')
   }
   tapeTear(grip.dx)
  },true)
  const tapeRelease=e=>{
   if(!grip||e.pointerId!==grip.id)return
   const g=grip;grip=null
   // A plain press: the click that follows decides (hurry).
   if(!g.moved)return
   pulledAt=performance.now()
   // The press of this pull has already let the music start.
   silent=false
   if(e.type==='pointerup'&&Math.abs(g.dx)>=tapeReach()){
    // Off: the rest of the strip peels in one go, it leaves with the hand, and the box opens.
    lid.classList.remove('pulling');lid.classList.add('pulled')
    strip.style.setProperty('--peel',(call.offsetWidth*1.15).toFixed(1)+'px')
    takePress()
   }else tapeDrop()
  }
  intro.addEventListener('pointerup',tapeRelease,true)
  intro.addEventListener('pointercancel',tapeRelease,true)
  const set=()=>{
   if(!intro.isConnected||intro.style.pointerEvents==='none'||intro.dataset.waitForSound)return
   if(wanted)return end()
   // (The name is from when only a silent browser made the carton wait; the app's intro and the stylesheet read it.)
   intro.dataset.waitForSound='true'
   for(const line of lines){put(line.previousElementSibling,'Ready');put(line,'Go Shoot!')}
   lid.classList.add('ready')
   button?.focus({preventScroll:true})
  }
  const due=()=>{if(wanted)end();else setTimeout(set,Math.max(0,openAt-performance.now()))}
  if(loaded())due();else bey?.addEventListener('load',due,{once:true})
  setTimeout(()=>{if(loaded()&&!intro.dataset.waitForSound&&intro.isConnected)set()},Math.max(0,openAt-performance.now())+150)
  function hurry(e){
   if(e.type==='keydown'&&!['Enter',' ','Escape'].includes(e.key))return
   const direct=e.target===button&&e.type==='click'
   // The click a browser sends after a pull is not a press.
   if(e.type==='click'&&e.isTrusted&&performance.now()-pulledAt<600){pulledAt=-1e9;e.preventDefault();e.stopImmediatePropagation();return}
   // The carton's own press on the hidden button goes through to the app, which ends its intro.
   if(direct&&passing)return
   if(e.type==='keydown'||direct)e.preventDefault()
   if(direct)e.stopImmediatePropagation()
   window.bbxSound?.unlock()
   if(lid.classList.contains('pulled'))return
   // (Escape does not let a browser play, so it is never the press that starts the music.)
   if(silent&&e.key!=='Escape'){silent=false;window.bbxSound?.music?.('full');tapeHint();return}
   takePress()
  }
  intro.addEventListener('click',hurry,true)
  document.addEventListener('keydown',hurry,true)
  const ready=()=>{if(intro.style.pointerEvents==='none'||!intro.isConnected)open()}
  new MutationObserver(ready).observe(intro,{attributes:true,attributeFilter:['style']})
  new MutationObserver(ready).observe(document.body,{childList:true})
  ready()
 }
 // ---- Touch: the triggers for the weight the stylesheet gives (see "Touch" in box.css) ----
 {
  const still=matchMedia('(prefers-reduced-motion:reduce)')
  // Puts a short-lived class on an element, starting its animation again if it is already there.
  const once=(el,name,ms)=>{el.classList.remove(name);void el.offsetWidth;el.classList.add(name);clearTimeout(el['_'+name]);el['_'+name]=setTimeout(()=>el.classList.remove(name),ms)}
  // Icons whose parts move on their own are drawn as separate strokes.
  const strokes={exportPNG:[['M12 2v13m-5-5 5 5 5-5','i1'],['M4 15v5h13l3-3v-2','']],
   typeToggle:[['M3 5h18l-3 3H6z',''],['M7 12h10','i2'],['M10 17h4','i3']],
   explodeBtn:[['M5 8l7-3 7 3-7 3zM10 2h4','i1'],['M3 12l9 4 9-4',''],['M3 17l9 4 9-4','i3']]}
  for(const [id,list] of Object.entries(strokes)){
   const path=get(id)?.querySelector('svg path')
   if(path)path.replaceWith(...list.map(([d,c])=>{const p=path.cloneNode();p.setAttribute('d',d);if(c)p.setAttribute('class',c);return p}))
  }
  // A dialog's pieces come in after it once, as it opens, and never again when its contents are redrawn.
  for(const how of ['show','showModal']){
   const open=HTMLDialogElement.prototype[how]
   HTMLDialogElement.prototype[how]=function(){const r=open.apply(this,arguments);if(!still.matches)once(this,'arriving',520);return r}
  }
  const list=get('list'),loadout=get('loadout')
  let variants=0,fitAt=0,codes=[],held=null,seatTimer=0
  document.addEventListener('click',e=>{
   const b=e.target.closest?.('button,[role=button],[role=tab],summary')
   if(!b||b.disabled||still.matches)return
   once(b,'tapped',480)
   if(b.matches('#list button[data-k]'))once(b,'picked',420)
   if(b.matches('#list [data-group]'))variants=performance.now()
  },true)
  // A list of variants comes in row after row.
  if(list)new MutationObserver(()=>{if(performance.now()-variants<500&&!still.matches){variants=0;once(list,'stagger',560)}}).observe(list,{childList:true})
  // A changed part's thumbnail waits raised and turned, and settles when the part seats on the Bey (the same instant
  // as the click of the fit).
  const seat=()=>{clearTimeout(seatTimer);if(!held)return;const card=held;held=null;void card.offsetWidth;card.classList.remove('incoming')}
  document.addEventListener('bbx:fit',()=>{fitAt=performance.now()})
  document.addEventListener('bbx:seat',seat)
  if(loadout)new MutationObserver(()=>{
   const cards=[...loadout.querySelectorAll('button[data-code]')],next=cards.map(b=>b.dataset.code)
   if(next.join()===codes.join())return
   const changed=cards.filter((b,i)=>codes[i]!==next[i])
   if(!still.matches&&changed.length===1&&cards.length===codes.length&&performance.now()-fitAt<1500){
    seat();held=changed[0];held.classList.add('incoming');seatTimer=setTimeout(seat,900)
   }
   codes=next
  }).observe(loadout,{childList:true,subtree:true,attributes:true,attributeFilter:['data-code']})
  // A studio light crossing the Bey's metal once, from left to right.
  const gleam=(ms=620)=>{
   if(still.matches||typeof draw!=='function')return
   const began=performance.now(),run=now=>{
    const t=Math.min(1,(now-began)/ms)
    globalThis.beySweep=t<1?-1.7+3.4*t:9
    draw()
    if(t<1)requestAnimationFrame(run)
   }
   requestAnimationFrame(run)
  }
  window.beyGleam=gleam
  // ---- A new Bey ----
  // The one on show leaves still turning, along the streaks of the box; the next comes in along the same line, runs down
  // and settles, the streaks giving a little as it lands and a light crossing its metal. The renderer calls these two.
  const stage=get('model')
  let gone=false,turning=0
  const turn=(from,to,ms,ease)=>{
   cancelAnimationFrame(turning)
   const began=performance.now(),step=now=>{
    const t=Math.min(1,(now-began)/ms)
    viewTurn=from+(to-from)*ease(t)
    draw()
    if(t<1)turning=requestAnimationFrame(step)
   }
   turning=requestAnimationFrame(step)
  }
  const clearSwap=()=>stage.getAnimations().filter(a=>a.id==='beySwap'||a.id==='modelEntry').forEach(a=>a.cancel())
  const spins=()=>typeof spinWay==='function'?spinWay():1
  window.beyLeave=()=>{
   if(still.matches||gone||!stage?.offsetWidth||typeof draw!=='function')return null
   gone=true
   clearSwap()
   // Should the next Bey never arrive (a failed load), the stage is not left empty.
   clearTimeout(window.beyLeave.rescue);window.beyLeave.rescue=setTimeout(()=>{if(gone){gone=false;clearSwap();viewTurn=0;draw()}},5000)
   turn(viewTurn,-spins()*.85,170,t=>t*t)
   return stage.animate([{translate:'0 0',scale:1,opacity:1},{translate:'-46px 12.3px',scale:.93,opacity:0}],{id:'beySwap',duration:170,easing:'cubic-bezier(.5,0,.9,.5)',fill:'forwards'}).finished.catch(()=>{})
  }
  window.beyEnter=()=>{
   gone=false
   clearSwap()
   if(still.matches||typeof draw!=='function'){viewTurn=0;return}
   stage.animate([{translate:'56px -15px',scale:.95,opacity:0},{opacity:1,offset:.32},{translate:'0 0',scale:1,opacity:1}],{id:'beySwap',duration:440,easing:'cubic-bezier(.16,1,.3,1)'})
   turn(spins()*1.15,0,540,t=>1-(1-t)**3)
   document.querySelector('.box .strokes')?.animate([{translate:'0 0'},{translate:'-15px 4px',offset:.28},{translate:'0 0'}],{duration:560,easing:'cubic-bezier(.3,.6,.3,1)'})
   setTimeout(gleam,170,560)
  }
  // Saved: the Bey takes a small push and a studio light crosses its metal, the button shows a tick and says so,
  // and Collection takes the new count with a hop. About 600 ms, and nothing waits on it.
  const TICK='M5 12.5l4.5 4.5L19 7.5'
  let restore=0
  // Complete decks are counted as the list is drawn, so a save can tell that it has just completed one (the list is
  // already redrawn when the save is announced, and this count is brought up to date only afterwards).
  const deckCount=()=>document.querySelectorAll('#savedList .openDeck').length
  let decksKnown=deckCount(),deckOwed=0
  if(get('savedList'))new MutationObserver(()=>{decksKnown=deckCount()}).observe(get('savedList'),{childList:true})
  const deckDone=()=>{
   // A deck's title follows its three rows.
   let row=[...document.querySelectorAll('#savedList .openDeck')].at(-1)?.closest('#savedList>*')?.previousElementSibling
   for(let n=0;row&&n<3;row=row.previousElementSibling)if(row.classList.contains('savedBey')){once(row,'deckDone',760);n++}
  }
  get('collection')?.addEventListener('click',()=>{if(performance.now()-deckOwed<60000){deckOwed=0;setTimeout(deckDone,460)}})
  // A part added to the Inventory: its lamp lights with a small pulse, wherever it shows.
  new MutationObserver(list=>{
   if(still.matches||performance.now()-(globalThis.stockedAt??-1e9)>700)return
   for(const m of list)if(m.target.dataset.stock==='exact'&&m.oldValue!=='exact')once(m.target,'stocked',720)
  }).observe(document.body,{subtree:true,attributes:true,attributeFilter:['data-stock'],attributeOldValue:true})
  document.addEventListener('bbx:saved',()=>{
   const bey=get('model'),save=get('saveBuild'),path=save?.querySelector('svg path'),label=save?.querySelector('span')
   if(path&&label){
    if(!restore){path.dataset.d=path.getAttribute('d');label.dataset.t=label.textContent}
    path.setAttribute('d',TICK);label.textContent='Saved';once(save,'saved',1500)
    clearTimeout(restore);restore=setTimeout(()=>{path.setAttribute('d',path.dataset.d);label.textContent=label.dataset.t;restore=0},1500)
   }
   const shelf=get('collection')
   // A third Bey completes a deck: its three cards answer together, now if the Collection is on show, or when it is opened.
   const decks=deckCount()
   if(decks>decksKnown&&!still.matches){
    if(get('savedPanel')?.hidden===false)setTimeout(deckDone,80)
    else deckOwed=performance.now()
   }
   if(still.matches||!bey?.offsetWidth||typeof draw!=='function'){if(shelf&&!still.matches)once(shelf,'bump',800);return}
   // After the dialog has left: the Bey takes the push, and a small copy of it travels to Collection, which answers
   // as it arrives.
   setTimeout(()=>{
    bey.animate([{scale:1},{scale:.96,offset:.28,easing:'cubic-bezier(.3,0,.3,1)'},{scale:1.02,offset:.66,easing:'ease-out'},{scale:1}],{duration:540,easing:'ease-out'})
    gleam()
    const land=()=>shelf&&once(shelf,'bump',800)
    const from=bey.getBoundingClientRect(),to=shelf?.getBoundingClientRect()
    if(!to?.width){land();return}
    draw()
    requestAnimationFrame(()=>requestAnimationFrame(()=>{
     const shot=document.createElement('canvas'),side=Math.min(bey.width,bey.height)*.62
     shot.width=shot.height=160
     try{shot.getContext('2d').drawImage(bey,(bey.width-side)/2,(bey.height-side)/2,side,side,0,0,160,160)}catch{land();return}
     shot.className='saveFlight'
     shot.style.left=from.left+from.width/2-48+'px';shot.style.top=from.top+from.height/2-48+'px'
     document.body.append(shot)
     const dx=to.left+to.width/2-(from.left+from.width/2),dy=to.top+to.height/2-(from.top+from.height/2)
     shot.animate([{translate:'0 0',scale:1,opacity:0},{translate:`${dx*.06}px ${dy*.2}px`,scale:.92,opacity:.96,offset:.16},{translate:`${dx*.58}px ${dy*.86}px`,scale:.5,opacity:.96,offset:.66},{translate:`${dx}px ${dy}px`,scale:.14,opacity:0}],{duration:560,easing:'cubic-bezier(.45,0,.25,1)'}).onfinish=()=>shot.remove()
     setTimeout(land,430)
    }))
   },170)
  })
 }
})()
