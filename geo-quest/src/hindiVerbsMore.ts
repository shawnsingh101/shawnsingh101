// The other foundation verbs: how each one conjugates, and its spoken questions. “I” is masculine. Written for this
// app; no Hindi speaker has checked them. To add a verb: one entry here (hindiConjugate.ts makes its tables).
// Question line: job|question|roman|English|answer|roman|English|word:roman:meaning;…
import type { Shape } from './hindiConjugate';

export const MORE: (Shape & { meaning: string; tip?: string; questions: string })[] = [
  { hi: 'करना', roman: 'karnaa', meaning: 'to do', ne: true, tip: 'Irregular: किया, की, किए, and कीजिए. It also makes verbs from words: मदद करना, to help.', questions: `
habit|आप सुबह सबसे पहले क्या करते हैं?|aap subah sabse pahle kyaa karte hain|What do you do first in the morning?|मैं सबसे पहले व्यायाम करता हूँ।|main sabse pahle vyaayaam kartaa hoon|I exercise first.|व्यायाम:vyaayaam:exercise
now|आप अभी क्या कर रहे हैं?|aap abhee kyaa kar rahe hain|What are you doing right now?|मैं दुकान का हिसाब कर रहा हूँ।|main dukaan kaa hisaab kar rahaa hoon|I am doing the shop’s accounts.|हिसाब:hisaab:accounts
past|आपने कल क्या किया?|aapne kal kyaa kiyaa|What did you do yesterday?|मैंने कल घर की सफ़ाई की।|mainne kal ghar kee safaaee kee|Yesterday I cleaned the house.|सफ़ाई:safaaee:cleaning
future|आप इस सप्ताहांत क्या करेंगे?|aap is saptaahaant kyaa karenge|What will you do this weekend?|मैं परिवार के साथ आराम करूँगा।|main parivaar ke saath aaraam karoongaa|I will relax with my family.|परिवार:parivaar:family
ask|आपको मदद चाहिए। आप कैसे पूछेंगे?|aapko madad chaahiye. aap kaise poochhenge|You need help. How will you ask?|कृपया मेरी मदद कीजिए।|kripayaa meree madad keejiye|Please help me.|कृपया:kripayaa:please` },
  { hi: 'जाना', roman: 'jaanaa', meaning: 'to go', tip: 'Irregular past: गया, गई, गए.', questions: `
habit|आप काम पर कैसे जाते हैं?|aap kaam par kaise jaate hain|How do you go to work?|मैं गाड़ी से जाता हूँ।|main gaaree se jaataa hoon|I go by car.|गाड़ी:gaaree:car
now|आप कहाँ जा रहे हैं?|aap kahaan jaa rahe hain|Where are you going?|मैं बैंक जा रहा हूँ।|main baink jaa rahaa hoon|I am going to the bank.|बैंक:baink:bank
past|आप पिछली बार भारत कब गए?|aap pichhlee baar bhaarat kab gae|When did you last go to India?|मैं दो साल पहले गया था।|main do saal pahle gayaa thaa|I went two years ago.|पिछली बार:pichhlee baar:last time
future|आप छुट्टियों में कहाँ जाएँगे?|aap chhuttiyon mein kahaan jaaenge|Where will you go for the holidays?|मैं पहाड़ों पर जाऊँगा।|main pahaaron par jaaoongaa|I will go to the mountains.|छुट्टी:chhuttee:holiday
should|क्या आपको आज कहीं जाना है?|kyaa aapko aaj kaheen jaanaa hai|Do you have to go anywhere today?|हाँ, मुझे डाकघर जाना है।|haan, mujhe daakghar jaanaa hai|Yes, I have to go to the post office.|डाकघर:daakghar:post office` },
  { hi: 'आना', roman: 'aanaa', meaning: 'to come', tip: 'Knowing a skill also uses आना: मुझे हिंदी आती है, I know Hindi.', questions: `
habit|आप घर कितने बजे आते हैं?|aap ghar kitne baje aate hain|What time do you come home?|मैं रात को नौ बजे आता हूँ।|main raat ko nau baje aataa hoon|I come at nine at night.|कितने बजे:kitne baje:at what time
now|कौन आ रहा है?|kaun aa rahaa hai|Who is coming?|मेरे चाचा आ रहे हैं।|mere chaachaa aa rahe hain|My uncle is coming.|चाचा:chaachaa:father’s younger brother
past|आप अमेरिका कब आए?|aap amerikaa kab aae|When did you come to America?|मैं बीस साल पहले आया था।|main bees saal pahle aayaa thaa|I came twenty years ago.|बीस:bees:twenty
future|आप कल दुकान पर आएँगे?|aap kal dukaan par aaenge|Will you come to the shop tomorrow?|हाँ, मैं सुबह आऊँगा।|haan, main subah aaoongaa|Yes, I will come in the morning.|सुबह:subah:morning
ask|किसी को घर बुलाना है। आप क्या कहेंगे?|kisee ko ghar bulaanaa hai. aap kyaa kahenge|You want to invite someone home. What will you say?|कभी हमारे घर आइए।|kabhee hamaare ghar aaiye|Do come to our house sometime.|कभी:kabhee:sometime` },
  { hi: 'देना', roman: 'denaa', meaning: 'to give', ne: true, questions: `
habit|आप बच्चों को क्या सलाह देते हैं?|aap bachchon ko kyaa salaah dete hain|What advice do you give children?|मैं मेहनत करने की सलाह देता हूँ।|main mehnat karne kee salaah detaa hoon|I advise them to work hard.|सलाह:salaah:advice
now|आप ग्राहक को क्या दे रहे हैं?|aap graahak ko kyaa de rahe hain|What are you giving the customer?|मैं रसीद दे रहा हूँ।|main raseed de rahaa hoon|I am giving a receipt.|ग्राहक:graahak:customer;रसीद:raseed:receipt
past|आपने जन्मदिन पर क्या दिया?|aapne janmdin par kyaa diyaa|What did you give for the birthday?|मैंने एक घड़ी दी।|mainne ek gharee dee|I gave a watch.|घड़ी:gharee:watch
future|आप किराया कब देंगे?|aap kiraayaa kab denge|When will you pay the rent?|मैं सोमवार को दूँगा।|main somvaar ko doongaa|I will give it on Monday.|किराया:kiraayaa:rent
ask|आपको पानी चाहिए। आप क्या कहेंगे?|aapko paanee chaahiye. aap kyaa kahenge|You want water. What will you say?|कृपया एक गिलास पानी दीजिए।|kripayaa ek gilaas paanee deejiye|Please give me a glass of water.|गिलास:gilaas:glass` },
  { hi: 'लेना', roman: 'lenaa', meaning: 'to take', ne: true, questions: `
habit|आप चाय में चीनी लेते हैं?|aap chaay mein cheenee lete hain|Do you take sugar in your tea?|हाँ, मैं थोड़ी चीनी लेता हूँ।|haan, main thoree cheenee letaa hoon|Yes, I take a little sugar.|चीनी:cheenee:sugar
now|आप क्या ले रहे हैं?|aap kyaa le rahe hain|What are you getting?|मैं सब्ज़ी ले रहा हूँ।|main sabzee le rahaa hoon|I am getting vegetables.|सब्ज़ी:sabzee:vegetable
past|आपने कर्ज़ कहाँ से लिया?|aapne karz kahaan se liyaa|Where did you take the loan from?|मैंने बैंक से कर्ज़ लिया।|mainne baink se karz liyaa|I took a loan from the bank.|कर्ज़:karz:loan
future|आप छुट्टी कब लेंगे?|aap chhuttee kab lenge|When will you take time off?|मैं अगले महीने छुट्टी लूँगा।|main agle maheene chhuttee loongaa|I will take time off next month.|महीना:maheenaa:month
ask|आप मेहमान को मिठाई देते हैं। क्या कहेंगे?|aap mehmaan ko mithaaee dete hain. kyaa kahenge|You offer a guest sweets. What will you say?|थोड़ी मिठाई लीजिए।|thoree mithaaee leejiye|Do have some sweets.|मिठाई:mithaaee:sweets` },
  { hi: 'कहना', roman: 'kahnaa', meaning: 'to say', ne: true, tip: 'You say something से someone: मैंने उससे कहा.', questions: `
habit|लोग आपके शहर के बारे में क्या कहते हैं?|log aapke shahar ke baare mein kyaa kahte hain|What do people say about your town?|लोग कहते हैं कि यह शांत जगह है।|log kahte hain ki yah shaant jagah hai|People say it is a quiet place.|शांत:shaant:quiet;के बारे में:ke baare mein:about
now|वह क्या कह रहा है?|vah kyaa kah rahaa hai|What is he saying?|वह कह रहा है कि देर होगी।|vah kah rahaa hai ki der hogee|He is saying there will be a delay.|देर:der:delay
past|डॉक्टर ने क्या कहा?|daaktar ne kyaa kahaa|What did the doctor say?|उन्होंने आराम करने को कहा।|unhonne aaraam karne ko kahaa|He told me to rest.|आराम:aaraam:rest
future|आप मालिक से क्या कहेंगे?|aap maalik se kyaa kahenge|What will you say to the owner?|मैं कहूँगा कि मुझे छुट्टी चाहिए।|main kahoongaa ki mujhe chhuttee chaahiye|I will say I need time off.|मालिक:maalik:owner, boss
can|क्या आप यह दोबारा कह सकते हैं?|kyaa aap yah dobaaraa kah sakte hain|Can you say this again?|जी, मैं फिर से कहता हूँ।|jee, main phir se kahtaa hoon|Yes, I will say it again.|दोबारा:dobaaraa:again` },
  { hi: 'रहना', roman: 'rahnaa', meaning: 'to stay, to live', tip: 'रहा, रही, रहे also make the “right now” form of every verb.', questions: `
habit|आप कहाँ रहते हैं?|aap kahaan rahte hain|Where do you live?|मैं कैलिफ़ोर्निया में रहता हूँ।|main kailiforniyaa mein rahtaa hoon|I live in California.|में:mein:in
now|आजकल आपके साथ कौन रह रहा है?|aajkal aapke saath kaun rah rahaa hai|Who is staying with you these days?|मेरे माता-पिता रह रहे हैं।|mere maataa pitaa rah rahe hain|My parents are staying.|आजकल:aajkal:these days;माता-पिता:maataa pitaa:parents
past|आप भारत में कितने साल रहे?|aap bhaarat mein kitne saal rahe|How many years did you live in India?|मैं अठारह साल रहा।|main athaarah saal rahaa|I lived there eighteen years.|अठारह:athaarah:eighteen
future|वहाँ आप कितने दिन रहेंगे?|vahaan aap kitne din rahenge|How many days will you stay there?|मैं एक हफ़्ता रहूँगा।|main ek haftaa rahoongaa|I will stay a week.|हफ़्ता:haftaa:week
ask|मेहमान जा रहे हैं। आप क्या कहेंगे?|mehmaan jaa rahe hain. aap kyaa kahenge|The guests are leaving. What will you say?|थोड़ी देर और रहिए।|thoree der aur rahiye|Stay a little longer.|थोड़ी देर:thoree der:a little while` },
  { hi: 'सकना', roman: 'saknaa', meaning: 'can, to be able to', kind: 'can', tip: 'It always follows another verb’s stem: बोल सकता हूँ. No ने.', questions: `
habit|क्या आप गाड़ी चला सकते हैं?|kyaa aap gaaree chalaa sakte hain|Can you drive?|हाँ, मैं गाड़ी चला सकता हूँ।|haan, main gaaree chalaa saktaa hoon|Yes, I can drive.|चलाना:chalaanaa:to drive, run
habit|क्या आप हिंदी पढ़ सकते हैं?|kyaa aap hindee parh sakte hain|Can you read Hindi?|मैं थोड़ा-थोड़ा पढ़ सकता हूँ।|main thoraa thoraa parh saktaa hoon|I can read a little.|थोड़ा-थोड़ा:thoraa thoraa:a little
past|आप कल क्यों नहीं आ सके?|aap kal kyon naheen aa sake|Why couldn’t you come yesterday?|काम की वजह से मैं नहीं आ सका।|kaam kee vajah se main naheen aa sakaa|I could not come because of work.|की वजह से:kee vajah se:because of
future|क्या आप कल मदद कर सकेंगे?|kyaa aap kal madad kar sakenge|Will you be able to help tomorrow?|हाँ, मैं मदद कर सकूँगा।|haan, main madad kar sakoongaa|Yes, I will be able to help.|मदद:madad:help
habit|आप भारत कब जा सकते हैं?|aap bhaarat kab jaa sakte hain|When can you go to India?|मैं सर्दियों में जा सकता हूँ।|main sardiyon mein jaa saktaa hoon|I can go in winter.|सर्दी:sardee:winter` },
  { hi: 'चाहना', roman: 'chaahnaa', meaning: 'to want', ne: true, tip: 'In the past people usually say चाहता था, with no ने.', questions: `
habit|आप क्या सीखना चाहते हैं?|aap kyaa seekhnaa chaahte hain|What do you want to learn?|मैं अच्छी हिंदी बोलना चाहता हूँ।|main achchhee hindee bolnaa chaahtaa hoon|I want to speak good Hindi.|सीखना:seekhnaa:to learn
habit|आप अपने बच्चों के लिए क्या चाहते हैं?|aap apne bachchon ke liye kyaa chaahte hain|What do you want for your children?|मैं चाहता हूँ कि वे खुश रहें।|main chaahtaa hoon ki ve khush rahen|I want them to stay happy.|खुश:khush:happy
usedto|बचपन में आप क्या बनना चाहते थे?|bachpan mein aap kyaa banna chaahte the|What did you want to be as a child?|मैं पायलट बनना चाहता था।|main paaylat banna chaahtaa thaa|I wanted to be a pilot.|बनना:banna:to become
future|क्या आप हमारे साथ चलना चाहेंगे?|kyaa aap hamaare saath chalnaa chaahenge|Would you like to come with us?|जी हाँ, ज़रूर चलूँगा।|jee haan, zaroor chaloongaa|Yes, I will certainly come.|ज़रूर:zaroor:certainly
might|अगर आप चाहें, तो कब मिलें?|agar aap chaahen, to kab milen|If you like, when shall we meet?|शाम को मिलते हैं।|shaam ko milte hain|Let’s meet in the evening.|शाम:shaam:evening` },
  { hi: 'मिलना', roman: 'milnaa', meaning: 'to get, to meet', kind: 'felt', tip: 'Getting: मुझे चिट्ठी मिली. Meeting a person: मैं उससे मिला.', questions: `
habit|आपको महीने में कितनी छुट्टियाँ मिलती हैं?|aapko maheene mein kitnee chhuttiyaan miltee hain|How many days off do you get a month?|मुझे चार छुट्टियाँ मिलती हैं।|mujhe chaar chhuttiyaan miltee hain|I get four days off.|कितनी:kitnee:how many
now|क्या आपको अच्छा दाम मिल रहा है?|kyaa aapko achchhaa daam mil rahaa hai|Are you getting a good price?|हाँ, ठीक दाम मिल रहा है।|haan, theek daam mil rahaa hai|Yes, I am getting a fair price.|दाम:daam:price
past|आपको मेरी चिट्ठी मिली?|aapko meree chitthee milee|Did you get my letter?|हाँ, कल मिली।|haan, kal milee|Yes, it came yesterday.|चिट्ठी:chitthee:letter
future|हम कब मिलेंगे?|ham kab milenge|When will we meet?|हम शुक्रवार को मिलेंगे।|ham shukravaar ko milenge|We will meet on Friday.|शुक्रवार:shukravaar:Friday
past|आप उनसे पहली बार कहाँ मिले?|aap unse pahlee baar kahaan mile|Where did you first meet them?|मैं उनसे एक शादी में मिला।|main unse ek shaadee mein milaa|I met them at a wedding.|पहली बार:pahlee baar:first time` },
  { hi: 'लगना', roman: 'lagnaa', meaning: 'to seem, to feel', kind: 'felt', tip: 'मुझे लगता है कि … is how you give an opinion.', questions: `
habit|आपको यह शहर कैसा लगता है?|aapko yah shahar kaisaa lagtaa hai|How do you like this town?|मुझे यह शहर अच्छा लगता है।|mujhe yah shahar achchhaa lagtaa hai|I like this town.|कैसा:kaisaa:how, what like
habit|आपके हिसाब से महँगाई क्यों बढ़ी है?|aapke hisaab se mahangaaee kyon barhee hai|Why do you think prices have risen?|मुझे लगता है कि तेल महँगा है।|mujhe lagtaa hai ki tel mahangaa hai|I think it is because oil is expensive.|महँगाई:mahangaaee:inflation;तेल:tel:oil
now|क्या आपको ठंड लग रही है?|kyaa aapko thand lag rahee hai|Are you feeling cold?|हाँ, थोड़ी ठंड लग रही है।|haan, thoree thand lag rahee hai|Yes, a little.|ठंड:thand:cold
past|आपको फ़िल्म कैसी लगी?|aapko film kaisee lagee|How did you like the film?|मुझे बहुत अच्छी लगी।|mujhe bahut achchhee lagee|I liked it a lot.|फ़िल्म:film:film
future|वहाँ पहुँचने में कितना समय लगेगा?|vahaan pahunchne mein kitnaa samay lagegaa|How long will it take to get there?|लगभग एक घंटा लगेगा।|lagbhag ek ghantaa lagegaa|It will take about an hour.|घंटा:ghantaa:hour` },
  { hi: 'देखना', roman: 'dekhnaa', meaning: 'to see, to watch', ne: true, questions: `
habit|आप टीवी पर क्या देखते हैं?|aap teevee par kyaa dekhte hain|What do you watch on TV?|मैं समाचार देखता हूँ।|main samaachaar dekhtaa hoon|I watch the news.|समाचार:samaachaar:news
now|आप क्या देख रहे हैं?|aap kyaa dekh rahe hain|What are you looking at?|मैं पुरानी तस्वीरें देख रहा हूँ।|main puraanee tasveeren dekh rahaa hoon|I am looking at old photos.|तस्वीर:tasveer:picture
past|क्या आपने कल का मैच देखा?|kyaa aapne kal kaa maich dekhaa|Did you watch yesterday’s match?|हाँ, मैंने पूरा मैच देखा।|haan, mainne pooraa maich dekhaa|Yes, I watched the whole match.|पूरा:pooraa:whole
future|आप यह मकान कब देखेंगे?|aap yah makaan kab dekhenge|When will you view this house?|मैं कल देखूँगा।|main kal dekhoongaa|I will see it tomorrow.|मकान:makaan:house
ask|आप किसी को कुछ दिखाना चाहते हैं। क्या कहेंगे?|aap kisee ko kuchh dikhaanaa chaahte hain. kyaa kahenge|You want to show someone something. What will you say?|ज़रा इधर देखिए।|zaraa idhar dekhiye|Please look over here.|इधर:idhar:over here` },
  { hi: 'बोलना', roman: 'bolnaa', meaning: 'to speak', tip: 'No ने: वह बोला.', questions: `
habit|आप घर में कौन-सी भाषा बोलते हैं?|aap ghar mein kaun see bhaashaa bolte hain|What language do you speak at home?|मैं घर में पंजाबी बोलता हूँ।|main ghar mein panjaabee boltaa hoon|I speak Punjabi at home.|भाषा:bhaashaa:language
now|फ़ोन पर कौन बोल रहा है?|fon par kaun bol rahaa hai|Who is speaking on the phone?|मैं सिंह बोल रहा हूँ।|main singh bol rahaa hoon|This is Singh speaking.|फ़ोन:fon:phone
past|बैठक में सबसे पहले कौन बोला?|baithak mein sabse pahle kaun bolaa|Who spoke first at the meeting?|सबसे पहले अध्यक्ष बोले।|sabse pahle adhyaksh bole|The chairperson spoke first.|अध्यक्ष:adhyaksh:chairperson
future|क्या आप समारोह में बोलेंगे?|kyaa aap samaaroh mein bolenge|Will you speak at the ceremony?|हाँ, मैं पाँच मिनट बोलूँगा।|haan, main paanch minat boloongaa|Yes, I will speak for five minutes.|समारोह:samaaroh:ceremony
ask|आपको आवाज़ सुनाई नहीं दी। क्या कहेंगे?|aapko aavaaz sunaaee naheen dee. kyaa kahenge|You could not hear. What will you say?|कृपया थोड़ा ज़ोर से बोलिए।|kripayaa thoraa zor se boliye|Please speak a little louder.|ज़ोर से:zor se:loudly` },
  { hi: 'बताना', roman: 'bataanaa', meaning: 'to tell', ne: true, questions: `
habit|आप नए कर्मचारी को क्या बताते हैं?|aap nae karmachaaree ko kyaa bataate hain|What do you tell a new employee?|मैं काम के नियम बताता हूँ।|main kaam ke niyam bataataa hoon|I tell them the rules of the job.|कर्मचारी:karmachaaree:employee;नियम:niyam:rule
now|वह आपको क्या बता रहा था?|vah aapko kyaa bataa rahaa thaa|What was he telling you?|वह अपनी यात्रा के बारे में बता रहा था।|vah apnee yaatraa ke baare mein bataa rahaa thaa|He was telling me about his trip.|यात्रा:yaatraa:journey
past|आपको यह किसने बताया?|aapko yah kisne bataayaa|Who told you this?|मेरे पड़ोसी ने बताया।|mere parosee ne bataayaa|My neighbor told me.|पड़ोसी:parosee:neighbor
future|आप परिवार को कब बताएँगे?|aap parivaar ko kab bataaenge|When will you tell the family?|मैं आज रात बताऊँगा।|main aaj raat bataaoongaa|I will tell them tonight.|आज रात:aaj raat:tonight
ask|आपको रास्ता पूछना है। क्या कहेंगे?|aapko raastaa poochhnaa hai. kyaa kahenge|You need directions. What will you say?|क्या आप मुझे स्टेशन का रास्ता बताइएगा?|kyaa aap mujhe steshan kaa raastaa bataaiegaa|Would you tell me the way to the station?|रास्ता:raastaa:way, road` },
  { hi: 'पूछना', roman: 'poochhnaa', meaning: 'to ask', ne: true, tip: 'You ask से someone: मैंने उससे पूछा.', questions: `
habit|ग्राहक अक्सर क्या पूछते हैं?|graahak aksar kyaa poochhte hain|What do customers often ask?|वे अक्सर दाम पूछते हैं।|ve aksar daam poochhte hain|They often ask the price.|अक्सर:aksar:often
now|बच्चा क्या पूछ रहा है?|bachchaa kyaa poochh rahaa hai|What is the child asking?|वह पूछ रहा है कि हम कब चलेंगे।|vah poochh rahaa hai ki ham kab chalenge|He is asking when we will leave.|कब:kab:when
past|आपने उनसे क्या पूछा?|aapne unse kyaa poochhaa|What did you ask them?|मैंने उनका हाल पूछा।|mainne unkaa haal poochhaa|I asked how they were.|हाल:haal:condition
future|आप इंटरव्यू में क्या पूछेंगे?|aap intarvyoo mein kyaa poochhenge|What will you ask in the interview?|मैं उनका अनुभव पूछूँगा।|main unkaa anubhav poochhoongaa|I will ask about their experience.|अनुभव:anubhav:experience
can|क्या मैं एक सवाल पूछ सकता हूँ?|kyaa main ek savaal poochh saktaa hoon|May I ask a question?|जी हाँ, पूछिए।|jee haan, poochhiye|Yes, do ask.|सवाल:savaal:question` },
  { hi: 'सोचना', roman: 'sochnaa', meaning: 'to think', ne: true, questions: `
habit|आप भविष्य के बारे में क्या सोचते हैं?|aap bhavishy ke baare mein kyaa sochte hain|What do you think about the future?|मैं सोचता हूँ कि अच्छा होगा।|main sochtaa hoon ki achchhaa hogaa|I think it will be good.|भविष्य:bhavishy:future
now|आप क्या सोच रहे हैं?|aap kyaa soch rahe hain|What are you thinking?|मैं नया व्यापार शुरू करने की सोच रहा हूँ।|main nayaa vyaapaar shuroo karne kee soch rahaa hoon|I am thinking of starting a new business.|व्यापार:vyaapaar:business
past|आपने क्या सोचा?|aapne kyaa sochaa|What did you decide, after thinking?|मैंने सोचा कि अभी रुकना बेहतर है।|mainne sochaa ki abhee ruknaa behtar hai|I thought it better to wait for now.|बेहतर:behtar:better
future|आप इस प्रस्ताव पर कब सोचेंगे?|aap is prastaav par kab sochenge|When will you think about this offer?|मैं सप्ताहांत में सोचूँगा।|main saptaahaant mein sochoongaa|I will think it over at the weekend.|प्रस्ताव:prastaav:proposal
ask|किसी को जल्दी फ़ैसला नहीं करना चाहिए। आप क्या कहेंगे?|kisee ko jaldee faislaa naheen karnaa chaahiye. aap kyaa kahenge|Someone should not decide in a hurry. What will you say?|ज़रा आराम से सोचिए।|zaraa aaraam se sochiye|Do think it over calmly.|फ़ैसला:faislaa:decision` },
  { hi: 'जानना', roman: 'jaannaa', meaning: 'to know', ne: true, tip: 'In the past, मैंने जाना means “I found out”. “I knew” is मैं जानता था.', questions: `
habit|क्या आप उन्हें जानते हैं?|kyaa aap unhen jaante hain|Do you know them?|हाँ, मैं उन्हें अच्छी तरह जानता हूँ।|haan, main unhen achchhee tarah jaantaa hoon|Yes, I know them well.|अच्छी तरह:achchhee tarah:well
habit|आप भारत के इतिहास के बारे में क्या जानते हैं?|aap bhaarat ke itihaas ke baare mein kyaa jaante hain|What do you know about India’s history?|मैं थोड़ा-बहुत जानता हूँ।|main thoraa bahut jaantaa hoon|I know a little.|इतिहास:itihaas:history
usedto|क्या आप यह बात पहले से जानते थे?|kyaa aap yah baat pahle se jaante the|Did you already know this?|नहीं, मैं नहीं जानता था।|naheen, main naheen jaantaa thaa|No, I did not know.|पहले से:pahle se:already
past|आपने यह कब जाना?|aapne yah kab jaanaa|When did you find this out?|मैंने कल ही जाना।|mainne kal hee jaanaa|I found out only yesterday.|ही:hee:only
should|आपको किस बारे में और जानना है?|aapko kis baare mein aur jaannaa hai|What do you need to know more about?|मुझे कर के नियम जानने हैं।|mujhe kar ke niyam jaanne hain|I need to know the tax rules.|कर:kar:tax` },
  { hi: 'समझना', roman: 'samajhnaa', romanV: 'samjh', meaning: 'to understand', ne: true, tip: '“I understand” after an explanation is समझ गया.', questions: `
habit|क्या आप पंजाबी समझते हैं?|kyaa aap panjaabee samajhte hain|Do you understand Punjabi?|हाँ, मैं अच्छी तरह समझता हूँ।|haan, main achchhee tarah samajhtaa hoon|Yes, I understand it well.|पंजाबी:panjaabee:Punjabi
now|क्या आप मेरी बात समझ रहे हैं?|kyaa aap meree baat samajh rahe hain|Do you follow what I am saying?|जी, मैं समझ रहा हूँ।|jee, main samajh rahaa hoon|Yes, I follow.|बात:baat:what is said
past|क्या आपने सवाल समझा?|kyaa aapne savaal samjhaa|Did you understand the question?|नहीं, मैंने पूरी तरह नहीं समझा।|naheen, mainne pooree tarah naheen samjhaa|No, not completely.|पूरी तरह:pooree tarah:completely
future|क्या वे हमारी मजबूरी समझेंगे?|kyaa ve hamaaree majbooree samjhenge|Will they understand our difficulty?|मुझे लगता है, वे समझेंगे।|mujhe lagtaa hai, ve samjhenge|I think they will.|मजबूरी:majbooree:compulsion
ask|आपको कुछ समझ नहीं आया। क्या कहेंगे?|aapko kuchh samajh naheen aayaa. aap kyaa kahenge|You did not understand. What will you say?|कृपया फिर से समझाइए।|kripayaa phir se samjhaaiye|Please explain again.|समझाना:samjhaanaa:to explain` },
  { hi: 'खाना', roman: 'khaanaa', meaning: 'to eat', ne: true, questions: `
habit|आप नाश्ते में क्या खाते हैं?|aap naashte mein kyaa khaate hain|What do you eat for breakfast?|मैं पराठा और दही खाता हूँ।|main paraathaa aur dahee khaataa hoon|I eat paratha and yogurt.|नाश्ता:naashtaa:breakfast;दही:dahee:yogurt
now|आप क्या खा रहे हैं?|aap kyaa khaa rahe hain|What are you eating?|मैं फल खा रहा हूँ।|main phal khaa rahaa hoon|I am eating fruit.|फल:phal:fruit
past|आपने दोपहर में क्या खाया?|aapne dopahar mein kyaa khaayaa|What did you eat at midday?|मैंने दाल और चावल खाए।|mainne daal aur chaaval khaae|I ate lentils and rice.|चावल:chaaval:rice
future|आज रात आप क्या खाएँगे?|aaj raat aap kyaa khaaenge|What will you eat tonight?|मैं रोटी और सब्ज़ी खाऊँगा।|main rotee aur sabzee khaaoongaa|I will eat roti and vegetables.|रोटी:rotee:flatbread
ask|मेहमान आए हैं। खाने के लिए कैसे कहेंगे?|mehmaan aae hain. khaane ke liye kaise kahenge|Guests have come. How will you ask them to eat?|आइए, खाना खाइए।|aaiye, khaanaa khaaiye|Come, have a meal.|खाना:khaanaa:food` },
  { hi: 'पीना', roman: 'peenaa', meaning: 'to drink', ne: true, questions: `
habit|आप दिन में कितनी बार चाय पीते हैं?|aap din mein kitnee baar chaay peete hain|How many times a day do you drink tea?|मैं दिन में दो बार पीता हूँ।|main din mein do baar peetaa hoon|I drink it twice a day.|बार:baar:time, occasion
now|आप क्या पी रहे हैं?|aap kyaa pee rahe hain|What are you drinking?|मैं लस्सी पी रहा हूँ।|main lassee pee rahaa hoon|I am drinking lassi.|लस्सी:lassee:lassi
past|क्या आपने दवा पी ली?|kyaa aapne davaa pee lee|Have you taken your syrup?|हाँ, मैंने दवा पी ली।|haan, mainne davaa pee lee|Yes, I took it.|दवा:davaa:medicine
future|आप ठंडा पिएँगे या गरम?|aap thandaa piyenge yaa garam|Will you have something cold or hot?|मैं कुछ ठंडा पिऊँगा।|main kuchh thandaa piyoongaa|I will have something cold.|गरम:garam:hot
ask|मेहमान को चाय देते हुए क्या कहेंगे?|mehmaan ko chaay dete hue kyaa kahenge|What will you say as you hand a guest tea?|लीजिए, चाय पीजिए।|leejiye, chaay peejiye|Here, have some tea.|चाय:chaay:tea` },
  { hi: 'चलना', roman: 'chalnaa', meaning: 'to walk, to move, to go along', tip: 'No ने. It also means “to work” for a machine: पंखा चल रहा है.', questions: `
habit|आप रोज़ कितना पैदल चलते हैं?|aap roz kitnaa paidal chalte hain|How much do you walk each day?|मैं आधा घंटा चलता हूँ।|main aadhaa ghantaa chaltaa hoon|I walk for half an hour.|पैदल:paidal:on foot;आधा:aadhaa:half
now|आजकल आपका काम कैसा चल रहा है?|aajkal aapkaa kaam kaisaa chal rahaa hai|How is work going these days?|काम अच्छा चल रहा है।|kaam achchhaa chal rahaa hai|Work is going well.|आजकल:aajkal:these days
past|बैठक कितनी देर चली?|baithak kitnee der chalee|How long did the meeting go on?|बैठक दो घंटे चली।|baithak do ghante chalee|It went on for two hours.|कितनी देर:kitnee der:how long
future|हम कितने बजे चलेंगे?|ham kitne baje chalenge|What time will we set off?|हम सात बजे चलेंगे।|ham saat baje chalenge|We will leave at seven.|सात:saat:seven
ask|आप दोस्त को साथ चलने को कैसे कहेंगे?|aap dost ko saath chalne ko kaise kahenge|How will you ask a friend to come along?|चलो, मेरे साथ चलो।|chalo, mere saath chalo|Come on, come with me.|साथ:saath:along, with` },
  { hi: 'रखना', roman: 'rakhnaa', meaning: 'to put, to keep', ne: true, questions: `
habit|आप पैसे कहाँ रखते हैं?|aap paise kahaan rakhte hain|Where do you keep money?|मैं पैसे बैंक में रखता हूँ।|main paise baink mein rakhtaa hoon|I keep money in the bank.|पैसे:paise:money
now|आप अलमारी में क्या रख रहे हैं?|aap almaaree mein kyaa rakh rahe hain|What are you putting in the cupboard?|मैं कपड़े रख रहा हूँ।|main kapre rakh rahaa hoon|I am putting away clothes.|अलमारी:almaaree:cupboard
past|आपने चाबी कहाँ रखी?|aapne chaabee kahaan rakhee|Where did you put the key?|मैंने चाबी मेज़ पर रखी।|mainne chaabee mez par rakhee|I put the key on the table.|चाबी:chaabee:key;मेज़:mez:table
future|आप बच्चे का नाम क्या रखेंगे?|aap bachche kaa naam kyaa rakhenge|What will you name the child?|हम दादाजी से पूछकर नाम रखेंगे।|ham daadaajee se poochhkar naam rakhenge|We will name the child after asking Grandfather.|नाम:naam:name
ask|किसी को फ़ोन पर रुकने को कैसे कहेंगे?|kisee ko fon par rukne ko kaise kahenge|How do you ask someone to hold the line?|ज़रा लाइन पर रुकिए, फ़ोन मत रखिए।|zaraa laain par rukiye, fon mat rakhiye|Please hold; do not hang up.|मत:mat:do not` },
  { hi: 'पड़ना', roman: 'parnaa', meaning: 'to fall; to have to', kind: 'felt', tip: 'Infinitive + पड़ना is “have to”: मुझे जाना पड़ा.', questions: `
habit|आपको रोज़ कितने बजे उठना पड़ता है?|aapko roz kitne baje uthnaa partaa hai|What time do you have to get up each day?|मुझे पाँच बजे उठना पड़ता है।|mujhe paanch baje uthnaa partaa hai|I have to get up at five.|उठना:uthnaa:to get up
past|आपको कल देर तक क्यों रुकना पड़ा?|aapko kal der tak kyon ruknaa paraa|Why did you have to stay late yesterday?|माल आया था, इसलिए रुकना पड़ा।|maal aayaa thaa, isliye ruknaa paraa|The goods had arrived, so I had to stay.|इसलिए:isliye:so
future|गाड़ी खराब हो तो आपको क्या करना पड़ेगा?|gaaree kharaab ho to aapko kyaa karnaa paregaa|If the car breaks down, what will you have to do?|मुझे बस से जाना पड़ेगा।|mujhe bas se jaanaa paregaa|I will have to go by bus.|खराब:kharaab:broken
past|इस साल गर्मी कैसी पड़ी?|is saal garmee kaisee paree|How hot was it this year?|इस साल बहुत गर्मी पड़ी।|is saal bahut garmee paree|It was very hot this year.|गर्मी:garmee:heat
habit|क्या कीमत से फ़र्क़ पड़ता है?|kyaa keemat se farq partaa hai|Does the price make a difference?|हाँ, बहुत फ़र्क़ पड़ता है।|haan, bahut farq partaa hai|Yes, a big difference.|फ़र्क़:farq:difference` },
];
