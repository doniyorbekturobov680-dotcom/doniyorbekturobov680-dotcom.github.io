/* Ismdan jinsni aniqlash. Taxmin qilmaydi: har bir belgi (otasining ismi, familiya, unvon, ismlar lugʻati, qoʻshimcha)
 * ogʻirlik beradi, yigʻindisidan ishonch chiqadi. Ishonch past boʻlsa j boʻsh qaytadi va ilova odamning oʻzidan soʻraydi.
 *   jinsAniqla('Turobova Lola') -> { j: 'a', ishonch: 0.99, sabab: 'familiyasi' }   jinsAniqla('Iqbol') -> { j: '', ... } */
import './alifbo.js';

/** Hamma yozuvni bitta koʻrinishga keltiradi: kirill/lotin, tirnoqlar, x/h farqi yoʻqoladi. */
export const iz = (s) => globalThis.alifbo.lotin(s).toLowerCase().replace(/[^a-z ]/g, '').replace(/h(?!$)|h$/g, (m, i, t) => (/[sc]/.test(t[i - 1] || '') ? 'h' : 'x')).replace(/\s+/g, ' ').trim();
const toplam = (s) => new Set(s.trim().split(/\s+/).map(iz));

const ERKAK = toplam(`abbos abdulaziz abdulla abdulloh abdulhamid abduhamid abdujabbor abdukarim abdulqodir abduqodir abdumalik abdumannon abdumajid abdurahim abdurahmon abdurashid abdurauf abdusalom abdusamad abdusattor abduvahob abduvali abdulatif abdullatif abror abubakr abduqahhor adham adib odil afzal ahad ahmad ahmadali ahror akbar akbarshoh akmal akram alibek ali aliakbar alijon alisher alimardon alouddin amin aminjon amir amirbek amriddin anas anvar arslon arslonbek asad asadulla asadbek asil asilbek asliddin asqar asror avaz avazbek aziz azizbek azamat azim azimjon
bahodir bahrom bahodirshoh baxtiyor behruz behzod bekzod bek bekmurod berdi berdimurod bilol botir boymurod boʻri boʻriboy boboqul bobomurod bobur boboyor bunyod burhon burhoniddin botirjon badiuzzamon boyqaro choriyor chori chorshanbi davlat davlatbek davron davronbek daler dilmurod dilshod dilshodbek diyor diyorbek doniyor doniyorbek doston dostonbek doʻstmurod doʻstmuhammad doniyol elbek eldor eldorbek elyor elyorbek elmurod eshmat eshmurod eshqobil eson esonboy erali erkin ergash ergashali ermat ernazar
farhod farrux farruxbek fayzulla fayziddin fayzali fazliddin fazl feruz feruzbek firdavs fozil fozilbek furqat farmon gʻani gʻanijon gʻayrat gʻafur gʻofur gʻolib gʻulom gʻulomjon gʻiyos gʻiyosiddin habib habibulla hamid hamidulla hamza hamdam hasan hasanboy hakim hakimjon haydar haydarali hayit hayotjon hayrulla hikmat hikmatulla hojiakbar hoji hojimurod husan husanboy husayn husniddin hoshim hotam humoyun ibrohim ibodulla ikrom ikromjon ilhom ilhomjon ilyos imom imomali inom inomjon islom islombek ismat ismatulla ismoil ismoiljon isroil isomiddin isoq iskandar izzat izzatilla izzatulla iso isfandiyor
jahongir jahongirmirzo jalol jaloliddin jamol jamoliddin jamshid jasur jasurbek javlon javlonbek javohir jobir jovli joʻra joʻrabek joʻraboy juma jumaboy jumanazar jamoljon kamol kamoliddin kamron karim karimjon karomatulla komil komiljon komron kozim laziz lazizbek lochin lutfulla luqmon lutfiddin madaminbek madamin madamin mahmud mahmudjon mamat mamadali mamarasul mamatqul mamasoli mamajon mansur mansurbek maqsud mardon maʼruf maʼrufjon mashrab mavlon mavlonbek mirzo mirzohid mirzabek mirjalol mirkomil mironshoh mirolim mirshod miraziz mirsaid muhammad muhammadali muhammadjon muhammadyusuf muhammadamin muhiddin muhriddin muxtor muxtorjon mumin moʻmin moʻminjon murod murodjon murodali murtazo musa muso muslim muslimbek mustafo muzaffar mustaqim misirxon mirvohid mirzajon mamayusuf
nabi nabijon najmiddin narzulla nasim nasriddin nasrulla nasr navroʻz navroʻzbek nazar nazarbek nazir nazirjon nematilla neʼmat neʼmatulla neʼmatjon nizom nizomiddin nodir nodirbek nozim nozimjon nosir nosirjon norboy normurod normuhammad norqul normat norqobil nurali nurbek nurmuhammad nurillo nuriddin nurullo nusrat nusratulla nuh odil odiljon olim olimjon olloyor olloberdi omon omonulla omonboy orif orifjon otabek otajon otaboy otamurod otaxon oybek ochil ochildi oʻktam oʻktamjon oʻlmas oʻlmasbek oʻrol oʻrin oʻrinboy oʻroz oʻrozmurod oʻrozboy oʻtkir oʻtkirbek oʻtkirjon ozod ozodbek olmos oltinbek
parviz parvez poʻlat poʻlatjon polvon pirmat pirmuhammad pirmuxammad primqul qahramon qahhor qobil qobiljon qodir qodirjon qosim qosimjon qudrat qudratulla qurbon qurbonali qurbonboy quvondiq qulmurod qoʻldosh qoʻziboy qoʻchqor qorabek qoravoy qambar qilich rahim rahimjon rahimberdi rahmat rahmatulla rahmatilla rahmon rahmonali rahmonqul rajab rajabboy ramazon ravshan ravshanbek rasul rasuljon rauf rizo rizvon rizamat rozimuhammad roʻzi roʻziboy roʻzimurod roʻzimat roʻzimuhammad ruslan rustam rustamjon rustambek
sobir sobirjon sadriddin sadulla saʼdulla safar safarali safarboy said saidakbar saidmurod saidkamol saidjon saidahmad saidolim salim salimjon salohiddin samandar samad samadjon sanjar sanjarbek sardor sardorbek sarvar sarvarbek sattor sattorjon sayfiddin sayfulla sayfullo sayyid shahboz shahobiddin shahriyor shahzod shahzodbek shahobjon shokir shokirjon shamsiddin shamshod sharif sharifjon sharof sharofiddin shavkat shavkatjon shavkatbek sher sherali sherbek sherzod sherzodbek shermat shermuhammad sherboy shohjahon shohruh shohrux shohmurod shomurod shomansur shukur shukurjon shukrullo shukrulla shuhrat shuhratjon shodmon shodiyor shodi shonazar shoislom siddiq siddiqjon sirojiddin siroj sodiq sodiqjon soli solijon solih soatmurod soat soatboy subhon subhonqul sulaymon sulton sultonbek sultonali sultonmurod sunnat sunnatilla sunnatulla suhrob suyun suyunboy suvon suvonqul safo
talʼat tohir tohirjon toir tolib tolibjon toshmurod toshpoʻlat toshtemir toshmat toshboy toshmuhammad tojiboy tojiddin toʻlqin toʻlqinjon toʻra toʻrabek toʻraqul toʻxta toʻxtasin toʻxtamurod toʻxtaboy toʻxtamish toʻychi toʻlagan toʻlqinbek turgʻun turgʻunboy turob turdiboy turdiali turdimurod turdiqul tursunali tursunboy tursunmurod tursunqul temur temurbek temurmalik tillo tilovberdi tilavoldi tangriberdi tangriqul ubaydulla ulugʻbek umar umarali umarjon umarshayx umid umidjon umidbek umrzoq umurzoq usmon usmonjon usmonali vali valijon valisher vohid vohidjon vosid vosil vosiljon
xayrulla xayrullo xayriddin xolmat xolmurod xoliq xoliqjon xoʻja xoʻjaqul xoʻjamurod xoʻjamqul xolmuhammad xolboy xolbek xolmirza xolyor xudoyor xudoyberdi xudoyqul xudoynazar xurram xurrambek xurshid xurshidbek xurshidjon xusrav xalil xalilulla xamza xondamir xonzod yahyo yoqub yoqubjon yodgorbek yoʻldosh yoʻldoshali yoʻldoshbek yorqin yorqinbek yunus yunusjon yunusali yusuf yusufjon yusufbek yusupboy yangiboy yashin zafar zafarbek zafarjon zahiriddin zahriddin zaynobiddin zarif zarifjon zayniddin zikrilla zikrullo ziyod ziyodulla ziyovuddin ziyodbek zohid zohidjon zokir zokirjon zoir zoirjon zuhriddin zulfiqor zulqaynar zamon zamonbek zakariyo zabihulla`);
const AYOL = toplam(`adiba adolat afruza aziza azizaxon asal asila asalxon anora anzirat arofat aqida anorxon anorgul barchin barchinoy barno barnoxon bahor bahora baxmal begoyim begim bibi bibixonim bibisora bibimaryam bibixol bonu bashorat baxtigul charos charosxon chaman dilafroʻz dilafruz dilbar dilbaroy dildora dilfuza dilnavoz dilnoza dilobar dilorom dilrabo dilshoda dilsora diyora durdona durdonaxon dildor dilshodaxon dilyora doʻndiq elmira elnora enajon ezoza ergashoy fazilat farangiz farida fariza farogʻat feruza fotima firuza farzona fotimaxon fayruza gavhar gavharoy gavharshod gulandom gulasal gulbahor gulbadan gulchehra gulchiroy guli gulibonu gulsum gulmira gulnora gulnor gulnoza gulruh gulrux gulsanam gulsara gulshan gulshoda gulzoda goʻzal goʻzaloy gulyuz gulhayo gulposhsha guljahon gulzira gulziraxon gulshod guloyim gullola gulistona gulizor
hafiza hadicha xadicha xadija halima hamida hanifa hilola hojar hosiyat xosiyat humora hulkar husnida husnora husnobod hurriyat hurmatoy hikoyat hayitoy hakima habiba inobat iroda intizor ikromat ibodat jamila jannat jannatoy jumagul jumanoy kamola karima karomat komila kumush kumushbibi kubro kibriyo xonzoda latofat laylo layli lola lolaxon lobar lutfiya lutfixon latifa madina maftuna mahbuba mahliyo mahfuza malika malikaxon malohat manzura maqsuda marhabo marhamat marjona maryam mashhura mastura matluba mavjuda mavluda maʼmura maʼsuma mehrangiz mehribon mehri mehriniso mehrinoz minavvar mohichehra mohidil mohigul mohim mohina mohinur mohira mohlaroyim mohlaroy momoxol momo mumtoz muazzam mubina muborak muhabbat muhayyo munavvar munira munisa muqaddas muqaddam musallam musharraf muslima mushtariy muattar muxlisa maqbula mamlakat mohiniso mukarrama muyassar moʻtabar moʻtabarxon makka matlubaxon masuda mahmuda maloxat
nafisa nafosat nargiza nargis nasiba naima nazira nazokat nigina nigora nigoraxon nilufar nodira nodiraxon nozima noila norxol norgul nurjahon nurxon nozanin nozigul nuriya noʻmonaoy oisha oysha oydin oydinoy oygul oyjamol oymomo oynisa oypari oyshaxon oysuluv oynur oyposhsha oynabot oltin oltinoy oltingul ozoda ozodaxon oʻgʻiloy oʻlmasoy oʻgʻilxon oʻgʻilshod parvina parizod poshsha poshshaxon parvona paxtagul qizlarxon qumri qunduz qunduzxon qamar qamarxon qutlugʻoy raʼno raʼnoxon rahima rahbar rayhon rayhona risolat robiya rohila roziya roʻza roʻzaxon roʻzixol roʻzigul ruqiya ruxshona rahimaxon ruhsora ruxsora risola rixsi rixsioy
sabina sabohat sabrina sadoqat safiya saida salima samira sanobar saodat sarvinoz sarvara sevara sevinch shahlo shahnoza shahrizoda shahzoda shakar shakarxon shirin shirinoy shoira shohida shohista shohsanam sitora sohiba soliha solihaxon sojida sora sugʻdiyona sumaya surayyo surma sanam sanamjon sayyora sabo saltanat sarvigul saboxat sharofat shakarbibi shafoat shodiya suluv suluvxon tabassum tamara toʻxtaxon toʻtixon toʻti tojixon tojigul tursunoy turdixon turdioy tozagul toʻlgʻanoy toʻlgʻonoy tanzila toshbibi tillaxon tillaoy ulugʻoy umida ugʻiloy umriniso uzuk vasila vazira venera vazira vasila viloyat xayriniso xolida xolbibi xolniso xumora xurshida xursanoy xolisa xayri xolxon xumoroy yayra yoqut yoqutoy yorqinoy yulduz yulduzxon yosuman
zamira zarina zarifa zarofat zarnigor zaynab zebiniso zebo zebunniso zilola ziyoda ziyodaxon zuhra zulayho zulfiya zulfizar zulxumor zumrad zubayda zubaydaxon zahro zulola zamiraxon zeboxon zebuniso ziynat ziyofat`);
/** Erkaklarda ham, ayollarda ham uchraydi: lugʻat bilan hal qilib boʻlmaydi. */
const IKKALA = toplam('iqbol rohat ulfat salomat yodgor turdi tursun orzu muxabbatjon istiqlol hurmat shukrona savlat ozodlik sadaf nur nurjon jamol shavkatoy baxt zafarat farogat hayot umr hilol');

const AYOL_UNVON = /^(opa|aya|buvi|momo|ena|oyi|xola|amma|begim|begum|bibi|otin|xonim|poshsha|kampir|malika|xotun)$/, ERKAK_UNVON = /^(aka|bobo|buva|xoji|mulla|mirzo|mirza|amir|emir|domla|polvon|xoja|tora|ibn|bek|xon|shayx|eshon|usta|amaki|toga)$/;
const AYOL_QOSH = /(niso|bibi|begim|xonim|poshsha|gul|bonu|momo|xol|noz|noza|nora|sanam|oyim|chexra|ruxsor|suluv)$/;
const ERKAK_QOSH = /(iddin|uddin|ulla|ullo|illa|illo|berdi|murod|qul|boy|voy|mirza|mirzo|temir|polat|nazar|muxammad|maxmat|mat|yor|bek|zod|sher|dosh|xoja|tora|ali|quli|shox|boz|dor|aziz|karim|raxim|malik|qobil)$/;
const LOG = { aniq: 5, kuchli: 3.4, orta: 2, past: 1 };

/** Bitta soʻz uchun dalil: musbat — ayol, manfiy — erkak. */
function ismDalil(b) {
  const lugat = (x) => (AYOL.has(x) ? 1 : 0) - (ERKAK.has(x) ? 1 : 0);
  if (IKKALA.has(b)) return [0, ''];
  let d = lugat(b); if (d) return [d * LOG.kuchli * 1.15, 'ismlar lugʻati'];
  // Ogʻzaki qoʻshimchalar: -jon, -xon, -oy, -gul …
  const oz = /^(.{3,}?)(jon|xon|oy|gul|bek|boy|bibi|xoja)$/.exec(b);
  if (oz) {
    const q = oz[2];
    if (q === 'oy') return [LOG.kuchli * 1.1, 'ism qoʻshimchasi'];
    if (q === 'gul' || q === 'bibi') return [LOG.kuchli * 1.1, 'ism qoʻshimchasi'];
    if (q === 'bek' || q === 'boy' || q === 'xoja') return [-LOG.kuchli * 1.1, 'ism qoʻshimchasi'];
    d = lugat(oz[1]); if (d) return [d * LOG.kuchli, 'ismlar lugʻati'];
    if (IKKALA.has(oz[1])) return [0, ''];
    const [ich] = qosh(oz[1]); return [ich * 0.85, 'ism qoʻshimchasi'];
  }
  // Qoʻshma ism: Abdu-, Muhammad-, Gul-, Oy- …
  if (/^(abdu|abu|muxammad|saidm?|mir|xoji|shox|sher|bobo|toxta|eshm|tosh(?!b)|nor(?!x)|xol(?!x|b|i))/.test(b) && !/a$/.test(b)) return [-LOG.orta * 1.15, 'ism boshi'];
  if (/^(gul|oy(?!bek)|bibi|zeb|max?li|moxi)/.test(b)) return [LOG.orta * 1.15, 'ism boshi'];
  return qosh(b);
}
function qosh(b) {
  if (ERKAK_QOSH.test(b)) return [-LOG.kuchli * 0.9, 'ism qoʻshimchasi'];
  if (AYOL_QOSH.test(b)) return [LOG.kuchli * 0.9, 'ism qoʻshimchasi'];
  // Arabcha juft ismlar: Karim — Karima, Nodir — Nodira
  if (/a$/.test(b) && ERKAK.has(`${b.slice(0, -1)}o`)) return [-LOG.kuchli, 'ismlar lugʻati']; // Mustafa — Mustafo
  if (/a$/.test(b) && ERKAK.has(b.slice(0, -1))) return [LOG.kuchli, 'ism juftligi'];
  if (AYOL.has(`${b}a`)) return [-LOG.kuchli, 'ism juftligi'];
  if (/(iya|ida|ina|ira|ora|oza|uza|ona|ana|ila|ola|ifa|afa|ima|ama|uda|ada|isa|osa)$/.test(b)) return [LOG.orta * 1.1, 'ism oxiri'];
  if (/a$/.test(b)) return [LOG.orta * 0.7, 'ism oxiri'];
  if (/[bdfgjklmnpqrstvxz]$|ch$|sh$/.test(b) && b.length > 2) return [-LOG.past * 1.05, 'ism oxiri'];
  return [0, ''];
}
export const CHEGARA = 0.9; // shundan past boʻlsa ilova soʻraydi
export function jinsAniqla(toliq) {
  const sozlar = iz(toliq).split(' ').filter(Boolean);
  let sum = 0, eng = 0, sabab = '', ismBor = false;
  const qoy = (d, s) => { sum += d; if (Math.abs(d) > eng) { eng = Math.abs(d); sabab = s; } };
  for (const w of sozlar) {
    if (w.length < 2) continue;
    if (/(ovna|evna)$|^(qizi|kizi)$/.test(w)) { qoy(LOG.aniq, 'otasining ismi'); continue; }
    if (/(ovich|evich)$|^(ogli|ugli|uli)$/.test(w)) { qoy(-LOG.aniq, 'otasining ismi'); continue; }
    if (sozlar.length > 1 && /(ova|eva)$/.test(w) && w.length > 4) { qoy(LOG.aniq, 'familiyasi'); continue; }
    if (sozlar.length > 1 && /(ov|ev)$/.test(w) && w.length > 4) { qoy(-LOG.aniq, 'familiyasi'); continue; }
    if (sozlar.length > 1 && AYOL_UNVON.test(w)) { qoy(LOG.kuchli * 1.2, 'unvoni'); continue; }
    if (sozlar.length > 1 && ERKAK_UNVON.test(w)) { qoy(-LOG.kuchli * 0.8, 'unvoni'); continue; }
    if (sozlar[sozlar.indexOf(w) - 1] === 'ibn' || sozlar[sozlar.indexOf(w) + 1] === 'qizi' || sozlar[sozlar.indexOf(w) + 1] === 'ogli') continue; // otasining ismi, oʻziniki emas
    const [d, s] = ismDalil(w); qoy(ismBor ? d * 0.4 : d, s); ismBor ||= d !== 0;
  }
  const p = 1 / (1 + Math.exp(-Math.abs(sum))), j = sum > 0 ? 'a' : sum < 0 ? 'e' : '';
  return { j: p >= CHEGARA ? j : '', taxmin: j, ishonch: Math.round(p * 100) / 100, sabab };
}
