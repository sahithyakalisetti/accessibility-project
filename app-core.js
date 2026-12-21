/* =====================================================================
   1) FIREBASE SETUP — paste your project's web config below.
   Firebase console → Project settings → Your apps → Web app → SDK config.
   Needed in the project: Firestore Database (+ Cloud Storage only if FIREBASE_IMAGE_STORE is
   "storage") and Anonymous sign-in if your security rules require a signed-in user. Until the keys are filled in, the app runs in
   LOCAL MODE (browser storage only). The ☁ chip in the bottom bar shows the sync status;
   tap it for diagnostics and a test write.
   ===================================================================== */
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyAJn4lVeXQKNJqdTjNZAEnGvix4VxEUt7I",
  authDomain: "talktogetherr.firebaseapp.com",
  projectId: "talktogetherr",
  storageBucket: "talktogetherr.firebasestorage.app",
  messagingSenderId: "459292695524",
  appId: "1:459292695524:web:3b519ac8342a7ac16cc5f1",
  measurementId: "G-XVVPC3RX0Q"
};
const FIREBASE_DOC_PATH   = ["talktogether", "state"];  // Firestore: collection, document
const FIREBASE_IMAGE_STORE = "firestore";                // "firestore" = images kept in Firestore (no Cloud Storage / paid plan needed); "storage" = Cloud Storage
const FIREBASE_IMAGE_DIR   = "talktogether-images";      // Firestore collection (or Storage folder) that holds the images
const FIREBASE_SDK        = "10.12.2";                   // SDK version
const FIREBASE_ANON_AUTH  = true;                        // try anonymous sign-in (harmless if not enabled)
const FIREBASE_ENABLED = !!FIREBASE_CONFIG.apiKey && !FIREBASE_CONFIG.apiKey.startsWith("YOUR_");
const IMAGE_SIZE = 256;   // every uploaded image is compressed to 256x256
const HOLD_MS = 700;      // how long admin "hold" controls must be held

/* =====================================================================
   2) ASL SIGN VIDEOS — WLASL (Word-Level American Sign Language) dataset on Hugging Face.
   No API key: when an enabled user's visible icon has no saved result, the app downloads the word
   index (~10 MB) on demand. Staff can also use Choose / Auto-fill. Only video URLs and no-match
   results are saved, never the files; Cache Storage reuses the index across visits where supported.
   NOTE: the dataset is licensed for academic / computational use only — check that your use
   (e.g. a classroom or commercial deployment) is permitted, or swap in a licensed source.
   ===================================================================== */
const ASL_ENABLED = true;   // false = never contact the dataset (saved signs still play)
const ASL_SOURCE = {
  name:      "WLASL dataset (Voxel51 on Hugging Face)",
  creditUrl: "https://huggingface.co/datasets/Voxel51/WLASL",
  license:   "Licensed for academic and computational use only.",
  base:      "https://huggingface.co/datasets/Voxel51/WLASL/resolve/main/",
  index:     "samples.json",
  maxClips:  12
};
const ASL_CACHE_NAME = "talktogether-wlasl-v1";
/* Pre-vetted sign links shipped with the app (so the API isn't called for common words).
   key = lowercase English word → {url:"https://…", title:"optional"}.  The "Sign videos" tool
   in the Data menu can export the current list so you can paste it here. */
const SIGN_SEED = {
  /* "eat": {url:"https://example.com/eat.mp4"}, */
};

/* =====================================================================
   3) QUICK / RECOMMENDED LISTS — EASY TO EDIT
   Each entry is either a word id from the VOCAB table further down (these translate
   automatically and carry their picture), or a pair ["🍕","pizza"] for a custom word.
   ===================================================================== */
const QUICK_PICKS = {
  choice:   ["eat","drink","bathroom","help","stop","play","finished","toy","tv","music","rest","outside","sad","happy","tired","snack","water","washhands","home","school"],
  schedule: [["🌅","Morning meeting"],"reading","math",["🧹","Jobs"],"art","music",["🏃","PE"],["💻","Media"],"lunch","recess"],
  lunch:    [["🍗","Chicken nuggets"],["🥪","Chicken sandwich"],["🍔","Hamburger"],["🌮","Chicken tacos"],["🧀","Grilled cheese"],["🧀","Mozzarella sticks"],["🍝","Lasagna"],["🍕","Pizza"]],
  behaviors:[["🤲","Keep hands to self"],["💬","Use kind words"],["👂","Follow directions"],"wait","help","cleanup","stop","finished","please"]
};
const QUICK_RECOMMENDED_LIMIT = 10;

/* =====================================================================
   4) PAGE PRESETS for My Choices (ids from VOCAB). `cat` links the page to a Talk category:
   icons on that page are automatically offered in Talk (food, drink, play, feel, places).
   ===================================================================== */
const PAGE_PRESETS = [
  {key:"needs",   cat:null,     ids:["eat","drink","bathroom","help","break","stop"]},
  {key:"feelings",cat:"feel",   ids:["happy","sad","angry","tired","scared","sick"]},
  {key:"food",    cat:"food",   ids:["apple","banana","cheese","sandwich","cookie","pizza"]},
  {key:"drinks",  cat:"drink",  ids:["water","juice","milk","soda","lemonade","tea"]},
  {key:"play",    cat:"play",   ids:["toy","computer","outside","music","tv","game"]},
  {key:"places",  cat:"places", ids:["home","school","bathroom","outside","car","bus"]},
  {key:"yesno",   cat:null,     ids:["yes","no","more","finished","please","thanks"]},
  {key:"school",  cat:null,     ids:["book","pencil","reading","writing","math","art"]},
  {key:"behaviors",cat:null,    ids:["wait","help","cleanup","stop","finished","please"]}
];
const CAT_KEYS=["","food","drink","play","feel","places"];

/* =====================================================================
   5) LANGUAGES (10 most widely spoken). [code, native name, voice locale, right-to-left]
   ===================================================================== */
const LANGS=[["en","English","en-US",0],["zh","中文","zh-CN",0],["hi","हिन्दी","hi-IN",0],["es","Español","es-ES",0],["fr","Français","fr-FR",0],["ar","العربية","ar-SA",1],["bn","বাংলা","bn-BD",0],["pt","Português","pt-BR",0],["ru","Русский","ru-RU",0],["ur","اردو","ur-PK",1]];
const LI=Object.fromEntries(LANGS.map((l,i)=>[l[0],i]));

/* =====================================================================
   6) VOCAB — one row per word:  id|emoji|part of speech|replace-group|en|zh|hi|es|fr|ar|bn|pt|ru|ur
   Parts of speech: P people, V actions, A describing, N things/places, S social, Q questions,
   F little words, E schedule events.   Add a row to add a word in all languages.
   ===================================================================== */
const V={};
`I|🧍|P|pron|I|我|मैं|yo|je|أنا|আমি|eu|я|میں
me|👈|P|pron|me|我|मुझे|me|moi|لي|আমাকে|me|мне|مجھے
my|🙋|P||my|我的|मेरा|mi|mon|ملكي|আমার|meu|мой|میرا
we|👥|P|pron|we|我们|हम|nosotros|nous|نحن|আমরা|nós|мы|ہم
you|🧑‍🤝‍🧑|P|pron|you|你|आप|tú|tu|أنت|তুমি|você|ты|آپ
want|🤲|V||want|想要|चाहिए|quiero|veux|أريد|চাই|quero|хочу|چاہیے
need|❗|V||need|需要|ज़रूरत है|necesito|ai besoin|أحتاج|দরকার|preciso|нужно|ضرورت ہے
feel|🙂|V||feel|感觉|महसूस|siento|ressens|أشعر|অনুভব করি|sinto|чувствую|محسوس
am|👤|V||am|是|हूँ|estoy|suis|أنا|আছি|estou|есть|ہوں
eat|🍽️|V||eat|吃|खाना|comer|manger|أكل|খাওয়া|comer|есть|کھانا
toeat|🍽️|V||to eat|吃|खाना|comer|manger|أكل|খাওয়া|comer|есть|کھانا
drink|🥤|V||drink|喝|पीना|beber|boire|شرب|পান করা|beber|пить|پینا
todrink|🥤|V||to drink|喝|पीना|beber|boire|شرب|পান করা|beber|пить|پینا
play|🎮|V||play|玩|खेलना|jugar|jouer|لعب|খেলা|brincar|играть|کھیلنا
toplay|🎮|V||to play|玩|खेलना|jugar|jouer|لعب|খেলা|brincar|играть|کھیلنا
go|➡️|V||go|去|जाना|ir|aller|ذهاب|যাওয়া|ir|идти|جانا
togo|➡️|V||to go|去|जाना|ir|aller|ذهاب|যাওয়া|ir|идти|جانا
say|💬|V||say|说|कहना|decir|dire|قول|বলা|dizer|сказать|کہنا
like|❤️|V||like|喜欢|पसंद|me gusta|aime|أحب|পছন্দ করি|gosto|люблю|پسند
dont|👎|V||don't like|不喜欢|पसंद नहीं|no me gusta|n'aime pas|لا أحب|পছন্দ করি না|não gosto|не люблю|پسند نہیں
help|🆘|V||help|帮助|मदद|ayuda|aide|مساعدة|সাহায্য|ajuda|помощь|مدد
stop|🛑|V||stop|停|रुको|parar|arrêter|توقف|থামো|parar|стоп|رکو
wait|✋|V||wait|等|प्रतीक्षा करो|esperar|attendre|انتظر|অপেক্ষা|esperar|ждать|انتظار
open|🚪|V||open|打开|खोलो|abrir|ouvrir|افتح|খোলো|abrir|открыть|کھولو
close|🚪|V||close|关上|बंद करो|cerrar|fermer|أغلق|বন্ধ করো|fechar|закрыть|بند کرو
rest|🛋️|V||rest|休息|आराम|descansar|se reposer|راحة|বিশ্রাম|descansar|отдых|آرام
choose|🤔|V||choose|选择|चुनो|elegir|choisir|اختر|বেছে নাও|escolher|выбрать|چنو
finished|🙌|V||finished|完成了|खत्म|terminado|fini|انتهيت|শেষ|terminado|готово|ختم
more|➕|F||more|更多|और|más|plus|المزيد|আরও|mais|ещё|مزید
yes|✅|S|ans|yes|是|हाँ|sí|oui|نعم|হ্যাঁ|sim|да|ہاں
no|❌|S|ans|no|不|नहीं|no|non|لا|না|não|нет|نہیں
please|🙏|S||please|请|कृपया|por favor|s'il vous plaît|من فضلك|দয়া করে|por favor|пожалуйста|براہ کرم
thanks|🙏|S||thank you|谢谢|धन्यवाद|gracias|merci|شكرا|ধন্যবাদ|obrigado|спасибо|شکریہ
hello|👋|S||hello|你好|नमस्ते|hola|bonjour|مرحبا|হ্যালো|olá|привет|ہیلو
sorry|😔|S||sorry|对不起|माफ़ करना|lo siento|désolé|آسف|দুঃখিত|desculpa|извини|معاف کرنا
what|❓|Q||what|什么|क्या|qué|quoi|ماذا|কী|o quê|что|کیا
where|📍|Q||where|哪里|कहाँ|dónde|où|أين|কোথায়|onde|где|کہاں
who|👤|Q||who|谁|कौन|quién|qui|من|কে|quem|кто|کون
when|🕒|Q||when|什么时候|कब|cuándo|quand|متى|কখন|quando|когда|کب
why|🤷|Q||why|为什么|क्यों|por qué|pourquoi|لماذا|কেন|por quê|почему|کیوں
how|🛠️|Q||how|怎么|कैसे|cómo|comment|كيف|কীভাবে|como|как|کیسے
happy|😃|A|emo|happy|开心|खुश|feliz|heureux|سعيد|খুশি|feliz|счастлив|خوش
sad|😢|A|emo|sad|难过|उदास|triste|triste|حزين|দুঃখী|triste|грустно|اداس
tired|😴|A|emo|tired|累|थका हुआ|cansado|fatigué|متعب|ক্লান্ত|cansado|устал|تھکا ہوا
hungry|🍽️|A|emo|hungry|饿|भूखा|hambre|faim|جائع|ক্ষুধার্ত|fome|голоден|بھوکا
thirsty|🥤|A|emo|thirsty|渴|प्यासा|sed|soif|عطشان|তৃষ্ণার্ত|sede|хочу пить|پیاسا
scared|😨|A|emo|scared|害怕|डरा हुआ|asustado|peur|خائف|ভয় পাচ্ছি|medo|страшно|ڈرا ہوا
angry|😠|A|emo|angry|生气|गुस्सा|enojado|en colère|غاضب|রাগান্বিত|bravo|злой|غصہ
frustrated|😣|A|emo|frustrated|沮丧|निराश|frustrado|frustré|محبط|হতাশ|frustrado|расстроен|مایوس
excited|🤩|A|emo|excited|兴奋|उत्साहित|emocionado|excité|متحمس|উত্তেজিত|animado|взволнован|پرجوش
confused|😕|A|emo|confused|困惑|उलझन में|confundido|confus|مرتبك|বিভ্রান্ত|confuso|запутался|الجھن میں
sick|🤒|A|emo|sick|生病|बीमार|enfermo|malade|مريض|অসুস্থ|doente|болен|بیمار
ready|👍|A|emo|ready|准备好了|तैयार|listo|prêt|جاهز|প্রস্তুত|pronto|готов|تیار
notready|⏳|A|emo|not ready|没准备好|तैयार नहीं|no listo|pas prêt|غير جاهز|প্রস্তুত নয়|não pronto|не готов|تیار نہیں
good|👍|A||good|好|अच्छा|bueno|bon|جيد|ভালো|bom|хорошо|اچھا
bad|👎|A||bad|坏|बुरा|malo|mauvais|سيئ|খারাপ|ruim|плохо|برا
same|🟰|A||same|一样|वही|igual|pareil|نفس|একই|igual|то же|ایک جیسا
different|🔀|A||different|不同|अलग|diferente|différent|مختلف|আলাদা|diferente|другой|مختلف
fast|🏃|A||fast|快|तेज़|rápido|rapide|سريع|দ্রুত|rápido|быстро|تیز
slow|🐢|A||slow|慢|धीमा|lento|lent|بطيء|ধীর|devagar|медленно|آہستہ
big|🐘|A||big|大|बड़ा|grande|grand|كبير|বড়|grande|большой|بڑا
little|🐜|A||little|小|छोटा|pequeño|petit|صغير|ছোট|pequeno|маленький|چھوٹا
food|🍎|N|food|food|食物|खाना|comida|nourriture|طعام|খাবার|comida|еда|کھانا
bathroom|🚻|N|place|bathroom|厕所|शौचालय|baño|toilettes|حمام|বাথরুম|banheiro|туалет|باتھ روم
home|🏠|N|place|home|家|घर|casa|maison|بيت|বাড়ি|casa|дом|گھر
school|🏫|N|place|school|学校|स्कूल|escuela|école|مدرسة|স্কুল|escola|школа|اسکول
outside|🌳|N|place|outside|外面|बाहर|afuera|dehors|خارج|বাইরে|fora|на улице|باہر
vacation|🏖️|N|place|vacation|度假|छुट्टी|vacaciones|vacances|إجازة|ছুটি|férias|отпуск|چھٹی
car|🚗|N|place|car|汽车|कार|carro|voiture|سيارة|গাড়ি|carro|машина|گاڑی
bus|🚌|N|place|bus|公共汽车|बस|autobús|bus|حافلة|বাস|ônibus|автобус|بس
people|👥|N||people|人们|लोग|gente|gens|ناس|মানুষ|pessoas|люди|لوگ
family|👨‍👩‍👧|N||family|家人|परिवार|familia|famille|عائلة|পরিবার|família|семья|خاندان
friend|🧑‍🤝‍🧑|N||friend|朋友|दोस्त|amigo|ami|صديق|বন্ধু|amigo|друг|دوست
time|🕒|N||time|时间|समय|tiempo|temps|وقت|সময়|tempo|время|وقت
music|🎵|N||music|音乐|संगीत|música|musique|موسيقى|গান|música|музыка|موسیقی
toy|🧸|N||toy|玩具|खिलौना|juguete|jouet|لعبة|খেলনা|brinquedo|игрушка|کھلونا
computer|💻|N||computer|电脑|कंप्यूटर|computadora|ordinateur|حاسوب|কম্পিউটার|computador|компьютер|کمپیوٹر
tv|📺|N||TV|电视|टीवी|tele|télé|تلفاز|টিভি|TV|телевизор|ٹی وی
game|🎲|N||game|游戏|खेल|juego|jeu|ألعاب|গেম|jogo|игра|گیم
break|⏸️|N||break|休息一下|ब्रेक|descanso|pause|استراحة|বিরতি|pausa|перерыв|وقفہ
pain|🩹|N||pain|疼|दर्द|dolor|douleur|ألم|ব্যথা|dor|боль|درد
doctor|🩺|N||doctor|医生|डॉक्टर|médico|médecin|طبيب|ডাক্তার|médico|врач|ڈاکٹر
the|🔤|F||the|这|यह|el|le|ال|টি|o|этот|یہ
ball|⚽|N||ball|球|गेंद|pelota|balle|كرة|বল|bola|мяч|گیند
is|🟰|V||is|是|है|es|est|هو|হয়|é|есть|ہے
green|🟢|A||green|绿色|हरा|verde|vert|أخضر|সবুজ|verde|зелёный|سبز
dontwant|🙅|V||don't want|不要|नहीं चाहिए|no quiero|ne veux pas|لا أريد|চাই না|não quero|не хочу|نہیں چاہتا
book|📖|N||book|书|किताब|libro|livre|كتاب|বই|livro|книга|کتاب
pencil|✏️|N||pencil|铅笔|पेंसिल|lápiz|crayon|قلم رصاص|পেন্সিল|lápis|карандаш|پنسل
and|➕|F||and|和|और|y|et|و|এবং|e|и|اور
or|🔀|F||or|或|या|o|ou|أو|বা|ou|или|یا
but|↔️|F||but|但是|लेकिन|pero|mais|لكن|কিন্তু|mas|но|لیکن
because|💬|F||because|因为|क्योंकि|porque|parce que|لأن|কারণ|porque|потому что|کیونکہ
not|❌|F||not|不|नहीं|no|pas|ليس|না|não|не|نہیں
in|📥|F||in|里|में|en|dans|في|মধ্যে|em|в|میں
on|⬆️|F||on|上|पर|sobre|sur|على|উপর|sobre|на|پر
up|⬆️|F||up|上|ऊपर|arriba|haut|فوق|উপরে|cima|вверх|اوپر
down|⬇️|F||down|下|नीचे|abajo|bas|تحت|নিচে|baixo|вниз|نیچے
with|🤝|F||with|一起|के साथ|con|avec|مع|সাথে|com|с|کے ساتھ
for|➡️|F||for|给|के लिए|para|pour|ل|জন্য|para|для|کے لیے
out|🚪|F||out|出去|बाहर|fuera|dehors|إلى الخارج|বাইরে|fora|наружу|باہر
to|➡️|F||to|到|को|a|à|إلى|দিকে|para|к|کو
now|⏱️|F||now|现在|अभी|ahora|maintenant|الآن|এখন|agora|сейчас|ابھی
today|📅|F||today|今天|आज|hoy|aujourd'hui|اليوم|আজ|hoje|сегодня|آج
tomorrow|📅|F||tomorrow|明天|कल|mañana|demain|غدا|আগামীকাল|amanhã|завтра|کل
later|⏳|F||later|以后|बाद में|luego|plus tard|لاحقا|পরে|depois|позже|بعد میں
apple|🍎|N|food|apple|苹果|सेब|manzana|pomme|تفاحة|আপেল|maçã|яблоко|سیب
banana|🍌|N|food|banana|香蕉|केला|plátano|banane|موزة|কলা|banana|банан|کیلا
cheese|🧀|N|food|cheese|奶酪|पनीर|queso|fromage|جبن|পনির|queijo|сыр|پنیر
sandwich|🥪|N|food|sandwich|三明治|सैंडविच|sándwich|sandwich|ساندويتش|স্যান্ডউইচ|sanduíche|бутерброд|سینڈوچ
cookie|🍪|N|food|cookie|饼干|कुकी|galleta|biscuit|كوكيز|কুকি|biscoito|печенье|کوکی
orange|🍊|N|food|orange|橙子|संतरा|naranja|orange|برتقالة|কমলা|laranja|апельсин|سنگترہ
grapes|🍇|N|food|grapes|葡萄|अंगूर|uvas|raisin|عنب|আঙুর|uvas|виноград|انگور
strawberry|🍓|N|food|strawberry|草莓|स्ट्रॉबेरी|fresa|fraise|فراولة|স্ট্রবেরি|morango|клубника|سٹرابیری
watermelon|🍉|N|food|watermelon|西瓜|तरबूज़|sandía|pastèque|بطيخ|তরমুজ|melancia|арбуз|تربوز
carrots|🥕|N|food|carrots|胡萝卜|गाजर|zanahorias|carottes|جزر|গাজর|cenouras|морковь|گاجر
broccoli|🥦|N|food|broccoli|西兰花|ब्रोकली|brócoli|brocoli|بروكلي|ব্রকলি|brócolis|брокколи|بروکلی
corn|🌽|N|food|corn|玉米|मक्का|maíz|maïs|ذرة|ভুট্টা|milho|кукуруза|مکئی
potato|🥔|N|food|potato|土豆|आलू|papa|pomme de terre|بطاطس|আলু|batata|картофель|آلو
fries|🍟|N|food|fries|薯条|फ्राइज़|papas fritas|frites|بطاطس مقلية|ফ্রাইস|batata frita|картофель фри|فرائز
pizza|🍕|N|food|pizza|披萨|पिज़्ज़ा|pizza|pizza|بيتزا|পিজ্জা|pizza|пицца|پیزا
chicken|🍗|N|food|chicken|鸡肉|चिकन|pollo|poulet|دجاج|মুরগি|frango|курица|چکن
nuggets|🍗|N|food|nuggets|鸡块|नगेट्स|nuggets de pollo|nuggets|ناجتس|নাগেটস|nuggets|наггетсы|نگٹس
hotdog|🌭|N|food|hot dog|热狗|हॉट डॉग|perrito caliente|hot-dog|هوت دوغ|হট ডগ|cachorro-quente|хот-дог|ہاٹ ڈاگ
burger|🍔|N|food|burger|汉堡|बर्गर|hamburguesa|hamburger|برغر|বার্গার|hambúrguer|бургер|برگر
pasta|🍝|N|food|pasta|意大利面|पास्ता|pasta|pâtes|معكرونة|পাস্তা|macarrão|макароны|پاستا
noodles|🍜|N|food|noodles|面条|नूडल्स|fideos|nouilles|نودلز|নুডলস|talharim|лапша|نوڈلز
rice|🍚|N|food|rice|米饭|चावल|arroz|riz|أرز|ভাত|arroz|рис|چاول
bread|🍞|N|food|bread|面包|रोटी|pan|pain|خبز|রুটি|pão|хлеб|روٹی
egg|🍳|N|food|egg|鸡蛋|अंडा|huevo|œuf|بيضة|ডিম|ovo|яйцо|انڈا
yogurt|🥣|N|food|yogurt|酸奶|दही|yogur|yaourt|زبادي|দই|iogurte|йогурт|دہی
cereal|🥣|N|food|cereal|麦片|अनाज|cereal|céréales|حبوب الإفطار|সিরিয়াল|cereal|хлопья|اناج
soup|🥣|N|food|soup|汤|सूप|sopa|soupe|حساء|স্যুপ|sopa|суп|سوپ
salad|🥗|N|food|salad|沙拉|सलाद|ensalada|salade|سلطة|স্যালাড|salada|салат|سلاد
pancakes|🥞|N|food|pancakes|煎饼|पैनकेक|panqueques|crêpes|فطائر|প্যানকেক|panquecas|блины|پین کیک
peanutbutter|🥜|N|food|peanut butter|花生酱|मूंगफली का मक्खन|mantequilla de maní|beurre de cacahuète|زبدة الفول السوداني|পিনাট বাটার|pasta de amendoim|арахисовая паста|مونگ پھلی کا مکھن
icecream|🍦|N|food|ice cream|冰淇淋|आइसक्रीम|helado|glace|آيس كريم|আইসক্রিম|sorvete|мороженое|آئس کریم
cake|🍰|N|food|cake|蛋糕|केक|pastel|gâteau|كعكة|কেক|bolo|торт|کیک
crackers|🍘|N|food|crackers|苏打饼干|क्रैकर्स|galletas saladas|biscuits salés|مقرمشات|ক্র্যাকার|bolachas|крекеры|کریکرز
popcorn|🍿|N|food|popcorn|爆米花|पॉपकॉर्न|palomitas|pop-corn|فشار|পপকর্ন|pipoca|попкорн|پاپ کارن
pretzel|🥨|N|food|pretzel|椒盐脆饼|प्रेट्ज़ेल|pretzel|bretzel|بريتزل|প্রেটজেল|pretzel|крендель|پریٹزل
snack|🍿|N|food|snack|零食|स्नैक|bocadillo|collation|وجبة خفيفة|স্ন্যাক|lanche|перекус|اسنیک
water|💧|N|drink|water|水|पानी|agua|eau|ماء|পানি|água|вода|پانی
juice|🧃|N|drink|juice|果汁|जूस|jugo|jus|عصير|জুস|suco|сок|جوس
milk|🥛|N|drink|milk|牛奶|दूध|leche|lait|حليب|দুধ|leite|молоко|دودھ
soda|🥤|N|drink|soda|汽水|सोडा|refresco|soda|صودا|সোডা|refrigerante|газировка|سوڈا
lemonade|🍋|N|drink|lemonade|柠檬水|नींबू पानी|limonada|limonade|عصير ليمون|লেমনেড|limonada|лимонад|لیمونیڈ
tea|🍵|N|drink|tea|茶|चाय|té|thé|شاي|চা|chá|чай|چائے
hotchoc|☕|N|drink|hot chocolate|热巧克力|हॉट चॉकलेट|chocolate caliente|chocolat chaud|شوكولاتة ساخنة|হট চকলেট|chocolate quente|горячий шоколад|ہاٹ چاکلیٹ
smoothie|🥤|N|drink|smoothie|奶昔|स्मूदी|batido|smoothie|سموذي|স্মুদি|vitamina|смузи|سموتھی
chocmilk|🥛|N|drink|chocolate milk|巧克力牛奶|चॉकलेट दूध|leche con chocolate|lait chocolaté|حليب بالشوكولاتة|চকলেট দুধ|leite com chocolate|шоколадное молоко|چاکلیٹ دودھ
wakeup|🛏️|E||wake up|起床|उठना|despertar|se réveiller|الاستيقاظ|ঘুম থেকে ওঠা|acordar|проснуться|جاگنا
brushteeth|🪥|E||brush teeth|刷牙|दांत साफ़ करना|cepillarse los dientes|se brosser les dents|تنظيف الأسنان|দাঁত ব্রাশ|escovar os dentes|чистить зубы|دانت صاف کرنا
getdressed|👕|E||get dressed|穿衣服|कपड़े पहनना|vestirse|s'habiller|ارتداء الملابس|জামা পরা|vestir-se|одеться|کپڑے پہننا
breakfast|🍳|E||breakfast|早餐|नाश्ता|desayuno|petit-déjeuner|الفطور|সকালের নাস্তা|café da manhã|завтрак|ناشتہ
backpack|🎒|E||backpack|书包|बस्ता|mochila|sac à dos|حقيبة|ব্যাগ|mochila|рюкзак|بستہ
reading|📚|E||reading|阅读|पढ़ना|lectura|lecture|قراءة|পড়া|leitura|чтение|پڑھنا
writing|✏️|E||writing|写字|लिखना|escritura|écriture|كتابة|লেখা|escrita|письмо|لکھنا
math|🔢|E||math|数学|गणित|matemáticas|maths|رياضيات|গণিত|matemática|математика|ریاضی
art|🎨|E||art|美术|कला|arte|art|فن|শিল্পকলা|arte|рисование|آرٹ
gym|🏃|E||gym|体育|व्यायाम|gimnasio|sport|رياضة|ব্যায়াম|educação física|физкультура|ورزش
washhands|🧼|E||wash hands|洗手|हाथ धोना|lavarse las manos|se laver les mains|غسل اليدين|হাত ধোয়া|lavar as mãos|мыть руки|ہاتھ دھونا
lunch|🍽️|E||lunch|午餐|दोपहर का खाना|almuerzo|déjeuner|الغداء|দুপুরের খাবার|almoço|обед|دوپہر کا کھانا
recess|🌳|E||recess|课间休息|खेल का समय|recreo|récréation|استراحة اللعب|খেলার বিরতি|recreio|перемена|وقفہ
centers|🧩|E||centers|学习中心|सीखने के केंद्र|centros|ateliers|محطات التعلم|শেখার কেন্দ্র|centros|центры|لرننگ سینٹر
calmtime|🧘|E||calm time|安静时间|शांत समय|tiempo de calma|temps calme|وقت الهدوء|শান্ত সময়|hora de calma|время покоя|پرسکون وقت
speech|🗣️|E||speech|言语课|वाक् थेरेपी|terapia del habla|orthophonie|علاج النطق|স্পিচ থেরাপি|fonoaudiologia|логопед|سپیچ تھراپی
nurse|🩺|E||nurse|校医|नर्स|enfermería|infirmière|الممرضة|নার্স|enfermeira|медсестра|نرس
cleanup|🧹|E||clean up|收拾|सफ़ाई करना|recoger|ranger|ترتيب|পরিষ্কার করা|arrumar|уборка|صفائی
coaton|🧥|E||coat on|穿外套|कोट पहनना|ponerse el abrigo|mettre son manteau|ارتداء المعطف|কোট পরা|colocar o casaco|надеть куртку|کوٹ پہننا
gohome|🏠|E||go home|回家|घर जाना|ir a casa|rentrer|العودة للمنزل|বাড়ি যাওয়া|ir para casa|домой|گھر جانا
bath|🛁|E||bath|洗澡|नहाना|bañarse|bain|حمام|স্নান|banho|ванна|نہانا
nap|😴|E||nap|午睡|झपकी|siesta|sieste|قيلولة|ঘুম|soneca|тихий час|قیلولہ
freetime|🎮|E||free time|自由时间|खाली समय|tiempo libre|temps libre|وقت حر|অবসর সময়|tempo livre|свободное время|فارغ وقت
movie|🎬|E||movie|电影|फ़िल्म|película|film|فيلم|সিনেমা|filme|фильм|فلم
dinner|🥣|E||dinner|晚餐|रात का खाना|cena|dîner|العشاء|রাতের খাবার|jantar|ужин|رات کا کھانا
circle|⭕|E||circle time|圈圈时间|सर्कल टाइम|círculo|cercle|وقت الحلقة|সার্কেল টাইম|roda|круг|سرکل ٹائم
bedtime|🌙|E||bedtime|睡觉|सोने का समय|hora de dormir|heure du coucher|وقت النوم|ঘুমের সময়|hora de dormir|отбой|سونے کا وقت
therapy|🧠|E||therapy|治疗|थेरेपी|terapia|thérapie|علاج|থেরাপি|terapia|терапия|تھراپی`.split("\n").forEach(r=>{const f=r.split("|");V[f[0]]={em:f[1],pos:f[2],g:f[3],tr:f.slice(4)}});

/* ---------- interface strings:  key|en|zh|hi|es|fr|ar|bn|pt|ru|ur   ({x} etc. are filled in) ---------- */
const UIS={};
`back|Back|返回|वापस|Atrás|Retour|رجوع|পেছনে|Voltar|Назад|واپس
more|More|更多|और|Más|Plus|المزيد|আরও|Mais|Ещё|مزید
home|Home|首页|होम|Inicio|Accueil|الرئيسية|হোম|Início|Главная|ہوم
play|Play|播放|चलाएँ|Reproducir|Lire|تشغيل|চালান|Tocar|Воспроизвести|چلائیں
close|Close|关闭|बंद करें|Cerrar|Fermer|إغلاق|বন্ধ করুন|Fechar|Закрыть|بند کریں
welcome|Welcome to TalkTogether|欢迎使用 TalkTogether|TalkTogether में आपका स्वागत है|Bienvenido a TalkTogether|Bienvenue sur TalkTogether|مرحبًا بك في TalkTogether|TalkTogether-এ স্বাগতম|Bem-vindo ao TalkTogether|Добро пожаловать в TalkTogether|TalkTogether میں خوش آمدید
who|Who is using TalkTogether?|谁在使用 TalkTogether？|कौन TalkTogether का उपयोग कर रहा है?|¿Quién usa TalkTogether?|Qui utilise TalkTogether ?|من يستخدم TalkTogether؟|কে TalkTogether ব্যবহার করছে?|Quem está usando o TalkTogether?|Кто использует TalkTogether?|TalkTogether کون استعمال کر رہا ہے؟
choices|My Choices|我的选择|मेरे विकल्प|Mis opciones|Mes choix|اختياراتي|আমার পছন্দ|Minhas escolhas|Мой выбор|میرے انتخاب
goal|Working Towards|努力目标|लक्ष्य की ओर|Trabajando hacia|Objectif|أعمل من أجل|লক্ষ্যের দিকে|Trabalhando para|Моя цель|ہدف کی طرف
schedule|Schedule|日程|कार्यक्रम|Horario|Emploi du temps|الجدول|সময়সূচি|Agenda|Расписание|شیڈول
lunch|Lunch|午餐|दोपहर का खाना|Almuerzo|Déjeuner|الغداء|দুপুরের খাবার|Almoço|Обед|دوپہر کا کھانا
talk|Talk|说话|बात करें|Hablar|Parler|تحدث|কথা বলুন|Falar|Говорить|بات کریں
firstthen|First–Then|先…然后…|पहले–फिर|Primero–Luego|D'abord–Puis|أولاً–ثم|আগে–তারপর|Primeiro–Depois|Сначала–Потом|پہلے–پھر
ifthen|If–Then|如果…就…|अगर–तो|Si–Entonces|Si–Alors|إذا–إذن|যদি–তাহলে|Se–Então|Если–То|اگر–تو
first|First|先|पहले|Primero|D'abord|أولاً|আগে|Primeiro|Сначала|پہلے
then|Then|然后|फिर|Luego|Puis|ثم|তারপর|Depois|Потом|پھر
if|If|如果|अगर|Si|Si|إذا|যদি|Se|Если|اگر
firstsay|First {a}, then {b}|先{a}，然后{b}|पहले {a}, फिर {b}|Primero {a}, luego {b}|D'abord {a}, puis {b}|أولاً {a}، ثم {b}|আগে {a}, তারপর {b}|Primeiro {a}, depois {b}|Сначала {a}, потом {b}|پہلے {a}، پھر {b}
ifsay|If {a}, then {b}|如果{a}，就{b}|अगर {a}, तो {b}|Si {a}, entonces {b}|Si {a}, alors {b}|إذا {a}، إذن {b}|যদি {a}, তাহলে {b}|Se {a}, então {b}|Если {a}, то {b}|اگر {a}، تو {b}
workingtowards|I am working towards:|我正在努力争取：|मैं इसके लिए काम कर रहा हूँ:|Estoy trabajando para:|Je travaille pour :|أنا أعمل من أجل:|আমি এর জন্য কাজ করছি:|Estou trabalhando para:|Я работаю ради:|میں اس کے لیے کوشش کر رہا ہوں:
starhint|{n} of {t} — tap the outlined square|{n}/{t} — 点击带框的方块|{t} में से {n} — बॉक्स पर टैप करें|{n} de {t}: toca el cuadro marcado|{n} sur {t} : touche la case entourée|{n} من {t} — اضغط على المربع المحدد|{t} এর মধ্যে {n} — চিহ্নিত ঘরে ট্যাপ করুন|{n} de {t} — toque no quadrado destacado|{n} из {t} — нажми на выделенный квадрат|{t} میں سے {n} — نشان زدہ خانے کو دبائیں
youdidit|You did it!|你做到了！|आपने कर दिखाया!|¡Lo lograste!|Tu as réussi !|أحسنت!|তুমি পেরেছ!|Você conseguiu!|Ты справился!|آپ نے کر دکھایا!
todo|To do|待办|करने को|Por hacer|À faire|المهام|করণীয়|A fazer|Сделать|کرنے کے کام
done|Done|已完成|हो गया|Hecho|Fait|تم|হয়ে গেছে|Feito|Готово|ہو گیا
alldone|All done!|全部完成！|सब हो गया!|¡Todo listo!|Tout est fait !|تم كل شيء!|সব শেষ!|Tudo pronto!|Всё готово!|سب ہو گیا!
schednotset|Today's schedule isn't set yet|今天的日程还没设置|आज का कार्यक्रम अभी तय नहीं है|El horario de hoy aún no está listo|L'emploi du temps d'aujourd'hui n'est pas prêt|لم يتم تحديد جدول اليوم بعد|আজকের সময়সূচি এখনও ঠিক করা হয়নি|A agenda de hoje ainda não foi definida|Расписание на сегодня ещё не задано|آج کا شیڈول ابھی طے نہیں ہوا
lunchnotset|Lunch isn't set yet|午餐还没设置|दोपहर का खाना अभी तय नहीं है|El almuerzo aún no está listo|Le déjeuner n'est pas prêt|لم يتم تحديد الغداء بعد|দুপুরের খাবার এখনও ঠিক করা হয়নি|O almoço ainda não foi definido|Обед ещё не выбран|دوپہر کا کھانا ابھی طے نہیں ہوا
askadult|An adult needs to set this up.|需要大人来设置。|किसी वयस्क को इसे सेट करना होगा।|Un adulto debe configurarlo.|Un adulte doit le configurer.|يحتاج شخص بالغ إلى إعداد هذا.|একজন প্রাপ্তবয়স্ককে এটি সেট করতে হবে।|Um adulto precisa configurar isso.|Это должен настроить взрослый.|کسی بالغ کو یہ ترتیب دینا ہوگا۔
setgoal|Ask an adult to set a goal.|请大人帮忙设定目标。|किसी वयस्क से लक्ष्य तय करने को कहें।|Pide a un adulto que ponga una meta.|Demande à un adulte de fixer un objectif.|اطلب من شخص بالغ تحديد هدف.|একজন প্রাপ্তবয়স্ককে লক্ষ্য ঠিক করতে বলুন।|Peça a um adulto para definir uma meta.|Попроси взрослого поставить цель.|کسی بالغ سے ہدف مقرر کرنے کو کہیں۔
people|People|人物|लोग|Personas|Personnes|الأشخاص|মানুষ|Pessoas|Люди|لوگ
general|general|通用|सामान्य|general|général|عام|সাধারণ|geral|общее|عام
untitled|untitled|未命名|बिना नाम|sin título|sans titre|بدون عنوان|শিরোনামহীন|sem título|без названия|بغیر نام
lunchsay|I want {x} please|我想要{x}，请|मुझे {x} चाहिए, कृपया|Quiero {x} por favor|Je veux {x} s'il vous plaît|أريد {x} من فضلك|আমি {x} চাই, দয়া করে|Eu quero {x} por favor|Я хочу {x}, пожалуйста|مجھے {x} چاہیے، براہ کرم
minichoices|Choices|选择|विकल्प|Opciones|Choix|خيارات|পছন্দ|Escolhas|Выбор|انتخاب
signvideo|Sign language|手语|सांकेतिक भाषा|Lengua de señas|Langue des signes|لغة الإشارة|সাইন ভাষা|Língua de sinais|Язык жестов|اشاروں کی زبان
posV|Actions|动作|क्रियाएँ|Acciones|Actions|الأفعال|কাজ|Ações|Действия|اعمال
posA|Describing|描述|वर्णन|Descripción|Description|الوصف|বর্ণনা|Descrição|Описание|وضاحت
posN|Things & places|事物和地点|चीज़ें और जगहें|Cosas y lugares|Choses et lieux|أشياء وأماكن|জিনিস ও জায়গা|Coisas e lugares|Вещи и места|چیزیں اور جگہیں
posS|Social|社交|सामाजिक|Social|Social|اجتماعي|সামাজিক|Social|Общение|سماجی
posQ|Questions|问题|प्रश्न|Preguntas|Questions|أسئلة|প্রশ্ন|Perguntas|Вопросы|سوالات
posF|Little words|小词|छोटे शब्द|Palabras pequeñas|Petits mots|كلمات صغيرة|ছোট শব্দ|Palavrinhas|Служебные слова|چھوٹے الفاظ
pg_needs|Needs|需求|ज़रूरतें|Necesidades|Besoins|الاحتياجات|প্রয়োজন|Necessidades|Нужды|ضروریات
pg_feelings|Feelings|感受|भावनाएँ|Sentimientos|Émotions|المشاعر|অনুভূতি|Sentimentos|Чувства|احساسات
pg_food|Food|食物|खाना|Comida|Nourriture|الطعام|খাবার|Comida|Еда|کھانا
pg_drinks|Drinks|饮料|पेय|Bebidas|Boissons|المشروبات|পানীয়|Bebidas|Напитки|مشروبات
pg_play|Play|玩耍|खेल|Juegos|Jeux|اللعب|খেলা|Brincar|Игры|کھیل
pg_places|Places|地点|जगहें|Lugares|Lieux|الأماكن|জায়গা|Lugares|Места|جگہیں
pg_yesno|Yes / No|是 / 否|हाँ / नहीं|Sí / No|Oui / Non|نعم / لا|হ্যাঁ / না|Sim / Não|Да / Нет|ہاں / نہیں
pg_school|School|学校|स्कूल|Escuela|École|المدرسة|স্কুল|Escola|Школа|اسکول
pg_behaviors|Behaviors|行为|व्यवहार|Comportamientos|Comportements|السلوكيات|আচরণ|Comportamentos|Поведение|رویے`.split("\n").forEach(r=>{const f=r.split("|");UIS[f[0]]=f.slice(1)});

/* =====================================================================
   CORE: helpers, preferences, state, languages, Firebase, images, speech, signs
   ===================================================================== */
const $=id=>document.getElementById(id);
const uid=()=>Math.random().toString(36).slice(2,9)+Date.now().toString(36).slice(-4);
const today=()=>new Date().toLocaleDateString("en-CA");
function h(tag,a,...kids){const e=document.createElement(tag);for(const[k,v]of Object.entries(a||{})){if(k==="class")e.className=v;else if(k==="style")e.style.cssText=v;else if(k.startsWith("on"))e[k]=v;else if(v!==false&&v!=null)e.setAttribute(k,v===true?"":v)}kids.flat(9).forEach(c=>{if(c==null||c===false)return;e.append(c.nodeType?c:document.createTextNode(c))});return e}
const clone=o=>JSON.parse(JSON.stringify(o));
let toastT;function toast(m){const t=$("toast");t.textContent=m;t.classList.add("on");clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove("on"),1600)}

let prefs={muted:false,dark:false,lang:"en"};try{Object.assign(prefs,JSON.parse(localStorage.getItem("tt_prefs")||"{}"))}catch(e){}
if(!(prefs.lang in LI))prefs.lang="en";
const savePrefs=()=>{try{localStorage.setItem("tt_prefs",JSON.stringify(prefs))}catch(e){}};
const langInfo=()=>LANGS[LI[prefs.lang]];
const isRTL=()=>!!langInfo()[3];

/* ---------- translation ---------- */
const lab=id=>{const v=V[id];return v?(v.tr[LI[prefs.lang]]||v.tr[0]):id};
function t(k,vars){const r=UIS[k];let s=r?(r[LI[prefs.lang]]||r[0]):k;if(vars)for(const[a,b]of Object.entries(vars))s=s.split("{"+a+"}").join(b);return s}
const joinWords=a=>a.join(prefs.lang==="zh"?"":" ");
const arrow=(dir)=>isRTL()?(dir==="back"?"→":"←"):(dir==="back"?"←":"→");

/* press-and-hold button: admin controls that must not be tapped by accident */
function holdBtn(label,onHold,{cls="",ms=HOLD_MS,showHold=false}={}){
  const b=h("button",{class:`hold ${cls}${showHold?" showhold":""}`},h("span",{class:"fill"}),h("span",{class:"lbl"},label));
  let tm=null;
  const start=e=>{if(e.button>0)return;b.style.setProperty("--ms",ms+"ms");b.classList.add("holding");tm=setTimeout(()=>{tm=null;b.classList.remove("holding");onHold()},ms)};
  const cancel=()=>{if(tm){clearTimeout(tm);tm=null}b.classList.remove("holding")};
  b.onpointerdown=start;b.onpointerup=cancel;b.onpointerleave=cancel;b.onpointercancel=cancel;b.oncontextmenu=e=>e.preventDefault();
  b.onclick=e=>{e.preventDefault();toast("Press and hold this button")};
  return b}

/* ---------- people avatars ---------- */
const BGS=["#f2c7a5","#bfe0c3","#efbdd3","#bfdfee","#d6cbec","#f2e3a8","#f6d3b5","#cdd9ec","#a9d6cb","#e6b1b1"];
const PEOPLE=["🧑","👦","👧","👨","👩","🧑‍🦱","👩‍🦱","🧑‍🦰","👩‍🦰","👨‍🦰","🧑‍🦳","🧑‍🦲","👱","🧔","👵","👴","🧒","👶","🧑‍🦽","🧑‍🎓"];
const TONES=[["","#f7cf46"],["🏻","#fadcbc"],["🏼","#e0bb95"],["🏽","#bf8f68"],["🏾","#9b643d"],["🏿","#594539"]];
const tone=(e,tn)=>{if(!tn)return e;const c=[...e];c.splice(1,0,tn);return c.join("")};
const avatarOf=u=>tone(u.emoji,u.skin);
function avatar(u,size=64,bg){return h("span",{class:"av",style:`--s:${size}px;background:${bg||u.bg||"#e3e7ee"}`},u.img?h("img",{src:u.img,alt:""}):(u.em||avatarOf(u)))}

/* ---------- data model ---------- */
const blankTile=()=>({label:"",emoji:"",img:null});
const blankTiles=()=>Array.from({length:6},blankTile);
const isEmptyTile=x=>!x.vid&&!x.emoji&&!x.img&&!x.label;
const newPages=()=>[{name:"",nameKey:"general",cat:null,tiles:blankTiles()}];
const blankFT=()=>({mode:"first",a:blankTile(),b:blankTile()});
const blankWorkingIfThen=()=>({enabled:false,a:blankTile(),b:blankTile()});
const newUser=(name,bg,emoji,skin,img,signs)=>({id:uid(),name,bg,emoji,skin,img:img||null,signs:signs!==false,talkMode:"simple",pages:newPages(),goal:{img:null,emoji:"",label:"",count:6,stars:0,mini:{enabled:false,tiles:blankTiles()},ifThen:blankWorkingIfThen()},ft:blankFT()});
const defaultState=()=>({v:5,users:[],guests:[],schedule:{lib:[],todayIds:[],done:[],date:""},lunch:{lib:[],todayIds:[],date:""},instructionBoards:[],signs:{}});
function migrate(s){const d=defaultState();s=Object.assign(d,s||{});s.v=5;s.schedule=Object.assign(d.schedule,s.schedule||{});s.lunch=Object.assign(d.lunch,s.lunch||{});s.instructionBoards=s.instructionBoards||[];s.signs=s.signs||{};
  s.users.forEach(u=>{u.talkMode=u.talkMode||"simple";if(u.signs===undefined)u.signs=true;
    u.pages=u.pages&&u.pages.length?u.pages:newPages();
    u.pages.forEach(p=>{if(p.nameKey===undefined){if(p.name==="general"||p.name==="untitled"){p.nameKey=p.name;p.name=""}else p.nameKey=p.name?null:"untitled"}
      if(p.cat===undefined)p.cat=null;while(p.tiles.length<6)p.tiles.push(blankTile())});
    u.goal=Object.assign({img:null,emoji:"",label:"",count:6,stars:0},u.goal||{});
    u.goal.mini=Object.assign({enabled:false,tiles:blankTiles()},u.goal.mini||{});while(u.goal.mini.tiles.length<6)u.goal.mini.tiles.push(blankTile());
    u.goal.ifThen=Object.assign(blankWorkingIfThen(),u.goal.ifThen||{});
    u.ft=Object.assign(blankFT(),u.ft||{})});
  return s}
let state;try{state=migrate(JSON.parse(localStorage.getItem("tt_state")||"null"))}catch(e){state=defaultState()}
const stateAtBoot=clone(state);
const sameData=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function mergeLocalChanges(base,local,remote){
  if(sameData(local,base))return clone(remote);
  if(Array.isArray(base)&&Array.isArray(local)&&Array.isArray(remote)){
    const keyed=[...base,...local,...remote].every(x=>x&&typeof x==="object"&&"id"in x);
    if(keyed){
      const baseById=new Map(base.map(x=>[x.id,x])),localById=new Map(local.map(x=>[x.id,x]));
      let out=remote.filter(x=>!baseById.has(x.id)||localById.has(x.id));
      for(const item of local){
        const old=baseById.get(item.id),at=out.findIndex(x=>x.id===item.id);
        if(!old){if(at<0)out.push(clone(item))}
        else if(!sameData(item,old)){const merged=mergeLocalChanges(old,item,at<0?{}:out[at]);if(at<0)out.push(merged);else out[at]=merged}
      }
      return out
    }
    return clone(local)
  }
  if(base&&local&&remote&&typeof base==="object"&&typeof local==="object"&&typeof remote==="object"&&!Array.isArray(base)&&!Array.isArray(local)&&!Array.isArray(remote)){
    const out=clone(remote);
    for(const key of Object.keys(base))if(!(key in local))delete out[key];
    for(const [key,value]of Object.entries(local))out[key]=key in base?mergeLocalChanges(base[key],value,remote[key]):clone(value);
    return out
  }
  return clone(local)
}

/* ---------- unified "what do I show" for tiles, lunch/schedule items, etc. ---------- */
function signKey(label){let k=String(label||"").toLowerCase().trim().replace(/[\/\.\[\]\*~`]/g,"_").slice(0,60);if(!k||/^__.*__$/.test(k))k="";return k}
function info(x){
  if(x&&x.vid&&V[x.vid])return{label:lab(x.vid),emoji:V[x.vid].em,img:x.img||null,key:signKey(V[x.vid].tr[0]),vid:x.vid};
  return{label:(x&&x.label)||"",emoji:(x&&x.emoji)||"",img:(x&&x.img)||null,key:signKey(x&&x.label),vid:null}}
function recoItems(list){return list.map(e=>typeof e==="string"?{vid:e}:{emoji:e[0],label:e[1],img:e[2]||null})}

/* ---------- Firebase ---------- */
let fb=null,saveTimer=null,pushing=false,pendingPush=false,fbDirtyBeforeReady=false;
const sync={st:FIREBASE_ENABLED?"connecting":"local",msg:"",last:null,steps:[]};
function setSync(st,msg){sync.st=st;sync.msg=msg||"";if(st==="ok")sync.last=new Date();const c=document.querySelector(".syncchip");if(c)paintChip(c)}
function syncText(){return sync.st==="ok"?"☁ Synced"+(sync.last?" "+sync.last.toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"}):""):sync.st==="connecting"?"☁ Connecting…":sync.st==="error"?"⚠ Sync problem":"☁ Local only"}
function paintChip(c){c.textContent=syncText();c.className="syncchip "+sync.st}
const errMsg=e=>(e&&(e.code?e.code+": ":"")+(e.message||e))||"unknown error";
function note(s){sync.steps.push(new Date().toLocaleTimeString()+"  "+s);if(sync.steps.length>25)sync.steps.shift()}
function localSave(){try{localStorage.setItem("tt_state",JSON.stringify(state))}catch(e){alert("Browser storage is full. Connect Firebase or remove some images.")}}
function save(){localSave();if(!FIREBASE_ENABLED)return;if(!fb||!fb.ready){fbDirtyBeforeReady=true;return}clearTimeout(saveTimer);saveTimer=setTimeout(pushState,400)}
async function loadFirebaseSdk(){
  const v=FIREBASE_SDK,sources=[{n:"gstatic",u:m=>`https://www.gstatic.com/firebasejs/${v}/firebase-${m}.js`},{n:"jsDelivr",u:m=>`https://cdn.jsdelivr.net/npm/firebase@${v}/${m}/+esm`}];
  let last;
  for(const s of sources){try{note("Loading Firebase SDK from "+s.n);const [app,fs,st]=await Promise.all(["app","firestore","storage"].map(m=>import(s.u(m))));let auth=null;if(FIREBASE_ANON_AUTH){try{auth=await import(s.u("auth"))}catch(e){note("Auth module not loaded: "+errMsg(e))}}return{app,fs,st,auth,src:s.n}}catch(e){last=e;note("SDK from "+s.n+" failed: "+errMsg(e))}}
  throw new Error("Could not load the Firebase SDK ("+errMsg(last)+"). The page may be blocking network access to Google/jsDelivr, or you are offline.")}
async function initFirebase(){
  if(!FIREBASE_ENABLED){note("Firebase keys not set — local mode");return}
  setSync("connecting");fb=null;
  try{
    const m=await loadFirebaseSdk();
    const app=m.app.initializeApp(FIREBASE_CONFIG);
    let uidTxt="no sign-in";
    if(m.auth){try{const a=m.auth.getAuth(app);const c=await m.auth.signInAnonymously(a);uidTxt="anonymous "+c.user.uid.slice(0,6);note("Signed in anonymously")}catch(e){note("Anonymous sign-in skipped: "+errMsg(e))}}
    fb={fs:m.fs,st:m.st,db:m.fs.getFirestore(app),storage:m.st.getStorage(app),ready:false,uidTxt};
    fb.ref=m.fs.doc(fb.db,...FIREBASE_DOC_PATH);
    note("Reading "+FIREBASE_DOC_PATH.join("/"));
    const snap=await m.fs.getDoc(fb.ref);
    if(snap.exists()){
      const remote=migrate(await internalize(snap.data()));
      if(!remote.users.length&&state.users.length){note("Server is empty — uploading this device's data")}
      else if(fbDirtyBeforeReady){state=mergeLocalChanges(stateAtBoot,state,remote);localSave();render();note("Merged local changes made while Firebase loaded")}
      else{state=remote;localSave();render()}
    }else note("No document yet — creating it");
    fb.ready=true;
    await pushState();
    m.fs.onSnapshot(fb.ref,async s=>{if(!s.exists()||s.metadata.hasPendingWrites)return;const n=migrate(await internalize(s.data()));if(JSON.stringify(n)!==JSON.stringify(state)){state=n;localSave();render()}},e=>{setSync("error","Listener: "+errMsg(e));note("Listener error: "+errMsg(e))});
  }catch(e){console.error("Firebase init failed",e);fb=null;setSync("error",errMsg(e));note("Init failed: "+errMsg(e))}}
async function offloadImages(){
  if(FIREBASE_IMAGE_STORE!=="storage"||!(fb&&fb.ready))return;let n=0;
  const walk=async o=>{if(!o||typeof o!=="object")return;for(const k of Object.keys(o)){const v=o[k];if(k==="img"&&typeof v==="string"&&v.startsWith("data:image")){o[k]=await uploadImage(v);n++}else if(v&&typeof v==="object")await walk(v)}};
  await walk(state);if(n){localSave();note("Moved "+n+" image(s) to Storage")}}

/* Firestore image mode: every image is saved as its own small document (id = hash of the picture),
   and the main document only holds "fsimg:ID" references — so it stays far below Firestore's 1 MB limit. */
const fsKnown=new Set(),fsCache=new Map();
function imgHash(str){let h1=0xdeadbeef,h2=0x41c6ce57;for(let i=0;i<str.length;i++){const c=str.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);return(4294967296*(2097151&h2)+(h1>>>0)).toString(36)+str.length.toString(36)}
async function externalize(o){
  if(FIREBASE_IMAGE_STORE==="storage")return o;
  const jobs=[];
  const walk=x=>{if(!x||typeof x!=="object")return;for(const k of Object.keys(x)){const v=x[k];
    if(typeof v==="string"&&v.startsWith("data:image")){const id=imgHash(v);x[k]="fsimg:"+id;
      if(!fsKnown.has(id)){fsKnown.add(id);fsCache.set(id,v);jobs.push(fb.fs.setDoc(fb.fs.doc(fb.db,FIREBASE_IMAGE_DIR,id),{data:v}).catch(e=>{fsKnown.delete(id);throw e}))}}
    else if(v&&typeof v==="object")walk(v)}};
  walk(o);await Promise.all(jobs);if(jobs.length)note("Saved "+jobs.length+" image(s) to Firestore");return o}
async function internalize(o){
  if(FIREBASE_IMAGE_STORE==="storage")return o;
  const need=new Set();
  const find=x=>{if(!x||typeof x!=="object")return;for(const k of Object.keys(x)){const v=x[k];if(typeof v==="string"&&v.startsWith("fsimg:"))need.add(v.slice(6));else if(v&&typeof v==="object")find(v)}};find(o);
  await Promise.all([...need].filter(id=>!fsCache.has(id)).map(async id=>{try{const s=await fb.fs.getDoc(fb.fs.doc(fb.db,FIREBASE_IMAGE_DIR,id));if(s.exists()){fsCache.set(id,s.data().data);fsKnown.add(id)}}catch(e){note("Could not load image "+id+": "+errMsg(e))}}));
  const put=x=>{if(!x||typeof x!=="object")return;for(const k of Object.keys(x)){const v=x[k];if(typeof v==="string"&&v.startsWith("fsimg:"))x[k]=fsCache.get(v.slice(6))||null;else if(v&&typeof v==="object")put(v)}};put(o);return o}
const stateBytes=()=>JSON.stringify(state).replace(/"data:image[^"]*"/g,'"fsimg:xxxxxxxxxxxxxxxx"').length;
async function pushState(){
  if(!(fb&&fb.ready))return;
  if(pushing){pendingPush=true;return}
  pushing=true;
  try{
    try{await offloadImages()}catch(e){note("Image upload to Storage failed: "+errMsg(e));setSync("error","Storage: "+errMsg(e))}
    await fb.fs.setDoc(fb.ref,await externalize(clone(state)));
    fbDirtyBeforeReady=false;note("Saved to Firestore");if(sync.st!=="error"||!/^Storage/.test(sync.msg))setSync("ok")
  }catch(e){console.error("Firestore save failed",e);setSync("error","Save: "+errMsg(e));note("Save failed: "+errMsg(e))}
  pushing=false;if(pendingPush){pendingPush=false;pushState()}}
async function testFirebase(){
  if(!FIREBASE_ENABLED)return"Firebase keys are not filled in (still placeholders).";
  if(!(fb&&fb.ready))return"Not connected. "+(sync.msg||"Still connecting…");
  try{await fb.fs.setDoc(fb.fs.doc(fb.db,FIREBASE_DOC_PATH[0],"_ping"),{at:Date.now(),from:location.hostname||"local"});return"✔ Test write succeeded (document "+FIREBASE_DOC_PATH[0]+"/_ping)."}catch(e){return"✖ Test write failed: "+errMsg(e)}}

/* ---------- images: always compressed to 256x256 BEFORE upload ---------- */
function compressImage(file){return new Promise((res,rej)=>{
  const url=URL.createObjectURL(file),img=new Image();
  img.onload=()=>{const c=document.createElement("canvas");c.width=c.height=IMAGE_SIZE;const x=c.getContext("2d");
    const s=Math.min(img.width,img.height),sx=(img.width-s)/2,sy=(img.height-s)/2;
    x.drawImage(img,sx,sy,s,s,0,0,IMAGE_SIZE,IMAGE_SIZE);URL.revokeObjectURL(url);
    let d=c.toDataURL("image/webp",.85);if(!d.startsWith("data:image/webp"))d=c.toDataURL("image/jpeg",.85);res(d)};
  img.onerror=()=>{URL.revokeObjectURL(url);rej(new Error("Could not read that image"))};img.src=url})}
async function uploadImage(dataUrl){
  if(FIREBASE_IMAGE_STORE!=="storage"||!(fb&&fb.ready))return dataUrl;   // Firestore mode: images stay as small data URLs and are split into their own documents on save
  const r=fb.st.ref(fb.storage,`${FIREBASE_IMAGE_DIR}/${uid()}`);
  await fb.st.uploadString(r,dataUrl,"data_url");return fb.st.getDownloadURL(r)}

/* ---------- speech ---------- */
let lastUtt=null;
function speak(text,done){
  let fin=false;const end=()=>{if(!fin){fin=true;done&&done()}};
  if(prefs.muted||!text||!("speechSynthesis"in window)){setTimeout(end,900);return}
  const go=()=>{try{const u=new SpeechSynthesisUtterance(text);lastUtt=u;u.lang=langInfo()[2];u.onend=end;u.onerror=end;speechSynthesis.resume();speechSynthesis.speak(u)}catch(e){end()}};
  try{const ss=speechSynthesis;if(ss.speaking||ss.pending){ss.cancel();setTimeout(go,90)}else go()}catch(e){end()}
  setTimeout(end,12000)}
function speakHL(el,text){el.classList.add("hl");speak(text,()=>el.classList.remove("hl"))}

/* ---------- sign-language videos (URLs only are stored) ---------- */
const aslConfigured=()=>!!ASL_ENABLED;
const signEntry=key=>key?(state.signs[key]||SIGN_SEED[key]||null):null;
const aslOn=()=>{const u=curUser();return !!u&&u.signs!==false};
function signAvail(inf){if(!aslOn()||!inf||!inf.key)return null;const e=signEntry(inf.key);return e&&e.url?e:null}
const needsVet=label=>aslConfigured()&&aslOn()&&String(label||"").trim()&&!signEntry(signKey(label));
function signBtn(inf){const e=signAvail(inf);if(!e)return null;
  return h("span",{class:"signbtn",role:"button",tabindex:"0","aria-label":t("signvideo")+": "+inf.label,onclick:ev=>{ev.stopPropagation();ev.preventDefault();openSign(inf,e)}},"🤟")}
function watchForSign(el,inf){if(inf&&inf.key)el.dataset.signKey=inf.key;return el}
function videoEl(url,opts={}){
  const yt=/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/.exec(url);
  if(yt)return h("iframe",{src:"https://www.youtube.com/embed/"+yt[1]+"?rel=0",style:"width:100%;aspect-ratio:16/9;border:0;border-radius:12px",allow:"autoplay; encrypted-media",allowfullscreen:true});
  const v=h("video",{src:url,controls:true,playsinline:true,loop:true,muted:true,autoplay:!!opts.autoplay,preload:"metadata"});
  v.muted=true;v.addEventListener("error",()=>{v.replaceWith(h("div",{class:"hint",style:"padding:20px"},"This video didn't load."))});return v}
function creditLine(){return h("div",{class:"credit"},"Sign videos: ",h("a",{href:ASL_SOURCE.creditUrl,target:"_blank",rel:"noopener"},ASL_SOURCE.name),". ",ASL_SOURCE.license)}
function openSign(inf,e){
  const vid=videoEl(e.url,{autoplay:true});
  const speed=r=>h("button",{onclick:()=>{if(vid.playbackRate!==undefined)vid.playbackRate=r}},r+"×");
  showModal(()=>[h("h2",{},"🤟 "+inf.label),vid,h("div",{class:"row",style:"margin-top:8px"},[.5,.75,1].map(speed)),creditLine(),h("div",{class:"row",style:"margin-top:12px"},h("button",{class:"primary",onclick:closeModal},t("close")))])}

/* WLASL index: word → list of video paths. Shared by lookups and cached between visits. */
let aslIndexP=null;
function loadAslIndex(){
  if(!aslIndexP)aslIndexP=(async()=>{
    const url=ASL_SOURCE.base+ASL_SOURCE.index;
    let cache=null;
    if("caches"in window)try{cache=await caches.open(ASL_CACHE_NAME)}catch(e){console.warn("WLASL cache unavailable",e)}
    let response=cache?await cache.match(url):null;
    if(!response){
      response=await fetch(url);
      if(!response.ok)throw new Error("HTTP "+response.status);
      if(cache)try{await cache.put(url,response.clone())}catch(e){console.warn("Could not cache WLASL index",e)}
    }
    const d=await response.json(),m=new Map();
    for(const s of d.samples||[]){const l=((s.gloss&&s.gloss.label)||"").trim().toLowerCase();if(!l||!s.filepath)continue;if(!m.has(l))m.set(l,[]);m.get(l).push(s.filepath)}
    return m
  })().catch(e=>{aslIndexP=null;throw new Error("Couldn't load the sign index from Hugging Face ("+errMsg(e)+"). The page may be blocking that site, or you're offline.")});
  return aslIndexP}
function aslSimilar(m,word){const g=[...m.keys()];const starts=g.filter(x=>x.startsWith(word)),has=g.filter(x=>!x.startsWith(word)&&x.includes(word));
  const stems=[word.replace(/ies$/,"y"),word.replace(/(es|s)$/,""),word.replace(/(ing|ed)$/,"")].filter(x=>x&&x!==word&&m.has(x));return[...new Set([...stems,...starts,...has])].slice(0,8)}
/* returns [{url,title}] (empty array has .alts = "did you mean" words) */
async function aslSearch(word){
  if(!aslConfigured())throw new Error("Sign lookup is turned off.");
  const m=await loadAslIndex();const w=String(word).toLowerCase().trim().replace(/[^a-z0-9\s'-]/g," ").replace(/\s+/g," ").trim();
  const toks=w.split(" ").filter(Boolean);
  const tries=[w,w.replace(/^to /,""),...toks,...toks.map(x=>x.replace(/ies$/,"y")),...toks.map(x=>x.replace(/(es|s)$/,"")),...toks.map(x=>x.replace(/(ing|ed)$/,""))].filter(Boolean);
  const hit=tries.find(x=>m.has(x));
  if(!hit){const r=[];r.alts=aslSimilar(m,toks[0]||w);return r}
  const r=m.get(hit).slice(0,ASL_SOURCE.maxClips).map((p,i)=>({url:ASL_SOURCE.base+p,title:"Signer "+(i+1)+(hit!==w?" · matched “"+hit+"”":"")}));r.alts=[];return r}
const aslLookupJobs=new Map(),aslLookupFailed=new Set();
let aslAutoErrorShown=false;
function discoverVisibleSigns(root){
  if(!aslConfigured()||!aslOn())return;
  for(const el of root.querySelectorAll("[data-sign-key]")){
    if(!el.isConnected||!el.getClientRects().length)continue;
    const r=el.getBoundingClientRect();
    if(r.bottom<=0||r.right<=0||r.top>=innerHeight||r.left>=innerWidth)continue;
    const key=el.dataset.signKey;
    if(!key||signEntry(key)||aslLookupFailed.has(key))continue;
    if(!aslLookupJobs.has(key)){
      const owner=ui.userId;
      const job=aslSearch(key).then(results=>{
        if(!aslOn()||ui.userId!==owner||signEntry(key))return;
        state.signs[key]=results.length?{url:results[0].url,title:results[0].title||"",src:"auto"}:{none:true,src:"auto"};
        save();render();
      }).catch(e=>{
        aslLookupFailed.add(key);
        console.error("Automatic ASL lookup failed for "+key,e);
        if(!aslAutoErrorShown){aslAutoErrorShown=true;toast("Sign lookup unavailable. Check your connection.");}
      }).finally(()=>aslLookupJobs.delete(key));
      aslLookupJobs.set(key,job);
    }
  }
}
/* choose the best video for a word; stores only the URL (or {none:true}) */
function vetChooser(word,onDone,onBack){
  const key=signKey(word);let results=null,err="",manual="",query=word;
  const choose=e=>{state.signs[key]=e;save();onDone&&onDone()};
  const fn=()=>[h("h2",{},"🤟 "+word),h("div",{class:"hint",style:"text-align:start"},"Pick the video that best shows this word in ASL (signers differ, so compare a few). Only the link is saved."),
    query!==word&&h("div",{class:"hint",style:"text-align:start"},"Showing results for “"+query+"”"),
    results===null&&h("div",{class:"hint",style:"margin:20px"},"Looking for signs… (the first lookup downloads a ~10 MB word list)"),
    err&&h("div",{style:"color:var(--danger);margin:8px 0"},err+" — you can still paste a link below or skip."),
    results&&h("div",{class:"vets"},results.map(r=>h("div",{class:"vet"},videoEl(r.url),h("small",{},r.title),h("button",{class:"primary",onclick:()=>choose({url:r.url,title:r.title||"",src:"wlasl"})},"Use this sign")))),
    results&&!results.length&&!err&&h("div",{},h("div",{class:"hint"},"That word isn't in the sign dataset."),results.alts&&results.alts.length>0&&h("div",{class:"sug",style:"margin-top:8px;justify-content:center"},h("span",{},"Did you mean:"),results.alts.map(a=>h("button",{class:"chipbtn",onclick:()=>run(a)},a)))),
    h("label",{},"Or paste a video link"),h("div",{class:"row"},h("input",{type:"text",placeholder:"https://…",style:"flex:1;min-width:200px",value:manual,oninput:e=>manual=e.target.value}),h("button",{onclick:()=>{if(/^https?:\/\//.test(manual.trim()))choose({url:manual.trim(),src:"manual"});else alert("Paste a full link starting with https://")}},"Use link")),
    creditLine(),
    h("div",{class:"row",style:"margin-top:14px"},h("button",{class:"danger",onclick:()=>choose({none:true})},"Skip (no sign / a name)"),onBack&&h("button",{onclick:onBack},arrow("back")+" Back"))];
  function run(q){query=q;results=null;err="";if(modalFn===fn)refreshModal();aslSearch(q).then(r=>{results=r;if(modalFn===fn)refreshModal()}).catch(e=>{err=errMsg(e);results=[];if(modalFn===fn)refreshModal()})}
  showModal(fn);run(word)}

/* ---------- UI state ---------- */
const APP_ENTRY=document.body.dataset.entry||"home";
const ROUTE_SCREENS=["users","menu","board","goal","schedule","lunch","ft","talk","instructions"];
const ENTRY_DEFAULT=APP_ENTRY==="choices"?"board":APP_ENTRY==="talk"?"talk":"menu";
const ENTRY_SCREEN=(()=>{
  const target=location.hash.slice(1);
  return ROUTE_SCREENS.includes(target)?target:ENTRY_DEFAULT;
})();
const savedUserId=localStorage.getItem("tt_active_user");
const ui={screen:"users",userId:savedUserId,page:0,edit:false,hideHeader:false,lunchChoice:null,pendingGoal:null,sentence:[],stack:[],forceHome:false,tpage:0,miniOpen:false,instructionId:null};
if(ui.userId&&state.users.some(u=>u.id===ui.userId))ui.screen=ENTRY_SCREEN;
else{
  ui.userId=null;
  history.replaceState(null,"",location.href.split("#")[0]+"#users")
}
const curUser=()=>state.users.find(u=>u.id===ui.userId);
function nav(screen){
  ui.screen=screen;ui.edit=false;ui.page=0;ui.lunchChoice=null;ui.sentence=[];ui.stack=[];ui.forceHome=false;ui.tpage=0;ui.miniOpen=false;
  const base=location.href.split("#")[0],hash=ROUTE_SCREENS.includes(screen)?"#"+screen:"";
  if(location.hash!==hash)history.pushState(null,"",base+hash);
  render()}
function ensureToday(){const d=today();[state.schedule,state.lunch].forEach(s=>{if(s.date!==d&&(s.todayIds.length||(s.done&&s.done.length))){s.todayIds=[];if(s.done)s.done=[];save()}})}
const ready=s=>s.date===today()&&s.todayIds.length>0;

/* ---------- modal ---------- */
let modalFn=null;
function showModal(fn){modalFn=fn;refreshModal()}
function refreshModal(){const s=$("shade"),old=s.querySelector(".modal"),st=old?old.scrollTop:0;s.innerHTML="";const m=h("div",{class:"modal"},modalFn());s.append(m);s.classList.add("show");m.scrollTop=st}
function closeModal(){$("shade").classList.remove("show");$("shade").innerHTML="";modalFn=null}
$("shade").addEventListener("click",e=>{if(e.target===$("shade"))closeModal()});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeModal()});

/* tile / button builders */
function fitTileLabel(tile){
  const label=tile.querySelector(".tile-label");
  if(!label||!tile.clientHeight)return;
  const style=getComputedStyle(tile);
  const flowing=[...tile.children].filter(child=>child!==label&&!child.classList.contains("signbtn"));
  const availableHeight=tile.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom)
    -flowing.reduce((height,child)=>height+child.getBoundingClientRect().height,0)
    -(parseFloat(style.rowGap)||0)*flowing.length;
  const availableWidth=tile.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
  if(availableHeight<=0||availableWidth<=0)return;
  label.style.maxHeight=availableHeight+"px";
  label.style.overflow="hidden";
  label.style.width=availableWidth+"px";
  const min=tile.classList.contains("small")?14:16;
  let low=min,high=tile.classList.contains("small")?32:42;
  while(high-low>.5){
    const size=(low+high)/2;
    label.style.fontSize=size+"px";
    if(label.scrollHeight<=availableHeight&&label.scrollWidth<=availableWidth)low=size;
    else high=size;
  }
  label.style.fontSize=low+"px";
}
function fitTileLabels(root=document){root.querySelectorAll(".tile").forEach(fitTileLabel)}
function tileEl(inf,{cls="",c="#dfe8f3",sign=true}={}){
  const el=h("button",{class:"tile "+cls,style:`--c:${c}`},inf.img?h("img",{src:inf.img,alt:""}):h("span",{class:"pic"},inf.emoji||""),inf.label&&h("span",{class:"tile-label"},inf.label));
  requestAnimationFrame(()=>fitTileLabel(el));
  el.querySelector("img")?.addEventListener("load",()=>fitTileLabel(el),{once:true});
  watchForSign(el,inf);
  if(sign){const s=signBtn(inf);if(s)el.append(s)}
  return el}

/* =====================================================================
   FORMS & ADMIN TOOLS
   ===================================================================== */
const EMOJI_CATS=[["😀","faces & hands","😀 😃 😄 😁 😆 😅 😂 🙂 😉 😊 😍 😎 🤩 🥳 😴 😢 😭 😠 😡 😨 😱 🤒 🤕 😷 🥵 🥶 😕 😣 😖 😮 🤔 🤗 😔 🙌 👍 👎 👏 🙏 ✋ 👋 ✌️ 🤟 👊 ❤️ 💙 ⭐ 🌟"],
 ["🧑","people","🧑 👦 👧 👨 👩 👶 🧒 👵 👴 🧑‍🏫 🧑‍⚕️ 🧑‍🎓 👨‍👩‍👧 👥 🧑‍🤝‍🧑 🚶 🏃 🧘 🛌 🙋 🙅 🙆"],
 ["🍎","food & drink","🍎 🍌 🍊 🍇 🍓 🍉 🍐 🍒 🥕 🥦 🌽 🥔 🥗 🍕 🍔 🌭 🍟 🌮 🌯 🥪 🍝 🍜 🍚 🥣 🍗 🥩 🍳 🧀 🥞 🍞 🥨 🍪 🍩 🧁 🍰 🍦 🍿 🥛 🧃 💧 🥤 ☕ 🍴 🥄"],
 ["🐶","animals","🐶 🐱 🐭 🐰 🦊 🐻 🐼 🐨 🐯 🦁 🐮 🐷 🐸 🐵 🐔 🐧 🐦 🦆 🦉 🦋 🐛 🐝 🐢 🐠 🐬 🐳 🐴 🦄 🐘 🦒"],
 ["🎮","play & fun","🎮 🧸 🧩 🎨 🖍️ ✏️ 📚 📖 🎵 🎶 🎤 🎸 🥁 ⚽ 🏀 🏈 ⚾ 🎾 🏐 🪁 🛝 🚲 🛴 🏊 🎬 📺 🎲 🪀 🎈 🎉 🎁"],
 ["🏠","places & travel","🏠 🏫 🏥 🏪 🌳 🏞️ 🏖️ 🚗 🚌 🚐 🚕 🚂 ✈️ 🚀 🚻 🛁 🚿 🛏️ 🪥 🧼 🚪 🪑 🛋️ ⛅ ☀️ 🌧️ ❄️"],
 ["💻","things","💻 📱 🎧 📷 🔑 🎒 👕 👖 👟 🧥 🧦 🧢 👓 ⌚ 💡 🔔 📞 ✉️ 🧹 🗑️ 🩹 💊 🩺 🌡️ 🧴 🧻 🪣 ⏰ 📅 🕒"],
 ["✅","symbols","✅ ❌ ➕ ➖ ➡️ ⬅️ ⬆️ ⬇️ 🔄 ⏸️ ▶️ ⏹️ 🛑 ⚠️ ❓ ❗ 🆘 💬 🔊 🔇 ⏳ ⏱️ 🟰 🔀"]];
let emojiCat=0;
function emojiPicker(onPick){
  const wrap=h("div",{});
  const draw=()=>{wrap.innerHTML="";
    wrap.append(h("div",{class:"cats"},EMOJI_CATS.map(([ic,name],i)=>h("button",{class:i===emojiCat?"on":"",title:name,onclick:()=>{emojiCat=i;draw()}},ic))),
      h("div",{class:"egrid"},EMOJI_CATS[emojiCat][2].split(" ").map(e=>h("button",{class:"em",onclick:()=>onPick(e)},e))))};
  draw();return wrap}

/* image picker used by every form: holds the compressed 256x256 image until Save */
function imagePicker(f,label="📷 Upload image (auto-resized to 256×256)"){
  const wrap=h("div",{}),file=h("input",{type:"file",accept:"image/*",style:"display:none"});
  const pv=h("div",{class:"pv"});
  const draw=()=>{pv.innerHTML="";const src=f.pending||f.img;if(src)pv.append(h("img",{src}),h("button",{onclick:()=>{f.pending=null;f.img=null;draw()}},"Remove image"))};
  file.onchange=async()=>{if(!file.files[0])return;try{f.pending=await compressImage(file.files[0]);draw()}catch(e){alert(e.message)}};
  draw();wrap.append(file,h("button",{onclick:()=>file.click()},label),pv);return wrap}
async function finishImage(f){if(f.pending){f.img=await uploadImage(f.pending);f.pending=null}}

/* item form: image first, then label, recommended chips (optional) and the emoji keyboard.
   When a sign provider is set up and the word is new, "Save" becomes "Next" and leads to the sign chooser. */
function itemForm(item,onSave,opts={},f0){
  const {title="Edit icon",allowEmpty=false,suggest=null,vet=true}=opts;
  const f=f0||(()=>{const i=item?info(item):{label:"",emoji:""};return{vid:(item&&item.vid)||null,label:i.label,emoji:i.emoji,img:item?item.img||null:null,pending:null}})();
  const prev=h("div",{class:"prev"},f.emoji||"🔹");
  const saveBtn=h("button",{class:"primary"},"Save");
  const paint=()=>{saveBtn.textContent=(vet&&!f.vid&&needsVet(f.label))?"Next →":"Save"};
  const labIn=h("input",{type:"text",value:f.label,placeholder:"What it says",oninput:e=>{f.label=e.target.value;if(f.vid&&f.label!==lab(f.vid))f.vid=null;paint()}});
  const emi=h("input",{type:"text",value:f.emoji,placeholder:"…or paste an emoji",oninput:e=>{f.emoji=e.target.value;f.vid=null;prev.textContent=f.emoji||"🔹";paint()}});
  const pick=x=>{if(typeof x==="string"){f.vid=x;f.label=lab(x);f.emoji=V[x].em}else{f.vid=null;f.emoji=x[0];f.label=x[1]}labIn.value=f.label;emi.value=f.emoji;prev.textContent=f.emoji;paint()};
  saveBtn.onclick=async()=>{
    if(!allowEmpty&&!f.label.trim()&&!f.emoji&&!f.img&&!f.pending&&!f.vid){alert("Add a label, emoji or image.");return}
    saveBtn.disabled=true;saveBtn.textContent="Saving…";
    try{await finishImage(f)}catch(err){alert("Image upload failed: "+err.message);saveBtn.disabled=false;paint();return}
    const out=f.vid?{vid:f.vid,img:f.img||null}:{label:f.label.trim(),emoji:f.emoji.trim(),img:f.img||null};
    if(vet&&!f.vid&&needsVet(f.label))vetChooser(f.label.trim(),()=>onSave(out),()=>itemForm(item,onSave,opts,f));else onSave(out)};
  paint();
  const body=[h("h2",{},title),
    h("label",{style:"margin-top:0"},"Upload an image"),imagePicker(f),
    h("div",{class:"row"},prev,h("div",{style:"flex:1;min-width:200px"},h("label",{style:"margin-top:0"},"Label (spoken aloud)"),labIn)),
    h("label",{},"…or choose an emoji"),h("details",{class:"emoji-details"},h("summary",{},"Browse all emoji"),emojiPicker(e=>{f.vid=null;f.emoji=e;emi.value=e;prev.textContent=e;paint()})),emi,
    suggest&&suggest.length&&h("div",{},h("label",{},"Recommended"),h("div",{class:"sug"},recoItems(suggest).map((x,i)=>{const n=info(x);return h("button",{class:"chipbtn",onclick:()=>pick(suggest[i])},n.emoji+" "+n.label)}))),
    h("div",{class:"row",style:"margin-top:14px"},saveBtn,h("button",{onclick:closeModal},"Cancel"))];
  showModal(()=>body)}

/* user onboarding / editing (admin) */
function userForm(user){
  const f=user?{name:user.name,bg:user.bg,emoji:user.emoji,skin:user.skin,img:user.img||null,pending:null,signs:user.signs!==false}:{name:"",bg:BGS[0],emoji:"🧑",skin:"",img:null,pending:null,signs:true};
  showModal(()=>{
    const photo=f.pending||f.img;
    return[h("h2",{},user?"Edit user":"New user"),
    h("div",{class:"row",style:"justify-content:center"},h("span",{class:"av",style:`--s:110px;background:${f.bg}`},photo?h("img",{src:photo,alt:""}):tone(f.emoji,f.skin))),
    h("label",{},"Name"),h("input",{type:"text",value:f.name,placeholder:"Type the user's name",oninput:e=>f.name=e.target.value}),
    h("label",{},"Profile photo (optional — replaces the emoji)"),imagePicker(f,"📷 Upload a photo (auto-resized to 256×256)"),
    h("label",{},"Background color"),h("div",{class:"swatches"},BGS.map(c=>h("button",{class:"sw"+(c===f.bg?" on":""),style:`background:${c}`,onclick:()=>{f.bg=c;refreshModal()}})),
      h("input",{type:"color",value:f.bg,style:"width:48px;height:44px;padding:0;border:none",oninput:e=>{f.bg=e.target.value},onchange:refreshModal})),
    h("label",{},"Person emoji"),h("div",{class:"emojis"},PEOPLE.map(p=>h("button",{class:"em"+(p===f.emoji?" on":""),onclick:()=>{f.emoji=p;refreshModal()}},tone(p,f.skin)))),
    h("label",{},"Skin tone"),h("div",{class:"tones"},TONES.map(([tn,c])=>h("button",{class:"sw"+(tn===f.skin?" on":""),style:`background:${c}`,onclick:()=>{f.skin=tn;refreshModal()}}))),
    h("label",{class:"row",style:"margin-top:16px"},h("input",{type:"checkbox",checked:f.signs,onchange:e=>f.signs=e.target.checked,style:"width:24px;height:24px"}),h("span",{},"🤟 Show sign-language (ASL) icons for this user")),
    h("div",{class:"row",style:"margin-top:14px"},
      h("button",{class:"primary",onclick:async e=>{if(!f.name.trim()){alert("Please type a name.");return}
        e.target.disabled=true;try{await finishImage(f)}catch(err){alert("Image upload failed: "+err.message);refreshModal();return}
        if(user)Object.assign(user,{name:f.name.trim(),bg:f.bg,emoji:f.emoji,skin:f.skin,img:f.img||null,signs:f.signs});else state.users.push(newUser(f.name.trim(),f.bg,f.emoji,f.skin,f.img,f.signs));
        save();closeModal();render()}},"Save"),
      user&&h("button",{class:"danger",onclick:()=>{if(confirm(`Delete ${user.name} and all of their boards?`)){state.users=state.users.filter(u=>u!==user);if(ui.userId===user.id){ui.userId=null;localStorage.removeItem("tt_active_user")}save();closeModal();if(!ui.userId)ui.screen="users";render()}}},"Delete user"),
      h("button",{onclick:closeModal},"Cancel"))]})}

/* ---------- import / export ---------- */
function exportData(){h("a",{href:URL.createObjectURL(new Blob([JSON.stringify(state,null,2)],{type:"application/json"})),download:"talktogether-data.json"}).click()}
function importData(){const i=h("input",{type:"file",accept:".json"});i.onchange=()=>{const r=new FileReader();r.onload=()=>{try{state=migrate(JSON.parse(r.result));save();ui.userId=null;localStorage.removeItem("tt_active_user");nav("users")}catch(e){alert("That file isn't valid.")}};r.readAsText(i.files[0])};i.click()}

/* ---------- cloud sync diagnostics ---------- */
function diagModal(){
  let testMsg="";
  const fn=()=>[h("h2",{},"☁ Cloud sync"),
    h("div",{},h("b",{},"Keys: "),FIREBASE_ENABLED?"filled in ("+FIREBASE_CONFIG.projectId+")":"not filled in yet — running in local mode"),
    h("div",{},h("b",{},"Status: "),syncText(),sync.msg?" — "+sync.msg:""),
    fb&&h("div",{},h("b",{},"Sign-in: "),fb.uidTxt),
    h("div",{},h("b",{},"Main document: "),Math.round(stateBytes()/1024)+" KB of 1024 KB (images are stored separately)"),
    h("pre",{style:"white-space:pre-wrap;font-size:12px;background:var(--bg);padding:8px;border-radius:8px;max-height:180px;overflow:auto"},sync.steps.join("\n")||"(no activity yet)"),
    testMsg&&h("div",{style:"margin:8px 0;font-weight:700"},testMsg),
    h("div",{class:"hint",style:"text-align:start;font-size:13px"},"If the status says a permission error, update your Firestore and Storage security rules (or turn on Anonymous sign-in in Firebase Authentication). If the SDK can't load, the page is probably in a sandbox that blocks Google/jsDelivr — host the file on Firebase Hosting or any normal web server."),
    h("div",{class:"row",style:"margin-top:10px"},
      h("button",{class:"primary",onclick:async()=>{testMsg="Testing…";refreshModal();testMsg=await testFirebase();refreshModal()}},"Write a test document"),
      h("button",{onclick:async()=>{if(fb&&fb.ready){await pushState();testMsg=sync.st==="ok"?"✔ Uploaded all data.":"✖ "+sync.msg}else{testMsg="Retrying connection…";refreshModal();await initFirebase();testMsg=sync.st==="ok"?"✔ Connected.":"✖ "+sync.msg}refreshModal()}},fb&&fb.ready?"Upload all data now":"Retry connection"),
      h("button",{onclick:closeModal},"Close"))];
  showModal(fn)}

/* ---------- sign videos manager (pre-vetting) ---------- */
function signManager(){
  let busy=false,progress="";
  const ids=Object.keys(V),en=id=>V[id].tr[0];
  const fn=()=>[h("h2",{},"🤟 Sign videos"),
    h("div",{class:"hint",style:"text-align:start"},"Each word is checked once against the WLASL dataset (first check downloads a ~10 MB word list) and only the video link is saved, so it isn't contacted every time. Auto-fill picks the first signer — review words you're unsure about with Choose…."),
    h("div",{class:"row"},aslConfigured()&&h("button",{class:"primary",disabled:busy,onclick:autoFill},"Auto-fill missing words"),
      h("button",{onclick:()=>{const out={};Object.entries(state.signs).forEach(([k,v])=>{if(v.url)out[k]={url:v.url,title:v.title||""}});const txt=JSON.stringify(out,null,1);(navigator.clipboard?navigator.clipboard.writeText(txt):Promise.reject()).then(()=>toast("Copied — paste into SIGN_SEED"),()=>prompt("Copy this into SIGN_SEED:",txt))}},"Copy vetted list"),
      h("span",{class:"hint"},progress)),
    creditLine(),
    ids.map(id=>{const e=signEntry(signKey(en(id)));return h("div",{class:"lrow"},h("div",{class:"sel",style:"border:1px solid var(--line);border-radius:12px;padding:6px 10px;display:flex;gap:10px;align-items:center"},h("span",{style:"font-size:26px"},V[id].em),h("span",{style:"flex:1"},en(id)),h("span",{},e&&e.url?"✅":e&&e.none?"— none":"·")),
      h("button",{onclick:()=>vetChooser(en(id),signManager,signManager)},"Choose…"),e&&h("button",{onclick:()=>{delete state.signs[signKey(en(id))];save();refreshModal()}},"✕"))}),
    h("div",{class:"row",style:"margin-top:12px"},h("button",{onclick:closeModal},"Close"))];
  async function autoFill(){
    busy=true;let n=0;
    try{for(const id of ids){const k=signKey(en(id));if(signEntry(k))continue;progress="Checking "+en(id)+"…";refreshModal();
      const r=await aslSearch(en(id));state.signs[k]=r.length?{url:r[0].url,title:r[0].title||"",src:"auto"}:{none:true};n++;if(n%10===0)save();await new Promise(r=>setTimeout(r,120))}
      progress="Done — "+n+" word(s) checked. Review any you're unsure about."}
    catch(e){progress="Stopped: "+errMsg(e)}
    busy=false;save();refreshModal()}
  showModal(fn)}

/* ---------- drag to reorder ---------- */
function sortable(box,onDone){
  box.querySelectorAll(".grip").forEach(g=>{g.onpointerdown=e=>{e.preventDefault();const row=g.closest("[data-id]");row.classList.add("dragging");g.setPointerCapture(e.pointerId);
    const move=ev=>{let before=null;for(const c of [...box.children].filter(c=>c!==row&&c.dataset.id)){const r=c.getBoundingClientRect();if(ev.clientY<r.top+r.height/2){before=c;break}}box.insertBefore(row,before)};
    const up=()=>{g.removeEventListener("pointermove",move);g.removeEventListener("pointerup",up);g.removeEventListener("pointercancel",up);row.classList.remove("dragging");onDone([...box.children].filter(c=>c.dataset.id).map(c=>c.dataset.id))};
    g.addEventListener("pointermove",move);g.addEventListener("pointerup",up);g.addEventListener("pointercancel",up)}})}

/* =====================================================================
   HEADER / FOOTER
   ===================================================================== */
const CAN_EDIT={users:1,board:1,goal:1,schedule:1,lunch:1,talk:1,ft:1,instructions:1};
function topbar(){
  const u=curUser();
  return h("div",{class:"top"},
    ui.screen!=="users"&&h("button",{class:"backbtn",onclick:()=>{if(ui.screen==="menu"){ui.userId=null;localStorage.removeItem("tt_active_user");nav("users")}else nav("menu")}},arrow("back")+" "+t("back")),
    h("div",{class:"title"},u&&ui.screen!=="users"?[avatar(u,40),u.name]:"TalkTogether"),
    CAN_EDIT[ui.screen]&&!ui.edit&&holdBtn("✏️ Edit",()=>{ui.edit=true;ui.lunchChoice=null;render()},{cls:"primary",showHold:true}),
    ui.screen==="goal"&&u&&u.goal.stars>0&&holdBtn("★− Remove star",()=>{u.goal.stars=Math.max(0,u.goal.stars-1);save();render()},{cls:"danger",showHold:true}),
    ui.screen==="users"&&h("details",{class:"dd"},h("summary",{},"💾 Data ▾"),h("div",{class:"ddmenu"},
      holdBtn("⬇ Export",exportData,{showHold:true}),holdBtn("⬆ Import",importData,{showHold:true}),
      h("button",{onclick:signManager},"🤟 Sign videos…"),h("button",{onclick:diagModal},"☁ Cloud sync…"))),
    h("button",{onclick:()=>{prefs.muted=!prefs.muted;savePrefs();if(prefs.muted&&"speechSynthesis"in window)speechSynthesis.cancel();render()},"aria-label":"Sound"},prefs.muted?"🔇":"🔊"),
    holdBtn("▲ Hide",()=>{ui.hideHeader=true;render()},{showHold:true}))}
/* bottom corners: language (left) and theme (right) — hidden together with the header */
function footbar(){return h("div",{class:"foot"},
  h("select",{"aria-label":"Language",onchange:e=>{prefs.lang=e.target.value;savePrefs();render()}},LANGS.map(l=>h("option",{value:l[0],selected:prefs.lang===l[0]},l[1]))),
  h("button",{class:"syncchip "+sync.st,onclick:diagModal,"aria-label":"Cloud sync"},syncText()),
  h("button",{onclick:()=>{prefs.dark=!prefs.dark;savePrefs();render()}},prefs.dark?"☀ Light":"☾ Dark"))}
function editbar(){return h("div",{class:"editbar"},"✏️ Admin editing — changes save automatically",h("button",{class:"ok",onclick:()=>{ui.edit=false;ui.lunchChoice=null;render()}},"✔ Done"))}

/* =====================================================================
   USERS + MENU
   ===================================================================== */
function usersScreen(){
  const addBtn=h("button",{class:"tile ucard",onclick:()=>userForm(null)},h("span",{class:"pic"},"➕"),"Add user");
  if(!state.users.length)return h("div",{class:"screen",style:"align-items:center;justify-content:center;text-align:center"},
    h("div",{style:"font-size:28px;font-weight:700"},t("welcome")),h("div",{class:"hint"},"Add the first user to get started."),
    h("button",{class:"primary big",onclick:()=>userForm(null)},"➕ Add first user"));
  return h("div",{class:"screen"},h("div",{class:"hint",style:"font-size:20px"},ui.edit?"Tap a person to edit them":t("who")),
    h("div",{class:"grid ucards"},state.users.map(u=>h("button",{class:"tile ucard",onclick:()=>{if(ui.edit)userForm(u);else{ui.userId=u.id;localStorage.setItem("tt_active_user",u.id);nav(APP_ENTRY==="home"?"menu":ENTRY_SCREEN==="users"?ENTRY_DEFAULT:ENTRY_SCREEN)}}},
      avatar(u,96),u.name,ui.edit&&h("small",{},"✎ edit"))),addBtn))}

function menuScreen(){
  const u=curUser();
  const main=[["board","🧩",t("choices"),"#f2c7a5"],["goal","⭐",t("goal"),"#f2e3a8"],["talk","💬",t("talk"),"#d6cbec"]];
  const side=[["schedule","📅",t("schedule"),"#9fcbe3"],["lunch","🍽️",t("lunch"),"#9fd3a7"],["ft","↔️",t(u.ft.mode==="if"?"ifthen":"firstthen"),"#e8a9c6"],["instructions","🪥","Visual prompting","#c4d7b6"]];
  const enter=k=>nav(k);
  return h("div",{class:"screen"},h("div",{class:"menu"},
    main.map(([k,e,l,c])=>h("button",{class:"tile main",style:`--c:${c}`,onclick:()=>enter(k)},h("span",{class:"pic"},e),l)),
    side.map(([k,e,l,c])=>h("button",{class:"tile side",style:`--c:${c}`,onclick:()=>enter(k)},h("span",{class:"pic"},e),l))))}

/* =====================================================================
   MY CHOICES
   ===================================================================== */
const pageName=p=>p.name||t(p.nameKey||"untitled");
let CATKW=null;
function catKeywords(){if(CATKW)return CATKW;
  const w=(ids,uis)=>{const s=new Set();ids.forEach(i=>V[i]&&V[i].tr.forEach(x=>s.add(x.toLowerCase())));uis.forEach(k=>UIS[k]&&UIS[k].forEach(x=>s.add(x.toLowerCase())));return[...s].filter(x=>x.length>=2)};
  CATKW={food:w(["food","eat","snack","lunch","breakfast","dinner","hungry"],["pg_food"]),drink:w(["drink","thirsty","juice","water"],["pg_drinks"]),play:w(["play","toy","game"],["pg_play"]),feel:w(["feel"],["pg_feelings"]),places:w([],["pg_places"])};return CATKW}
/* guess a Talk category from a page name ("Snacks" → food) */
function detectCat(name){const n=String(name||"").toLowerCase().trim();if(!n)return null;const K=catKeywords();
  for(const c of["drink","food","play","feel","places"]){if(K[c].some(k=>{if(/^[a-zÀ-ɏ' -]+$/i.test(k)){if(k.length<3)return false;return new RegExp("(^|[^a-z\\u00c0-\\u024f])"+k.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")).test(n)}return n.includes(k)}))return c}return null}
const CAT_LABEL={"":"Nothing (just this board)",food:"Food",drink:"Drinks",play:"Play",feel:"Feelings",places:"Places"};

function copyPageModal(u){
  const others=state.users.filter(x=>x.id!==u.id);
  const pickUser=()=>showModal(()=>[h("h2",{},"Copy a page — choose a user"),!others.length&&h("div",{class:"hint"},"There are no other users yet."),
    others.map(o=>h("button",{class:"tile ucard",style:"flex-direction:row;width:100%;margin:6px 0;min-height:70px;justify-content:flex-start",onclick:()=>pickPage(o)},avatar(o,48),o.name)),
    h("button",{onclick:closeModal},"Cancel")]);
  const pickPage=o=>showModal(()=>[h("h2",{},`Copy a page from ${o.name}`),
    o.pages.map(p=>h("button",{class:"lrow",style:"width:100%;display:flex;align-items:center;gap:10px;justify-content:flex-start",onclick:()=>{u.pages.push(clone(p));save();ui.page=u.pages.length-1;closeModal();render()}},
      h("b",{class:!p.name&&p.nameKey==="untitled"?"untitled":""},pageName(p)),h("span",{class:"mini"},p.tiles.filter(x=>!isEmptyTile(x)).map(x=>x.img?"🖼️":info(x).emoji)))),
    h("div",{class:"row"},h("button",{onclick:pickUser},arrow("back")+" Back"),h("button",{onclick:closeModal},"Cancel"))]);
  pickUser()}
function addPageMenu(u){
  const add=pg=>{u.pages.push(pg);save();ui.page=u.pages.length-1;closeModal();render()};
  showModal(()=>[h("h2",{},"Add a page"),
    h("div",{class:"row",style:"flex-direction:column;align-items:stretch"},
      h("button",{class:"big",onclick:()=>add({name:"",nameKey:"untitled",cat:null,tiles:blankTiles()})},"➕ New blank page"),
      h("button",{class:"big",onclick:()=>{closeModal();copyPageModal(u)}},"📋 Copy from another user…")),
    h("div",{class:"sect"},"Page presets"),h("div",{class:"hint",style:"text-align:start"},"Ready-made pages you can change afterwards. Food, drink, play, feelings and places pages also feed the matching Talk lists."),
    PAGE_PRESETS.map(p=>h("button",{class:"lrow",style:"width:100%;display:flex;align-items:center;gap:12px;justify-content:flex-start",onclick:()=>add({name:"",nameKey:"pg_"+p.key,cat:p.cat,catLocked:true,tiles:p.ids.map(id=>({vid:id}))})},
      h("b",{style:"min-width:110px;text-align:start"},t("pg_"+p.key)),h("span",{class:"mini"},p.ids.map(id=>V[id].em)))),
    h("button",{style:"margin-top:10px",onclick:closeModal},"Cancel")])}

function boardScreen(){
  const u=curUser(),people=[...state.users.map(x=>({id:x.id,name:x.name,node:avatar(x,84)})),...state.guests.map(g=>({id:g.id,name:g.name,node:h("span",{class:"av",style:"--s:84px;background:#e3e7ee"},"🧑‍💼"),guest:true}))];
  const pp=Math.max(1,Math.ceil(people.length/6)),total=u.pages.length+pp;
  ui.page=Math.min(ui.page,total-1);
  const isPeople=ui.page>=u.pages.length,pg=u.pages[ui.page];
  const kids=[];
  kids.push(h("div",{class:"board-jump"},h("label",{"for":"board-select"},"Go to board"),h("select",{id:"board-select","aria-label":"Go to board",onchange:e=>{ui.page=Number(e.target.value);render()}},
    [...u.pages.map((p,i)=>h("option",{value:i,selected:ui.page===i},pageName(p))),...Array.from({length:pp},(_,i)=>h("option",{value:u.pages.length+i,selected:ui.page===u.pages.length+i},t("people")+(pp>1?` ${i+1}`:"")))])));
  if(!isPeople){
    const isUnt=!pg.name&&pg.nameKey==="untitled";
    const head=h("div",{class:"pagehead"});
    if(ui.edit){
      const wrap=h("div",{class:"nameedit"+(isUnt?" untitled":"")},"✏️");
      const inp=h("input",{value:pg.name||(pg.nameKey&&pg.nameKey!=="untitled"?pageName(pg):""),placeholder:"Add a name for this page","aria-label":"Page name",
        oninput:e=>{const v=e.target.value.trim();pg.name=v;pg.nameKey=v?null:"untitled";if(!pg.catLocked)pg.cat=detectCat(v);wrap.classList.toggle("untitled",!v);save()},
        onchange:()=>render()});
      wrap.append(inp);
      head.append(wrap,h("small",{},"Tap the name to rename this page"),
        h("div",{class:"row",style:"justify-content:center;font-size:14px;font-weight:400"},h("span",{},"Also offer these icons in Talk as:"),
          h("select",{onchange:e=>{pg.cat=e.target.value||null;pg.catLocked=true;save();render()}},CAT_KEYS.map(k=>h("option",{value:k,selected:(pg.cat||"")===k},CAT_LABEL[k])))));
    }else head.append(h("span",{class:isUnt?"untitled":""},pageName(pg)));
    kids.push(head);
    kids.push(h("div",{class:"grid g3"},pg.tiles.map((tl,i)=>{
      const empty=isEmptyTile(tl),inf=info(tl);
      const el=tileEl(inf,{cls:empty?"empty":""});
      if(empty&&ui.edit)el.append(h("span",{class:"pic"},"➕"));
      el.onclick=()=>{if(ui.edit)itemForm(empty?null:tl,v=>{pg.tiles[i]=v;save();closeModal();render()},{title:"Edit icon",allowEmpty:true,suggest:QUICK_PICKS.choice});else if(!empty)speakHL(el,inf.label)};
      return el})));
    if(ui.edit)kids.push(h("div",{class:"row",style:"justify-content:center"},
      h("button",{onclick:()=>addPageMenu(u)},"➕ Add page…"),
      u.pages.length>1&&h("button",{class:"danger",onclick:()=>{if(confirm("Delete this page?")){u.pages.splice(ui.page,1);save();ui.page=Math.max(0,ui.page-1);render()}}},"🗑 Delete page")));
  }else{
    const pi=ui.page-u.pages.length;
    kids.push(h("div",{class:"pagehead people-head"},"👥 "+t("people")+(pp>1?` ${pi+1}`:"")));
    kids.push(h("div",{class:"grid g3 people-grid"},people.slice(pi*6,pi*6+6).map(p=>{
      const el=h(p.guest&&ui.edit?"div":"button",{class:"tile ucard"},p.node,p.name);   // names never get sign icons
      if(p.guest&&ui.edit)el.append(h("button",{class:"rmbtn",onclick:()=>{state.guests=state.guests.filter(g=>g.id!==p.id);save();render()}},"✕ Remove"));
      else el.onclick=()=>{if(!ui.edit)speakHL(el,p.name)};
      return el})));
    if(ui.edit)kids.push(h("div",{class:"row",style:"justify-content:center"},h("button",{onclick:()=>showModal(()=>{let n="";return[h("h2",{},"Add a visitor / staff"),h("div",{class:"hint"},"Saved for every user until removed."),h("label",{},"Name"),h("input",{type:"text",placeholder:"Name",oninput:e=>n=e.target.value}),
      h("div",{class:"row",style:"margin-top:12px"},h("button",{class:"primary",onclick:()=>{if(!n.trim())return;state.guests.push({id:uid(),name:n.trim()});save();closeModal();render()}},"Add"),h("button",{onclick:closeModal},"Cancel"))]})},"＋ Add visitor / staff")))}
  kids.push(h("div",{class:"nav"},h("button",{disabled:ui.page===0,onclick:()=>{ui.page--;render()}},isRTL()?"▶":"◀"),
    h("div",{class:"dots"},Array.from({length:total},(_,i)=>h("div",{class:"dot"+(i===ui.page?" on":"")}))),
    h("button",{disabled:ui.page===total-1,onclick:()=>{ui.page++;render()}},isRTL()?"◀":"▶")));
  return h("div",{class:"screen choice-screen"+(isPeople?" people-screen":"")},kids)}

/* =====================================================================
   WORKING TOWARDS (+ optional mini choice board)
   ===================================================================== */
const miniReady=u=>u.goal.mini.enabled&&u.goal.mini.tiles.filter(x=>!isEmptyTile(x)).length>=2;
function openMini(u){showModal(()=>[h("h2",{},"🧩 "+t("minichoices")),h("div",{class:"hint"},"Choose one, then ask an adult to approve it."),h("div",{class:"minigrid"},u.goal.mini.tiles.filter(x=>!isEmptyTile(x)).map(x=>{const inf=info(x);const el=tileEl(inf);el.onclick=()=>{ui.pendingGoal=clone(x);closeModal();speak(inf.label);render()};return el})),h("div",{class:"row",style:"margin-top:12px"},h("button",{onclick:closeModal},t("close")))])}
function miniConfig(u){
  const mn=u.goal.mini;
  showModal(()=>[h("h2",{},"Mini choice board"),
    h("div",{class:"hint",style:"text-align:start"},"A small “Choices” button appears on the Working Towards screen once the board is turned on and at least 2 choices are set. There are no defaults."),
    h("label",{class:"row"},h("input",{type:"checkbox",checked:mn.enabled,style:"width:24px;height:24px",onchange:e=>{mn.enabled=e.target.checked;save()}}),h("span",{},"Show this board")),
    mn.tiles.map((x,i)=>{const inf=info(x),empty=isEmptyTile(x);return h("div",{class:"lrow"},
      h("button",{class:"sel",onclick:()=>itemForm(empty?null:x,v=>{mn.tiles[i]=v;save();miniConfig(u)},{title:"Mini board choice",suggest:QUICK_PICKS.choice})},h("span",{style:"font-size:30px"},inf.img?h("img",{src:inf.img}):(inf.emoji||"➕")),h("span",{},empty?"(empty — tap to add)":inf.label)),
      !empty&&h("button",{onclick:()=>{mn.tiles[i]=blankTile();save();refreshModal()}},"✕"))}),
    h("div",{class:"row",style:"margin-top:12px"},h("button",{class:"primary",onclick:()=>{closeModal();render()}},"Done"))])}
function goalScreen(){
  const u=curUser(),g=u.goal,n=Math.max(1,Math.min(12,g.count)),m=Math.max(n,6);
  const hasGoal=!!(g.img||g.emoji||g.label),inf={label:g.label,emoji:g.emoji,img:g.img,key:signKey(g.label)};
  const pic=watchForSign(h("button",{class:"goalpic",onclick:()=>speak(t("workingtowards")+" "+g.label)},g.img?h("img",{src:g.img,alt:g.label}):h("div",{class:"gi"},g.emoji||"🎯"),g.label&&h("span",{},g.label)),inf);
  const sb=signBtn(inf);if(sb)pic.append(sb);
  const kids=[];
  const wi=g.ifThen,wa=info(wi.a),wb=info(wi.b),workingIfReady=wi.enabled&&!isEmptyTile(wi.a)&&!isEmptyTile(wi.b);
  if(workingIfReady){const ifTile=tileEl(wa,{cls:"small",c:"#f2e3a8",sign:false}),thenTile=tileEl(wb,{cls:"small",c:"#bfe0c3",sign:false});ifTile.onclick=()=>speak("If: "+wa.label);thenTile.onclick=()=>speak("Then: "+wb.label);
    kids.push(h("div",{class:"working-ifthen panel"},h("strong",{},"If"),ifTile,h("span",{},"⭐ → Then"),thenTile))}
  if(ui.pendingGoal){const selected=info(ui.pendingGoal);kids.push(h("div",{class:"approval-panel panel"},h("div",{},"Selected goal: ",h("strong",{},selected.emoji+" "+selected.label)),h("div",{class:"row",style:"justify-content:center"},holdBtn("Adult: approve choice",()=>{const chosen=ui.pendingGoal;u.goal.img=chosen.img||null;u.goal.emoji=chosen.emoji||"";u.goal.label=chosen.label||"";if(chosen.vid){u.goal.emoji=V[chosen.vid].em;u.goal.label=lab(chosen.vid)}u.goal.stars=0;ui.pendingGoal=null;save();render()},{cls:"ok",showHold:true}),h("button",{onclick:()=>{ui.pendingGoal=null;render()}},"Cancel"))))}
  if(miniReady(u)&&!ui.edit)kids.push(h("div",{class:"row",style:"justify-content:flex-end"},h("button",{class:"minibtn",onclick:()=>openMini(u)},"🧩 "+t("minichoices"))));
  kids.push(h("div",{class:"goalmid"},h("div",{class:"goalhead"},t("workingtowards")),pic,!hasGoal&&h("div",{class:"hint"},t("setgoal"))));
  kids.push(h("div",{class:"stars",style:`--n:${n};--m:${m}`},Array.from({length:n},(_,i)=>{
    if(i<g.stars)return h("div",{class:"star full"},"⭐");
    if(i===g.stars&&!ui.edit)return h("button",{class:"star next","aria-label":"Add a star",onclick:()=>{g.stars++;save();render()}},"☆");
    return h("div",{class:"star"},"☆")})));
  if(g.stars>=n)kids.push(h("div",{style:"text-align:center;font-size:32px;font-weight:700"},"🎉 "+t("youdidit")+" 🎉"));
  else if(!ui.edit)kids.push(h("div",{class:"hint"},t("starhint",{n:g.stars,t:n})));
  if(ui.edit)kids.push(h("div",{class:"panel row",style:"justify-content:center"},
    h("button",{class:"primary",onclick:()=>goalForm(u)},"🎯 Change goal"),
    h("button",{onclick:()=>{g.count=Math.max(1,n-1);g.stars=Math.min(g.stars,g.count);save();render()}},"− Squares"),h("button",{onclick:()=>{g.count=Math.min(12,n+1);save();render()}},"＋ Squares"),
    h("button",{onclick:()=>{g.stars=Math.max(0,g.stars-1);save();render()}},"↶ Remove a star"),h("button",{class:"danger",onclick:()=>{g.stars=0;save();render()}},"Reset stars"),
    h("button",{onclick:()=>miniConfig(u)},"🧩 Mini choice board"+(miniReady(u)?" (on)":"")),
    h("button",{onclick:()=>workingIfThenConfig(u)},"↔️ Working Towards If Then"+(workingIfReady?" (on)":""))));
  return h("div",{class:"screen"},kids)}
function workingIfThenConfig(u){
  const wi=u.goal.ifThen;
  showModal(()=>[h("h2",{},"Working Towards If Then"),h("div",{class:"hint",style:"text-align:start"},"Optional. This appears at the top of Working Towards; the If is the behavior to complete and the Then is the reward."),
    h("label",{class:"row"},h("input",{type:"checkbox",checked:wi.enabled,style:"width:24px;height:24px",onchange:e=>{wi.enabled=e.target.checked;save();refreshModal()}}),h("span",{},"Show this component")),
    [["a","If"],["b","Then"]].map(([key,label])=>{const item=wi[key],inf=info(item);return h("button",{class:"lrow",onclick:()=>itemForm(isEmptyTile(item)?null:item,v=>{wi[key]=v;save();workingIfThenConfig(u)},{title:"Working Towards "+label,allowEmpty:true,suggest:QUICK_PICKS.behaviors})},h("span",{style:"font-size:30px"},inf.img?h("img",{src:inf.img,alt:""}):(inf.emoji||"➕")),h("span",{},label+": "+(inf.label||"Choose an item")))}),
    h("div",{class:"row",style:"margin-top:12px"},h("button",{class:"primary",onclick:()=>{closeModal();render()}},"Done"))])}
function goalForm(u){const f={img:u.goal.img,pending:null,label:u.goal.label,emoji:u.goal.emoji||""};
  const prev=h("div",{class:"prev"},f.emoji||"🎯");
  const emi=h("input",{type:"text",value:f.emoji,placeholder:"…or paste an emoji",oninput:e=>{f.emoji=e.target.value;prev.textContent=f.emoji||"🎯"}});
  const body=[h("h2",{},"Change goal"),
    h("label",{style:"margin-top:0"},"Upload an image"),imagePicker(f),
    h("label",{},"Goal label (shown and spoken)"),h("input",{type:"text",value:f.label,placeholder:"e.g. iPad time",oninput:e=>f.label=e.target.value}),
    h("label",{},"…or choose an emoji (used when there is no image)"),h("div",{class:"row"},prev,h("div",{style:"flex:1"},emi)),
    emojiPicker(e=>{f.emoji=e;emi.value=e;prev.textContent=e}),
    h("div",{class:"row",style:"margin-top:14px"},h("button",{class:"primary",onclick:async e=>{if(!f.label.trim()&&!f.emoji.trim()&&!f.img&&!f.pending){alert("Add a label, emoji or image.");return}e.target.disabled=true;try{await finishImage(f)}catch(err){alert("Upload failed: "+err.message);e.target.disabled=false;return}u.goal.img=f.img;u.goal.emoji=f.emoji.trim();u.goal.label=f.label.trim();save();closeModal();render()}},"Save"),h("button",{onclick:closeModal},"Cancel"))];
  showModal(()=>body)}

/* =====================================================================
   SCHEDULE + LUNCH: add-item menu
   ===================================================================== */
const libDrafts={};
function libSetup(key,{max,ordered,title,suggest},keep){
  const s=state[key];
  if(!keep||!libDrafts[key])libDrafts[key]=s.date===today()?[...s.todayIds]:[];
  const draft=libDrafts[key];
  const nf=libSetup.nf&&keep?libSetup.nf:(libSetup.nf={label:"",emoji:"",img:null,pending:null});
  const itemBtn=it=>{const i=info(it);return[i.img?h("img",{src:i.img}):h("span",{style:"font-size:32px"},i.emoji||"🔹"),h("span",{},i.label)]};
  const reopen=()=>libSetup(key,{max,ordered,title,suggest},true);
  const addDraft=id=>{if(draft.includes(id)){toast("Already added today");return false}if(draft.length>=max){alert(`Up to ${max} items.`);return false}draft.push(id);return true};
  const addReco=entry=>{const x=recoItems([entry])[0];let it=x.vid?s.lib.find(i=>i.vid===x.vid):s.lib.find(i=>!i.vid&&(i.label||"").toLowerCase()===x.label.toLowerCase());if(!it){it={id:uid(),createdAt:Date.now(),...x};s.lib.push(it)}addDraft(it.id);refreshModal()};
  showModal(()=>{
    const history=[...s.lib].sort((a,b)=>(b.lastUsed||b.createdAt||0)-(a.lastUsed||a.createdAt||0));
    const limit=Math.min(QUICK_RECOMMENDED_LIMIT,suggest.length);
    const recommended=history.slice(0,limit);
    const keys=new Set(history.map(it=>it.vid||info(it).label.toLowerCase()));
    for(const entry of suggest){if(recommended.length>=limit)break;const x=recoItems([entry])[0],key=x.vid||info(x).label.toLowerCase();if(!keys.has(key)){recommended.push(x);keys.add(key)}}
    const todayList=h("div",{},draft.map((id,i)=>{const it=s.lib.find(x=>x.id===id);if(!it)return null;
      return h("div",{class:"lrow","data-id":id},ordered&&h("span",{class:"grip",title:"Drag to reorder"},"☰"),h("div",{class:"sel",style:"border:1px solid var(--line);border-radius:12px;padding:6px 10px;display:flex;align-items:center;gap:10px"},ordered&&h("b",{},i+1+"."),itemBtn(it)),
        h("button",{onclick:()=>{draft.splice(i,1);refreshModal()}},"✕"))}));
    if(ordered&&draft.length>1)setTimeout(()=>sortable(todayList,order=>{draft.splice(0,draft.length,...order);refreshModal()}),0);
    return[h("h2",{},title),
    h("div",{class:"hint"},`Today: ${draft.length} / ${max}${ordered?" — drag ☰ to reorder":""}`),
    draft.length?todayList:h("div",{class:"hint"},"Nothing chosen yet."),
    h("div",{class:"sect"},"Add a new item"),
    imagePicker(nf),
    h("label",{},"Label for a new item"),h("input",{type:"text",value:nf.label,placeholder:"What it says",oninput:e=>nf.label=e.target.value}),
    h("div",{class:"row"},h("div",{class:"prev"},nf.emoji||"🔹"),h("div",{style:"flex:1"},h("input",{type:"text",value:nf.emoji,placeholder:"…or paste an emoji",oninput:e=>{nf.emoji=e;refreshModal()}}))),
    h("details",{class:"emoji-details"},h("summary",{},"Browse all emoji"),emojiPicker(e=>{nf.emoji=e;refreshModal()})),
    h("div",{class:"sect"},"Recommended items"),
    recommended.length?h("div",{class:"qp quick-picks"},recommended.map(item=>{const inf=info(item),saved=!!item.id,outer=h("div",{class:"quick-option"});
      outer.append(h("button",{class:"quick-item"+(saved&&draft.includes(item.id)?" on":""),onclick:()=>{if(saved){const i=draft.indexOf(item.id);if(i>=0)draft.splice(i,1);else addDraft(item.id)}else addReco(suggest.find(e=>{const x=recoItems([e])[0];return(x.vid||info(x).label.toLowerCase())===(item.vid||inf.label.toLowerCase())}));refreshModal()}},
        inf.img?h("img",{src:inf.img,alt:""}):h("span",{class:"quick-emoji"},inf.emoji||"🔹"),h("span",{},inf.label))),
      saved&&outer.append(h("button",{class:"quick-action",title:"Edit saved item",onclick:()=>itemForm(item,v=>{const idx=s.lib.indexOf(item);s.lib[idx]={id:item.id,createdAt:item.createdAt,lastUsed:item.lastUsed,...v};save();reopen()},{title:"Edit saved item"})},"✎"),
        h("button",{class:"quick-action",title:"Delete saved item",onclick:()=>{if(confirm(`Delete "${inf.label}" permanently?`)){s.lib=s.lib.filter(x=>x!==item);const di=draft.indexOf(item.id);if(di>=0)draft.splice(di,1);save();refreshModal()}}},"×"));
      return outer
    })):h("div",{class:"hint"},"No recommended items yet."),
    h("div",{class:"row",style:"margin-top:10px"},h("button",{class:"primary",onclick:async e=>{if(!nf.label.trim()||(!nf.emoji.trim()&&!nf.img&&!nf.pending)){alert("A new item needs a label and an image or emoji.");return}
      e.target.disabled=true;try{await finishImage(nf)}catch(err){alert("Image upload failed: "+err.message);refreshModal();return}
      const make=()=>{const it={id:uid(),createdAt:Date.now(),label:nf.label.trim(),emoji:nf.emoji.trim(),img:nf.img||null};s.lib.push(it);save();addDraft(it.id);nf.label="";nf.emoji="";nf.img=null;nf.pending=null;reopen()};
      if(needsVet(nf.label))vetChooser(nf.label.trim(),make,reopen);else make()}},needsVet(nf.label)?"Next →":"＋ Add this new item")),
    h("div",{class:"row",style:"margin-top:16px;border-top:1px solid var(--line);padding-top:12px"},
      h("button",{class:"ok",onclick:()=>{s.todayIds=[...draft];s.date=today();draft.forEach(id=>{const item=s.lib.find(x=>x.id===id);if(item)item.lastUsed=Date.now()});if(s.done)s.done=s.done.filter(x=>draft.includes(x));ui.lunchChoice=null;libDrafts[key]=null;save();closeModal();render()}},"✔ Done — show today"),
      h("button",{onclick:()=>{libDrafts[key]=null;closeModal()}},"Cancel")) ]})}
const SCHED_OPTS={max:12,ordered:true,title:"Set today's schedule",suggest:QUICK_PICKS.schedule};
const LUNCH_OPTS={max:4,ordered:false,title:"Choose today's lunch options (up to 4)",suggest:QUICK_PICKS.lunch};

/* --- Schedule --- */
function scheduleScreen(){
  const s=state.schedule;
  if(!ready(s))return h("div",{class:"screen",style:"align-items:center;justify-content:center;text-align:center"},
    h("div",{style:"font-size:28px;font-weight:700"},"📅 "+t("schednotset")),h("div",{class:"hint"},t("askadult")),
    h("button",{class:"primary big",onclick:()=>libSetup("schedule",SCHED_OPTS)},"Set up today's schedule"));
  const todo=s.todayIds.filter(id=>!s.done.includes(id)),get=id=>s.lib.find(x=>x.id===id);
  const row=(it,cls,id)=>{const inf=info(it);const el=watchForSign(h("div",{class:"item "+cls,"data-id":id},inf.img?h("img",{src:inf.img,alt:""}):h("span",{class:"pic"},inf.emoji||"🔹"),h("span",{class:"txt"},inf.label)),inf);
    const sb=signBtn(inf);if(sb)el.append(sb);if(ui.edit&&cls!=="done")el.append(h("span",{class:"grip",title:"Drag to reorder"},"☰"));return el};
  const left=todo.map((id,i)=>{const it=get(id);if(!it)return null;const el=row(it,i===0?"next":"",id);el.onclick=()=>{if(ui.edit)return;if(i===0){s.done.push(id);save();speak(info(it).label);render()}};return el});
  const right=s.done.map(id=>{const it=get(id);return it&&row(it,"done",id)});
  const leftCol=h("div",{class:"col"},h("h3",{},t("todo")),todo.length?left:h("div",{class:"hint",style:"font-size:28px;margin:auto"},"🎉 "+t("alldone")));
  if(ui.edit)sortable(leftCol,order=>{s.todayIds=[...s.todayIds.filter(id=>s.done.includes(id)),...order];save();render()});
  const kids=[h("div",{class:"cols"},leftCol,h("div",{class:"col"},h("h3",{},t("done")+" ✓"),right))];
  if(ui.edit)kids.push(h("div",{class:"panel row",style:"justify-content:center"},h("button",{class:"primary",onclick:()=>libSetup("schedule",SCHED_OPTS)},"📋 Change today's schedule"),h("button",{onclick:()=>{s.done=[];save();render()}},"↺ Reset progress"),h("span",{class:"hint"},"Drag ☰ to reorder")));
  return h("div",{class:"screen"},kids)}

/* --- Lunch (the spoken sentence is built from the chosen item itself, not from stale state) --- */
function lunchScreen(){
  const s=state.lunch;
  if(!ready(s))return h("div",{class:"screen",style:"align-items:center;justify-content:center;text-align:center"},
    h("div",{style:"font-size:28px;font-weight:700"},"🍽️ "+t("lunchnotset")),h("div",{class:"hint"},t("askadult")),
    h("button",{class:"primary big",onclick:()=>libSetup("lunch",LUNCH_OPTS)},"Set up today's lunch"));
  const items=s.todayIds.map(id=>s.lib.find(x=>x.id===id)).filter(Boolean),pick=items.find(x=>x.id===ui.lunchChoice)||null;
  const say=it=>t("lunchsay",{x:it?info(it).label:""});
  const sentTile=(em,id)=>{const el=h("button",{class:"tile",style:"--c:#f2c7a5"},h("span",{class:"pic"},em),lab(id));el.onclick=()=>{if(pick)speakHL(el,say(pick))};return el};
  const blank=pick?(()=>{const b=tileEl(info(pick),{c:"#bfe0c3"});b.onclick=()=>speakHL(b,say(pick));return b})():h("div",{class:"tile blank"},h("span",{class:"pic",style:"opacity:.3"},"?"));
  const kids=[h("div",{class:"panel sent"},sentTile("🧍","I"),sentTile("🤲","want"),blank,sentTile("🙏","please")),
    h("div",{class:"optsgrid"},items.map(it=>{const el=tileEl(info(it),{c:"#bfe0c3",cls:pick&&pick!==it?"dim":""});el.onclick=()=>{if(ui.edit||ui.lunchChoice)return;ui.lunchChoice=it.id;render();speak(say(it))};return el}))];
  if(ui.edit)kids.push(h("div",{class:"panel row",style:"justify-content:center"},h("button",{class:"primary",onclick:()=>libSetup("lunch",LUNCH_OPTS)},"📋 Change today's options")));
  return h("div",{class:"screen"},kids)}

/* =====================================================================
   FIRST–THEN / IF–THEN CHART
   ===================================================================== */
function ftScreen(){
  const u=curUser(),ft=u.ft,isIf=ft.mode==="if";
  const headA=t(isIf?"if":"first"),headB=t("then");
  const ia=info(ft.a),ib=info(ft.b),configured=!isEmptyTile(ft.a)&&!isEmptyTile(ft.b);
  const sentence=()=>t(isIf?"ifsay":"firstsay",{a:ia.label,b:ib.label});
  const half=(head,x,inf,which)=>{
    const empty=isEmptyTile(x),el=tileEl(inf,{cls:empty?"empty":"",c:which==="a"?"#f2e3a8":"#bfe0c3"});
    if(empty&&ui.edit)el.append(h("span",{class:"pic"},"➕"));
    el.onclick=()=>{if(ui.edit)itemForm(empty?null:x,v=>{ft[which]=v;save();closeModal();render()},{title:head+" — action",allowEmpty:true,suggest:[...QUICK_PICKS.behaviors,...QUICK_PICKS.choice]});else if(!empty)speakHL(el,head+": "+inf.label)};
    return h("div",{class:"fthalf"},h("h2",{},head),el)};
  const kids=[];
  if(!configured&&!ui.edit)kids.push(h("div",{class:"screen",style:"align-items:center;justify-content:center;text-align:center"},h("div",{style:"font-size:28px;font-weight:700"},"↔️ "+t(isIf?"ifthen":"firstthen")),h("div",{class:"hint"},t("askadult"))));
  else kids.push(h("div",{class:"ft"},half(headA,ft.a,ia,"a"),h("button",{class:"ftmid",style:"border:none;background:none",onclick:()=>{if(configured)speak(sentence())},"aria-label":t("play")},arrow("fwd")),half(headB,ft.b,ib,"b")));
  if(ui.edit)kids.push(h("div",{class:"panel row",style:"justify-content:center"},h("button",{class:"primary",onclick:()=>{ft.mode=isIf?"first":"if";save();render()}},"Switch to "+(isIf?"First–Then":"If–Then")),h("span",{class:"hint"},"Tap each side to choose an action, emoji or image. Students tap a side (or the arrow) to hear it.")));
  return h("div",{class:"screen"},kids)}

/* =====================================================================
   SHARED VISUAL INSTRUCTIONS
   ===================================================================== */
function createInstructionBoard(){
  let name="";
  showModal(()=>[h("h2",{},"New visual instruction board"),h("label",{},"Board name"),h("input",{type:"text",placeholder:"e.g. Washing hands",oninput:e=>name=e.target.value}),
    h("div",{class:"row",style:"margin-top:12px"},h("button",{class:"primary",onclick:()=>{if(!name.trim()){toast("Enter a board name");return}const board={id:uid(),name:name.trim(),steps:[]};state.instructionBoards.push(board);ui.instructionId=board.id;ui.edit=true;save();closeModal();render()}},"Create board"),h("button",{onclick:closeModal},"Cancel"))])}
function escapeHTML(value){return String(value||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function exportInstructionPDF(board){
  const win=window.open("","_blank");
  if(!win){alert("Allow pop-ups to print this instruction board.");return}
  const steps=board.steps.map((step,i)=>{const inf=info(step);return`<article><b>${i+1}.</b>${inf.img?`<img src="${escapeHTML(inf.img)}" alt="">`:`<span class="emoji">${escapeHTML(inf.emoji||"")}</span>`}<span>${escapeHTML(inf.label)}</span></article>`}).join("");
  win.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escapeHTML(board.name)}</title><style>
    body{font:20px/1.35 Arial,sans-serif;color:#111;margin:24px}h1{text-align:center;font-size:30px}
    main{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
    article{border:2px solid #444;border-radius:12px;padding:12px;display:flex;align-items:center;gap:14px;min-height:110px;font-size:24px}
    article b{font-size:30px}img,.emoji{width:90px;height:90px;object-fit:contain;display:grid;place-items:center;font-size:64px}
    @media print{body{margin:12mm}article{break-inside:avoid}}
  </style></head><body><h1>${escapeHTML(board.name)}</h1><main>${steps}</main><script>window.onload=()=>setTimeout(()=>window.print(),250)<\/script></body></html>`);
  win.document.close()
}
function instructionsScreen(){
  const board=state.instructionBoards.find(x=>x.id===ui.instructionId);
  if(!board)return h("div",{class:"screen instructions-screen"},h("div",{class:"pagehead"},"🪥 Visual prompting"),
    h("div",{class:"hint"},"Step-by-step picture instructions are shared with everyone using this app."),
    h("div",{class:"instruction-list"},state.instructionBoards.map(b=>h("button",{class:"instruction-card",onclick:()=>{ui.instructionId=b.id;render()}},h("span",{class:"pic"},"📋"),h("strong",{},b.name),h("small",{},b.steps.length+" steps")))),
    ui.edit&&h("button",{class:"primary big",onclick:createInstructionBoard},"＋ Create instruction board"),
    !state.instructionBoards.length&&!ui.edit&&h("div",{class:"hint"},"An adult can create the first instruction board using Edit."));
  const kids=[h("div",{class:"row instruction-toolbar"},h("button",{onclick:()=>{ui.instructionId=null;render()}},"← All boards"),h("div",{class:"title"},board.name),h("button",{class:"primary",onclick:()=>exportInstructionPDF(board)},"🖨 Print / Save as PDF"))];
  if(ui.edit)kids.push(h("div",{class:"row"},h("label",{},"Board name"),h("input",{type:"text",value:board.name,oninput:e=>{board.name=e.target.value;save()}}),h("button",{class:"danger",onclick:()=>{if(confirm(`Delete "${board.name}"?`)){state.instructionBoards=state.instructionBoards.filter(x=>x!==board);ui.instructionId=null;save();render()}}},"Delete board")));
  kids.push(h("div",{class:"instruction-steps"},board.steps.map((step,i)=>{const inf=info(step);const card=h("button",{class:"instruction-step",onclick:()=>speak(inf.label)},h("b",{},`${i+1}`),inf.img?h("img",{src:inf.img,alt:""}):h("span",{class:"step-emoji"},inf.emoji||"🔹"),h("span",{},inf.label));
    if(ui.edit){card.onclick=()=>itemForm(step,v=>{board.steps[i]=v;save();closeModal();render()},{title:`Edit step ${i+1}`,vet:false});card.append(h("span",{class:"remove-step",onclick:e=>{e.stopPropagation();board.steps.splice(i,1);save();render()}},"✕"))}return card})));
  if(ui.edit)kids.push(h("button",{class:"primary",onclick:()=>itemForm(null,v=>{board.steps.push(v);save();closeModal();render()},{title:"Add instruction step",vet:false})},"＋ Add step"));
  return h("div",{class:"screen instructions-screen"},kids)
}

/* =====================================================================
   TALK
   ===================================================================== */
const POS={P:"#e3d27a",V:"#9fd3a7",A:"#9ccbe6",N:"#efb98a",S:"#e8a9c6",Q:"#c9b6e8",F:"#c4cad3",E:"#a9c4b4"};
const POSKEY={P:"people",V:"posV",A:"posA",N:"posN",S:"posS",Q:"posQ",F:"posF"};

/* simplified board: suggests what is likely to come next */
const STARTERS=["I","want","need","dontwant","the","help","stop","yes","no"];
const FOODS_ALL=Object.keys(V).filter(k=>V[k].g==="food"&&k!=="food"),DRINKS_ALL=Object.keys(V).filter(k=>V[k].g==="drink");
const EMO=["happy","sad","angry","tired","hungry","thirsty","scared","sick","frustrated","excited","confused","ready"];
const PLACES=["home","school","bathroom","outside","car","bus","vacation"],PLAYK=["toy","computer","outside","music","tv","game"];
const LIKEK=["music","toy","tv","game","outside",...FOODS_ALL.slice(0,6)],COMPLETE=["and","but","because","please","now","more"],CLAUSE=["I","you","want","help","stop","no"];
const NX={I:["want","need","dontwant","feel","like","go","am","play"],you:["want","need","feel","like","go","play","help"],we:["want","need","feel","like","go","play","help"],me:["want","help","more","go","play","like"],
  want:["food","toeat","toy","play","drink","help","more"],need:["bathroom","break","help","water","doctor","more"],
  dontwant:[...FOODS_ALL,...PLAYK,"break","bathroom"],the:["ball"],ball:["is"],is:["green","good","bad","big","little","same","different"],food:FOODS_ALL,toy:PLAYK,feel:EMO,am:EMO,
  like:LIKEK,dont:LIKEK,go:PLACES,togo:PLACES,toeat:FOODS_ALL,eat:FOODS_ALL,todrink:DRINKS_ALL,drink:DRINKS_ALL,toplay:PLAYK,play:PLAYK,
  help:["me","bathroom","doctor","pain","now","please"],stop:["please","now","break","finished"],more:["apple","water","juice","music","play","please"],
  yes:["I","want","and","but","please","because"],no:["I","more","stop","but","please","because"]};
const CATOF={eat:"food",toeat:"food",drink:"drink",todrink:"drink",play:"play",toplay:"play",feel:"feel",go:"places",togo:"places"};
/* icons from this user's My Choices pages that are linked to a category */
function customFor(u,cat){const out=[],seen=new Set();
  u.pages.forEach(p=>{if(p.cat!==cat)return;p.tiles.forEach(tl=>{if(isEmptyTile(tl))return;
    if(tl.vid){if(!seen.has(tl.vid)){seen.add(tl.vid);out.push(tl.vid)}}
    else if(tl.label&&!seen.has(tl.label.toLowerCase())){seen.add(tl.label.toLowerCase());out.push({text:tl.label,emoji:tl.emoji,img:tl.img})}})});return out}
function nextFor(s,u){
  const last=s[s.length-1];let list;
  if(!last.id)list=COMPLETE;
  else if(last.id==="but")list=CLAUSE;
  else if(last.id==="because")list=["I","you","pain","tired","hungry","sick"];
  else if(last.id==="and"){const prev=[...s].slice(0,-1).reverse().find(x=>x.id&&!["but","because","please","now"].includes(x.id));
    const v=prev&&V[prev.id];list=CLAUSE;
    if(v){if(v.g==="emo")list=EMO.filter(x=>x!==prev.id);else if(v.g==="food")list=FOODS_ALL.filter(x=>x!==prev.id);else if(v.g==="drink")list=DRINKS_ALL.filter(x=>x!==prev.id);else if(v.g==="place")list=PLACES.filter(x=>x!==prev.id);else if(v.pos==="N")list=PLAYK.filter(x=>x!==prev.id)}}
  else list=NX[last.id]||COMPLETE.filter(x=>x!==last.id);
  const cat=last.id&&CATOF[last.id];
  if(cat){const extra=customFor(u,cat),ids=new Set(list.filter(x=>typeof x==="string"));return[...extra.filter(x=>typeof x!=="string"||!ids.has(x)),...list]}
  return list}
/* always a 4x2 grid: bottom-left = Back, bottom-right = More (they become regular items when not needed) */
function layoutPages(items,canBackLevel){
  const pages=[];let i=0,p=0;
  for(;;){const back=canBackLevel||p>0,rem=items.length-i,lastCap=back?7:8;
    if(rem<=lastCap){pages.push({items:items.slice(i),back,more:false});break}
    const cap=back?6:7;pages.push({items:items.slice(i,i+cap),back,more:true});i+=cap;p++}
  return pages}
const talkInfo=x=>typeof x==="string"?{label:lab(x),emoji:V[x].em,img:null,key:signKey(V[x].tr[0]),pos:V[x].pos}:{label:x.text,emoji:x.emoji||"",img:x.img||null,key:signKey(x.text),pos:"N"};
const tokText=tk=>tk.id?lab(tk.id):tk.text;
function addToken(tk){
  const last=ui.sentence[ui.sentence.length-1],g=tk.id&&V[tk.id]&&V[tk.id].g;
  if(g&&last&&last.id&&V[last.id]&&V[last.id].g===g)ui.sentence.pop();   // "I" then "me" replaces "I"
  ui.sentence.push(tk)}

/* full board: the browsable tree */
const K=(id,...kids)=>({id,kids}),kl=ids=>ids.map(i=>K(i));
const FULLHOME=()=>[K("I",...kl(["my","we","you","want","need","dontwant"])),
  K("the",K("ball",K("is",K("green")))),
  K("want",K("food",...kl(FOODS_ALL)),K("toeat",K("food",...kl(FOODS_ALL)),K("eat")),K("help"),K("more"),K("drink",...kl(DRINKS_ALL)),K("play",...kl(["toy","computer","outside"])),K("break")),
  K("need",...kl(["bathroom","break","help","water","doctor"])),K("dontwant",...kl([...FOODS_ALL,...PLAYK,"break","bathroom"])),
  K("feel",...kl(["happy","sad","angry","tired","scared","frustrated","excited","confused","sick","pain"])),K("am",...kl(["happy","sad","tired","hungry","thirsty","sick","ready","notready"])),
  K("eat",K("food",...kl(FOODS_ALL)),K("hungry")),K("play",...kl(["toy","computer","outside","music","tv","game"])),K("go",...kl(["home","school","bathroom","outside","car","bus","vacation"])),
  K("say",...kl(["hello","thanks","sorry","stop","help"])),K("like",...kl(["music","food","toy"])),K("dont",...kl(["music","food"])),K("more",...kl(["later","want"])),K("help",...kl(["bathroom","pain","doctor"])),K("stop",...kl(["break","finished"])),
  ...kl(["yes","no","please","thanks","what","where","who","when","why","how","and","or","but","because","not","in","on","up","down","with","for","out","to","good","bad","same","different","fast","slow","big","little","people","family","friend","time","food","bathroom","home","school","music","finished","wait","open","close","choose","rest","drink"])];

function talkScreen(){
  const u=curUser(),full=u.talkMode==="full";
  const resetNav=()=>{ui.tpage=0;ui.stack=[]};
  const sentenceBar=h("div",{class:"panel row"},h("div",{class:"words"},ui.sentence.map(tk=>h("span",{class:"chip"},tokText(tk)))),
    h("button",{class:"primary",onclick:()=>speak(joinWords(ui.sentence.map(tokText)))},"▶ "+t("play")),
    h("button",{"aria-label":"Undo",onclick:()=>{ui.sentence.pop();ui.forceHome=false;resetNav();render()}},"⌫"),
    h("button",{"aria-label":"Clear",onclick:()=>{ui.sentence=[];ui.forceHome=false;resetNav();render()}},"🗑"),
    h("button",{class:"ok",onclick:()=>{ui.forceHome=true;resetNav();render()}},"⌂ "+t("home")));
  const kids=[sentenceBar];
  if(!full){
    const atHome=ui.forceHome||!ui.sentence.length;
    const items=atHome?STARTERS:nextFor(ui.sentence,u);
    const pages=layoutPages(items,!atHome);ui.tpage=Math.min(ui.tpage,pages.length-1);
    const pg=pages[ui.tpage],q=[...pg.items];
    const cells=[];
    for(let s=0;s<8;s++){
      if(s===4&&pg.back){cells.push(h("button",{class:"navtile back",onclick:()=>{if(ui.tpage>0)ui.tpage--;else{ui.sentence.pop();ui.forceHome=false;ui.tpage=0}render()}},h("span",{class:"arr"},arrow("back")),t("back")));continue}
      if(s===7&&pg.more){cells.push(h("button",{class:"navtile more",onclick:()=>{ui.tpage++;render()}},h("span",{class:"arr"},arrow("fwd")),t("more")));continue}
      const x=q.shift();if(x===undefined){cells.push(h("div",{}));continue}
      const inf=talkInfo(x),el=tileEl(inf,{cls:"subtle",c:POS[inf.pos]});
      el.onclick=()=>{addToken(typeof x==="string"?{id:x}:{text:x.text,emoji:x.emoji,img:x.img});speak(inf.label);ui.forceHome=false;ui.tpage=0;render()};
      cells.push(el)}
    kids.push(h("div",{class:"grid g42"},cells));
  }else{
    const nodes=ui.stack.length?ui.stack[ui.stack.length-1].kids:FULLHOME();
    kids.push(h("div",{class:"grid",style:"grid-template-columns:repeat(auto-fill,minmax(110px,1fr));grid-auto-rows:minmax(96px,auto);overflow:auto;align-content:start"},nodes.map(n=>{
      const inf=talkInfo(n.id),el=tileEl(inf,{cls:"small",c:POS[inf.pos]});
      el.onclick=()=>{addToken({id:n.id});speak(inf.label);if(n.kids.length)ui.stack.push(n);else ui.stack=[];render()};return el})));
    kids.push(h("div",{class:"legend"},Object.keys(POSKEY).map(k=>h("span",{style:`background:${POS[k]}`},t(POSKEY[k])))));
    if(ui.stack.length)kids.push(h("div",{class:"row",style:"justify-content:center"},h("button",{class:"backbtn",onclick:()=>{ui.stack.pop();render()}},arrow("back")+" "+t("back"))));
  }
  if(ui.edit)kids.push(h("div",{class:"panel row",style:"justify-content:center"},
    h("button",{class:"primary",onclick:()=>{u.talkMode=full?"simple":"full";resetNav();ui.forceHome=false;save();render()}},full?"Switch to Simplified version":"Switch to Full version"),
    h("button",{onclick:()=>keyboardModal()},"⌨ Keyboard"),h("span",{class:"hint"},`${u.name}: ${full?"Full":"Simplified"}`)));
  return h("div",{class:"screen talk-screen"},kids)}
function keyboardModal(){let tx="";showModal(()=>[h("h2",{},"⌨ Type a word or phrase"),h("input",{type:"text",placeholder:"Type here…",oninput:e=>tx=e.target.value}),
  h("div",{class:"row",style:"margin-top:12px"},h("button",{class:"primary",onclick:()=>{if(tx.trim()){ui.sentence.push({text:tx.trim()});speak(tx.trim())}closeModal();render()}},"Add to sentence"),h("button",{onclick:closeModal},"Cancel"))])}

/* =====================================================================
   RENDER / BOOT
   ===================================================================== */
const SCREENS={users:usersScreen,menu:menuScreen,board:boardScreen,goal:goalScreen,schedule:scheduleScreen,lunch:lunchScreen,ft:ftScreen,talk:talkScreen,instructions:instructionsScreen};
function render(){
  ensureToday();document.body.classList.toggle("dark",!!prefs.dark);
  document.documentElement.lang=prefs.lang;document.documentElement.dir=isRTL()?"rtl":"ltr";
  if(ui.screen!=="users"&&!curUser()){ui.screen="users";ui.userId=null;localStorage.removeItem("tt_active_user")}
  const app=$("app");app.innerHTML="";
  if(ui.hideHeader)app.append(holdBtn("▼ Show header",()=>{ui.hideHeader=false;render()},{cls:"showhdr"}));
  else app.append(topbar());
  if(ui.edit)app.append(editbar());
  app.append(SCREENS[ui.screen]());
  if(!ui.hideHeader)app.append(footbar());
  requestAnimationFrame(()=>{fitTileLabels(app);discoverVisibleSigns(app)})}
window.addEventListener("resize",()=>requestAnimationFrame(()=>fitTileLabels(document)));
document.addEventListener("visibilitychange",()=>{if(!document.hidden)render()});
window.addEventListener("popstate",()=>{
  const route=location.hash.slice(1);
  ui.screen=ui.userId&&state.users.some(u=>u.id===ui.userId)?(ROUTE_SCREENS.includes(route)?route:ENTRY_DEFAULT):"users";
  ui.edit=false;ui.page=0;ui.lunchChoice=null;ui.sentence=[];ui.stack=[];ui.forceHome=false;ui.tpage=0;ui.miniOpen=false;
  render()});
render();initFirebase();
