// The Devanagari chart (components/HindiAlphabet.tsx): every letter and mark, laid out by how it is said. The words and
// sentences were written for this chart; no Hindi speaker has checked them (data/hindi-review.csv).
export interface Letter {
  ch: string; ro: string; name: string; say: string;
  word: string[]; sentence: string[];   // [Hindi, romanization, English]
  note?: string; confuse?: string;      // confuse: the letter it is easy to mistake this one for
}
export interface LetterGroup { id: string; name: string; about: string; letters: Letter[] }
export const LETTER_GROUPS: LetterGroup[] = [
  { id: "vowels", name: "Vowels", about: "The full letter, used when a vowel starts a word or syllable.", letters: [
    {"ch": "अ", "ro": "a", "name": "short a", "say": "Like the u in “but”.", "word": ["अब", "ab", "now"], "sentence": ["अब चलिए।", "ab chaliye", "Let us go now."], "note": "Every bare consonant already carries this sound.", "confuse": "ा"},
    {"ch": "आ", "ro": "aa", "name": "long aa", "say": "Like the a in “father”. Open your mouth wide and hold it.", "word": ["आम", "aam", "mango"], "sentence": ["यह आम मीठा है।", "yah aam meethaa hai", "This mango is sweet."]},
    {"ch": "इ", "ro": "i", "name": "short i", "say": "Like the i in “sit”.", "word": ["इधर", "idhar", "this way"], "sentence": ["इधर आइए।", "idhar aaiye", "Please come this way."], "confuse": "ई"},
    {"ch": "ई", "ro": "ee", "name": "long ee", "say": "Like the ee in “seen”, held longer than इ.", "word": ["ईमानदार", "eemaandaar", "honest"], "sentence": ["वह ईमानदार आदमी है।", "vah eemaandaar aadmee hai", "He is an honest man."], "confuse": "इ"},
    {"ch": "उ", "ro": "u", "name": "short u", "say": "Like the u in “put”.", "word": ["उधर", "udhar", "that way"], "sentence": ["उधर मत जाइए।", "udhar mat jaaiye", "Please do not go that way."], "confuse": "ऊ"},
    {"ch": "ऊ", "ro": "oo", "name": "long oo", "say": "Like the oo in “food”, held longer than उ.", "word": ["ऊपर", "oopar", "above"], "sentence": ["मेरा कमरा ऊपर है।", "meraa kamraa oopar hai", "My room is upstairs."], "confuse": "उ"},
    {"ch": "ऋ", "ro": "ri", "name": "vocalic r", "say": "Said “ri”, as in “rich”.", "word": ["ऋषि", "rishi", "sage"], "sentence": ["वे एक महान ऋषि थे।", "ve ek mahaan rishi the", "He was a great sage."], "note": "Found only in words taken from Sanskrit."},
    {"ch": "ए", "ro": "e", "name": "e", "say": "Like “ay” in “say”, without sliding to a y.", "word": ["एक", "ek", "one"], "sentence": ["मुझे एक चाय दीजिए।", "mujhe ek chaay deejiye", "Please give me one tea."], "confuse": "ऐ"},
    {"ch": "ऐ", "ro": "ai", "name": "ai", "say": "Close to the e in “bell”, held long.", "word": ["ऐनक", "ainak", "eyeglasses"], "sentence": ["मेरी ऐनक कहाँ है?", "meree ainak kahaan hai", "Where are my glasses?"], "confuse": "ए"},
    {"ch": "ओ", "ro": "o", "name": "o", "say": "Like the o in “go”, without sliding to a w.", "word": ["ओस", "os", "dew"], "sentence": ["घास पर ओस है।", "ghaas par os hai", "There is dew on the grass."], "confuse": "औ"},
    {"ch": "औ", "ro": "au", "name": "au", "say": "Like the aw in “saw”.", "word": ["औरत", "aurat", "woman"], "sentence": ["वह औरत डॉक्टर है।", "vah aurat daaktar hai", "That woman is a doctor."], "confuse": "ओ"},
  ] },
  { id: "signs", name: "Vowel signs", about: "The short form of a vowel, written on a consonant. Shown here on क.", letters: [
    {"ch": "ा", "ro": "aa", "name": "sign of आ", "say": "Written after the consonant.", "word": ["काम", "kaam", "work"], "sentence": ["मुझे काम है।", "mujhe kaam hai", "I have work."]},
    {"ch": "ि", "ro": "i", "name": "sign of इ", "say": "Written BEFORE the consonant but said after it: कि is “ki”.", "word": ["किताब", "kitaab", "book"], "sentence": ["यह मेरी किताब है।", "yah meree kitaab hai", "This is my book."], "confuse": "ी"},
    {"ch": "ी", "ro": "ee", "name": "sign of ई", "say": "Written after the consonant.", "word": ["पानी", "paanee", "water"], "sentence": ["पानी ठंडा है।", "paanee thandaa hai", "The water is cold."], "confuse": "ि"},
    {"ch": "ु", "ro": "u", "name": "sign of उ", "say": "A small hook under the consonant. With र it sits at the side: रु.", "word": ["गुरु", "guru", "teacher or guide"], "sentence": ["वे मेरे गुरु हैं।", "ve mere guru hain", "He is my teacher."], "confuse": "ू"},
    {"ch": "ू", "ro": "oo", "name": "sign of ऊ", "say": "A hook under the consonant, turned the other way. With र: रू.", "word": ["दूध", "doodh", "milk"], "sentence": ["दूध ताज़ा है।", "doodh taazaa hai", "The milk is fresh."], "confuse": "ु"},
    {"ch": "ृ", "ro": "ri", "name": "sign of ऋ", "say": "A small curl under the consonant.", "word": ["कृपया", "kripayaa", "please"], "sentence": ["कृपया बैठिए।", "kripayaa baithiye", "Please sit."]},
    {"ch": "े", "ro": "e", "name": "sign of ए", "say": "One stroke above the line.", "word": ["मेज़", "mez", "table"], "sentence": ["किताब मेज़ पर है।", "kitaab mez par hai", "The book is on the table."], "confuse": "ै"},
    {"ch": "ै", "ro": "ai", "name": "sign of ऐ", "say": "Two strokes above the line.", "word": ["पैसा", "paisaa", "money"], "sentence": ["पैसा कम है।", "paisaa kam hai", "Money is short."], "confuse": "े"},
    {"ch": "ो", "ro": "o", "name": "sign of ओ", "say": "A line after the consonant with one stroke above.", "word": ["लोग", "log", "people"], "sentence": ["लोग आ रहे हैं।", "log aa rahe hain", "People are coming."], "confuse": "ौ"},
    {"ch": "ौ", "ro": "au", "name": "sign of औ", "say": "A line after the consonant with two strokes above.", "word": ["कौन", "kaun", "who"], "sentence": ["आप कौन हैं?", "aap kaun hain", "Who are you?"], "confuse": "ो"},
    {"ch": "ॉ", "ro": "o", "name": "sign for English o", "say": "The open o of English words like “doctor” and “office”.", "word": ["डॉक्टर", "daaktar", "doctor"], "sentence": ["डॉक्टर यहाँ हैं।", "daaktar yahaan hain", "The doctor is here."], "note": "Used only in words borrowed from English."},
  ] },
  { id: "marks", name: "Other marks", about: "Dots and strokes that change how a letter sounds.", letters: [
    {"ch": "ं", "ro": "n / m", "name": "anusvara (the dot)", "say": "An n or m made in the same place as the next consonant.", "word": ["हिंदी", "hindee", "Hindi"], "sentence": ["मैं हिंदी बोलता हूँ।", "main hindee boltaa hoon", "I speak Hindi."], "note": "Before प फ ब भ it sounds like m: लंबा is “lambaa”.", "confuse": "ँ"},
    {"ch": "ँ", "ro": "n (nasal)", "name": "chandrabindu (the moon-dot)", "say": "The vowel itself goes through the nose. No clear n.", "word": ["माँ", "maan", "mother"], "sentence": ["माँ घर पर हैं।", "maan ghar par hain", "Mom is at home."], "note": "When a sign already sits above the line, only the dot is written (में, नहीं).", "confuse": "ं"},
    {"ch": "ः", "ro": "h", "name": "visarga", "say": "A light breath after the vowel.", "word": ["दुःख", "duhkh", "sorrow"], "sentence": ["मुझे बहुत दुःख है।", "mujhe bahut duhkh hai", "I am very sorry."], "note": "Rare; found in words from Sanskrit."},
    {"ch": "्", "ro": "(no vowel)", "name": "halant (virama)", "say": "Removes the built-in “a” from a consonant, which lets two consonants join.", "word": ["अच्छा", "achchhaa", "good"], "sentence": ["यह अच्छा है।", "yah achchhaa hai", "This is good."], "note": "Usually you see the joined shape, not the stroke itself."},
    {"ch": "़", "ro": "(changes the sound)", "name": "nukta (the dot below)", "say": "Makes a new sound for words from Persian, Arabic and English, and for the flapped r.", "word": ["ज़रूरी", "zarooree", "necessary"], "sentence": ["यह बहुत ज़रूरी है।", "yah bahut zarooree hai", "This is very necessary."], "note": "Many people leave it out in writing."},
    {"ch": "।", "ro": "(full stop)", "name": "danda", "say": "Ends a sentence, like a period.", "word": ["नमस्ते", "namaste", "hello"], "sentence": ["यह मेरा घर है।", "yah meraa ghar hai", "This is my house."], "note": "The question mark and comma are the same as in English."},
  ] },
  { id: "k", name: "Back of the mouth", about: "The back of the tongue touches the soft palate.", letters: [
    {"ch": "क", "ro": "ka", "name": "ka", "say": "A k with no puff of air, as in “sky”.", "word": ["कमरा", "kamraa", "room"], "sentence": ["कमरा साफ़ है।", "kamraa saaf hai", "The room is clean."], "note": "क़ (qa), with a dot, is said further back; many speakers just say क.", "confuse": "ख"},
    {"ch": "ख", "ro": "kha", "name": "kha", "say": "A k with a strong puff of air.", "word": ["खाना", "khaanaa", "food"], "sentence": ["खाना तैयार है।", "khaanaa taiyaar hai", "The food is ready."], "note": "ख़ (xa), with a dot, is rough like the ch in Scottish “loch”.", "confuse": "क"},
    {"ch": "ग", "ro": "ga", "name": "ga", "say": "A hard g, as in “go”.", "word": ["गाय", "gaay", "cow"], "sentence": ["गाय खेत में है।", "gaay khet mein hai", "The cow is in the field."], "confuse": "घ"},
    {"ch": "घ", "ro": "gha", "name": "gha", "say": "A g released with a breathy puff.", "word": ["घर", "ghar", "house"], "sentence": ["घर बड़ा है।", "ghar baraa hai", "The house is big."], "confuse": "ग"},
    {"ch": "ङ", "ro": "nga", "name": "nga", "say": "The ng in “sing”.", "word": ["रंग", "rang", "color"], "sentence": ["यह रंग अच्छा है।", "yah rang achchhaa hai", "This color is nice."], "note": "Rarely written: the dot above (रंग) stands in for it."},
  ] },
  { id: "ch", name: "Front of the palate", about: "The flat of the tongue touches the roof of the mouth.", letters: [
    {"ch": "च", "ro": "cha", "name": "cha", "say": "A ch with no puff of air.", "word": ["चाय", "chaay", "tea"], "sentence": ["चाय गरम है।", "chaay garam hai", "The tea is hot."], "confuse": "छ"},
    {"ch": "छ", "ro": "chha", "name": "chha", "say": "A ch with a strong puff of air.", "word": ["छत", "chhat", "roof"], "sentence": ["बच्चे छत पर हैं।", "bachche chhat par hain", "The children are on the roof."], "confuse": "च"},
    {"ch": "ज", "ro": "ja", "name": "ja", "say": "Like the j in “jam”.", "word": ["जगह", "jagah", "place"], "sentence": ["यह अच्छी जगह है।", "yah achchhee jagah hai", "This is a good place."], "confuse": "झ"},
    {"ch": "झ", "ro": "jha", "name": "jha", "say": "A j with a breathy puff.", "word": ["झील", "jheel", "lake"], "sentence": ["झील सुंदर है।", "jheel sundar hai", "The lake is beautiful."], "confuse": "ज"},
    {"ch": "ञ", "ro": "nya", "name": "nya", "say": "The ny in “canyon”.", "word": ["ज्ञान", "gyaan", "knowledge"], "sentence": ["उन्हें बहुत ज्ञान है।", "unhen bahut gyaan hai", "He has great knowledge."], "note": "Almost never alone. Inside ज्ञ the pair is said “gya”."},
  ] },
  { id: "tt", name: "Tongue curled back", about: "Curl the tip of the tongue back to the roof of the mouth.", letters: [
    {"ch": "ट", "ro": "ta", "name": "hard ta", "say": "A t with the tongue curled back, no puff.", "word": ["टोपी", "topee", "cap"], "sentence": ["यह टोपी नई है।", "yah topee naee hai", "This cap is new."], "note": "English t sounds like this one to a Hindi ear.", "confuse": "त"},
    {"ch": "ठ", "ro": "tha", "name": "hard tha", "say": "The curled-back t with a puff.", "word": ["ठंडा", "thandaa", "cold"], "sentence": ["मौसम ठंडा है।", "mausam thandaa hai", "The weather is cold."], "confuse": "थ"},
    {"ch": "ड", "ro": "da", "name": "hard da", "say": "A d with the tongue curled back.", "word": ["डर", "dar", "fear"], "sentence": ["मुझे डर नहीं है।", "mujhe dar naheen hai", "I am not afraid."], "confuse": "द"},
    {"ch": "ढ", "ro": "dha", "name": "hard dha", "say": "The curled-back d, breathy.", "word": ["ढोल", "dhol", "drum"], "sentence": ["वह ढोल बजाता है।", "vah dhol bajaataa hai", "He plays the drum."], "confuse": "ध"},
    {"ch": "ण", "ro": "na", "name": "hard na", "say": "An n with the tongue curled back.", "word": ["कारण", "kaaran", "reason"], "sentence": ["इसका कारण क्या है?", "iskaa kaaran kyaa hai", "What is the reason for this?"], "note": "Never begins an everyday word.", "confuse": "न"},
  ] },
  { id: "t", name: "Tongue on the teeth", about: "The tip of the tongue touches the upper teeth.", letters: [
    {"ch": "त", "ro": "ta", "name": "soft ta", "say": "A t on the teeth, no puff.", "word": ["तेल", "tel", "oil"], "sentence": ["तेल महँगा है।", "tel mahangaa hai", "Oil is expensive."], "confuse": "ट"},
    {"ch": "थ", "ro": "tha", "name": "soft tha", "say": "The toothed t with a puff. Not the English th.", "word": ["थैला", "thailaa", "bag"], "sentence": ["थैला भारी है।", "thailaa bhaaree hai", "The bag is heavy."], "confuse": "ठ"},
    {"ch": "द", "ro": "da", "name": "soft da", "say": "A d on the teeth.", "word": ["दुकान", "dukaan", "shop"], "sentence": ["दुकान खुली है।", "dukaan khulee hai", "The shop is open."], "confuse": "ड"},
    {"ch": "ध", "ro": "dha", "name": "soft dha", "say": "The toothed d, breathy.", "word": ["धूप", "dhoop", "sunshine"], "sentence": ["आज धूप तेज़ है।", "aaj dhoop tez hai", "The sun is strong today."], "confuse": "ढ"},
    {"ch": "न", "ro": "na", "name": "na", "say": "Like the n in “not”.", "word": ["नाम", "naam", "name"], "sentence": ["आपका नाम क्या है?", "aapkaa naam kyaa hai", "What is your name?"], "confuse": "ण"},
  ] },
  { id: "p", name: "With the lips", about: "Both lips come together.", letters: [
    {"ch": "प", "ro": "pa", "name": "pa", "say": "A p with no puff of air, as in “spin”.", "word": ["पानी", "paanee", "water"], "sentence": ["पानी पीजिए।", "paanee peejiye", "Please drink some water."], "confuse": "फ"},
    {"ch": "फ", "ro": "pha", "name": "pha", "say": "A p with a strong puff. Not an f.", "word": ["फल", "phal", "fruit"], "sentence": ["फल ताज़ा है।", "phal taazaa hai", "The fruit is fresh."], "note": "फ़, with a dot, is the f sound.", "confuse": "प"},
    {"ch": "ब", "ro": "ba", "name": "ba", "say": "Like the b in “bat”.", "word": ["बाज़ार", "baazaar", "market"], "sentence": ["बाज़ार पास है।", "baazaar paas hai", "The market is nearby."], "confuse": "भ"},
    {"ch": "भ", "ro": "bha", "name": "bha", "say": "A b with a breathy puff.", "word": ["भाई", "bhaaee", "brother"], "sentence": ["मेरा भाई बड़ा है।", "meraa bhaaee baraa hai", "My brother is older."], "confuse": "ब"},
    {"ch": "म", "ro": "ma", "name": "ma", "say": "Like the m in “map”.", "word": ["मकान", "makaan", "house"], "sentence": ["यह मकान पुराना है।", "yah makaan puraanaa hai", "This house is old."]},
  ] },
  { id: "y", name: "Glides", about: "Halfway between a vowel and a consonant.", letters: [
    {"ch": "य", "ro": "ya", "name": "ya", "say": "Like the y in “yes”.", "word": ["यात्रा", "yaatraa", "journey"], "sentence": ["आपकी यात्रा कैसी थी?", "aapkee yaatraa kaisee thee", "How was your trip?"]},
    {"ch": "र", "ro": "ra", "name": "ra", "say": "A light tap of the tongue, like the tt in American “better”.", "word": ["रोटी", "rotee", "flatbread"], "sentence": ["रोटी गरम है।", "rotee garam hai", "The roti is hot."], "confuse": "ड़"},
    {"ch": "ल", "ro": "la", "name": "la", "say": "Like the l in “let”.", "word": ["लड़का", "larkaa", "boy"], "sentence": ["लड़का छोटा है।", "larkaa chhotaa hai", "The boy is small."]},
    {"ch": "व", "ro": "va", "name": "va", "say": "Between an English v and w, with lips barely touching the teeth.", "word": ["वकील", "vakeel", "lawyer"], "sentence": ["मेरे चाचा वकील हैं।", "mere chaachaa vakeel hain", "My uncle is a lawyer."]},
  ] },
  { id: "s", name: "Hissing sounds and h", about: "Air flows without stopping.", letters: [
    {"ch": "श", "ro": "sha", "name": "sha", "say": "Like the sh in “she”.", "word": ["शहर", "shahar", "city"], "sentence": ["शहर बड़ा है।", "shahar baraa hai", "The city is big."], "confuse": "स"},
    {"ch": "ष", "ro": "sha", "name": "sha (Sanskrit)", "say": "Today said the same as श.", "word": ["भाषा", "bhaashaa", "language"], "sentence": ["हिंदी सुंदर भाषा है।", "hindee sundar bhaashaa hai", "Hindi is a beautiful language."], "note": "Appears in words taken from Sanskrit.", "confuse": "श"},
    {"ch": "स", "ro": "sa", "name": "sa", "say": "Like the s in “sun”.", "word": ["सड़क", "sarak", "road"], "sentence": ["सड़क लंबी है।", "sarak lambee hai", "The road is long."], "confuse": "श"},
    {"ch": "ह", "ro": "ha", "name": "ha", "say": "Like the h in “hat”, but breathier.", "word": ["हवा", "havaa", "air or wind"], "sentence": ["हवा ठंडी है।", "havaa thandee hai", "The wind is cold."]},
  ] },
  { id: "dot", name: "Dotted letters", about: "A dot below makes a new sound.", letters: [
    {"ch": "ड़", "ro": "ra", "name": "flapped r", "say": "Curl the tongue back and flick it down.", "word": ["लड़की", "larkee", "girl"], "sentence": ["लड़की पढ़ती है।", "larkee parhtee hai", "The girl is studying."], "note": "Never begins a word.", "confuse": "ढ़"},
    {"ch": "ढ़", "ro": "rha", "name": "breathy flapped r", "say": "The same flick with a breathy puff.", "word": ["पढ़ना", "parhnaa", "to read"], "sentence": ["मुझे पढ़ना पसंद है।", "mujhe parhnaa pasand hai", "I like to read."], "note": "Never begins a word.", "confuse": "ड़"},
    {"ch": "ज़", "ro": "za", "name": "za", "say": "Like the z in “zoo”.", "word": ["ज़मीन", "zameen", "land"], "sentence": ["यह हमारी ज़मीन है।", "yah hamaaree zameen hai", "This is our land."], "note": "Many speakers say ज when the word is casual.", "confuse": "ज"},
    {"ch": "फ़", "ro": "fa", "name": "fa", "say": "Like the f in “fun”.", "word": ["फ़ोन", "fon", "phone"], "sentence": ["आपका फ़ोन बज रहा है।", "aapkaa fon baj rahaa hai", "Your phone is ringing."], "confuse": "फ"},
  ] },
  { id: "join", name: "Common joined letters", about: "Two consonants with a shape of their own.", letters: [
    {"ch": "क्ष", "ro": "ksha", "name": "क् + ष", "say": "A k running straight into sh.", "word": ["क्षेत्र", "kshetra", "field or area"], "sentence": ["यह मेरा क्षेत्र नहीं है।", "yah meraa kshetra naheen hai", "This is not my field."]},
    {"ch": "त्र", "ro": "tra", "name": "त् + र", "say": "A toothed t running into r.", "word": ["मित्र", "mitra", "friend"], "sentence": ["वे मेरे पुराने मित्र हैं।", "ve mere puraane mitra hain", "He is my old friend."], "note": "दोस्त is the everyday word."},
    {"ch": "ज्ञ", "ro": "gya", "name": "ज् + ञ", "say": "Said “gya”, not “j-nya”.", "word": ["विज्ञान", "vigyaan", "science"], "sentence": ["उसे विज्ञान पसंद है।", "use vigyaan pasand hai", "He likes science."]},
    {"ch": "श्र", "ro": "shra", "name": "श् + र", "say": "An sh running into r.", "word": ["श्रम", "shram", "labor"], "sentence": ["श्रम का सम्मान कीजिए।", "shram kaa sammaan keejiye", "Respect labor."], "note": "मेहनत is the everyday word."},
  ] },
];
