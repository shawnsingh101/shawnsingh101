// Verb practice (components/HindiVerbs.tsx). A verb is learned by the jobs its forms do, not by tense names: each job
// has a small table of forms and three spoken questions that need it. “I” is masculine. Written for this app; no Hindi
// speaker has checked it.
export type Form = [who: string, form: string, roman: string];
/** A question, a sample answer, and the words in them worth learning: [word, roman, meaning]. */
export interface Question { q: string; qRoman: string; qEn: string; a: string; aRoman: string; aEn: string; words: [string, string, string][] }
export interface Job { id: string; name: string; use: string; forms: Form[]; tip?: string; questions: Question[] }
export interface Verb { id: string; hi: string; roman: string; meaning: string; about: string; jobs: Job[] }
import { conjugate } from './hindiConjugate';
import { MORE } from './hindiVerbsMore';

const q = (q: string, qRoman: string, qEn: string, a: string, aRoman: string, aEn: string, ...words: [string, string, string][]): Question => ({ q, qRoman, qEn, a, aRoman, aEn, words });

/** The verbs to learn first, in this order. */
export const FOUNDATION: [string, string, string][] = [
  ['होना', 'honaa', 'to be, happen, become'], ['करना', 'karnaa', 'to do'], ['जाना', 'jaanaa', 'to go'], ['आना', 'aanaa', 'to come'],
  ['देना', 'denaa', 'to give'], ['लेना', 'lenaa', 'to take'], ['कहना', 'kahnaa', 'to say'], ['रहना', 'rahnaa', 'to stay, live'],
  ['सकना', 'saknaa', 'can'], ['चाहना', 'chaahnaa', 'to want'], ['मिलना', 'milnaa', 'to meet, get'], ['लगना', 'lagnaa', 'to seem, feel'],
  ['देखना', 'dekhnaa', 'to see'], ['बोलना', 'bolnaa', 'to speak'], ['बताना', 'bataanaa', 'to tell'], ['पूछना', 'poochhnaa', 'to ask'],
  ['सोचना', 'sochnaa', 'to think'], ['जानना', 'jaannaa', 'to know'], ['समझना', 'samajhnaa', 'to understand'], ['खाना', 'khaanaa', 'to eat'],
  ['पीना', 'peenaa', 'to drink'], ['चलना', 'chalnaa', 'to walk, move'], ['रखना', 'rakhnaa', 'to put, keep'], ['पड़ना', 'parnaa', 'to fall, have to'],
];

const HONA: Verb = {
  id: 'hona', hi: 'होना', roman: 'honaa', meaning: 'to be, to happen, to become',
  about: 'Learn this first: it is also the helper inside most other verb forms.',
  jobs: [
    { id: 'present', name: 'Am, is, are', use: 'What is so right now. It changes with the person, not with gender.',
      forms: [['मैं (I)', 'हूँ', 'hoon'], ['तू, यह, वह (you, intimate; he, she, it)', 'है', 'hai'], ['तुम (you, casual)', 'हो', 'ho'], ['आप, हम, ये, वे (you, formal; we; they)', 'हैं', 'hain']],
      questions: [
        q('आप कहाँ से हैं?', 'aap kahaan se hain', 'Where are you from?', 'मैं अमेरिका से हूँ।', 'main amerikaa se hoon', 'I am from America.', ['कहाँ', 'kahaan', 'where']),
        q('आपकी दुकान कहाँ है?', 'aapkee dukaan kahaan hai', 'Where is your shop?', 'मेरी दुकान बड़ी सड़क पर है।', 'meree dukaan baree sarak par hai', 'My shop is on the main road.', ['दुकान', 'dukaan', 'shop'], ['सड़क', 'sarak', 'road']),
        q('क्या आप लोग तैयार हैं?', 'kyaa aap log taiyaar hain', 'Are you all ready?', 'हाँ, हम तैयार हैं।', 'haan, ham taiyaar hain', 'Yes, we are ready.', ['तैयार', 'taiyaar', 'ready'], ['लोग', 'log', 'people']),
      ] },
    { id: 'past', name: 'Was, were', use: 'What was so. It changes with gender and number.',
      forms: [['Masculine, one', 'था', 'thaa'], ['Masculine, many or respectful', 'थे', 'the'], ['Feminine, one', 'थी', 'thee'], ['Feminine, many or respectful', 'थीं', 'theen']],
      questions: [
        q('कल आप कहाँ थे?', 'kal aap kahaan the', 'Where were you yesterday?', 'मैं दफ़्तर में था।', 'main daftar mein thaa', 'I was at the office.', ['कल', 'kal', 'yesterday or tomorrow'], ['दफ़्तर', 'daftar', 'office']),
        q('बैठक कैसी थी?', 'baithak kaisee thee', 'How was the meeting?', 'बैठक बहुत लंबी थी।', 'baithak bahut lambee thee', 'The meeting was very long.', ['बैठक', 'baithak', 'meeting'], ['लंबा', 'lambaa', 'long']),
        q('सुबह सड़कें कैसी थीं?', 'subah sarken kaisee theen', 'How were the roads in the morning?', 'सड़कें बिल्कुल खाली थीं।', 'sarken bilkul khaalee theen', 'The roads were completely empty.', ['सुबह', 'subah', 'morning'], ['खाली', 'khaalee', 'empty']),
      ] },
    { id: 'future', name: 'Will be', use: 'What will be so. It changes with person and gender: a woman says होऊँगी, होगी, होंगी.',
      forms: [['मैं', 'होऊँगा (also हूँगा)', 'hooongaa'], ['तू, यह, वह', 'होगा', 'hogaa'], ['तुम', 'होगे', 'hoge'], ['आप, हम, वे', 'होंगे', 'honge']],
      questions: [
        q('कल सुबह आप कहाँ होंगे?', 'kal subah aap kahaan honge', 'Where will you be tomorrow morning?', 'मैं अपनी दुकान पर होऊँगा।', 'main apnee dukaan par hooongaa', 'I will be at my shop.', ['अपना', 'apnaa', 'one’s own']),
        q('बैठक कब होगी?', 'baithak kab hogee', 'When will the meeting be?', 'बैठक सोमवार को होगी।', 'baithak somvaar ko hogee', 'The meeting will be on Monday.', ['कब', 'kab', 'when'], ['सोमवार', 'somvaar', 'Monday']),
        q('शादी में कितने लोग होंगे?', 'shaadee mein kitne log honge', 'How many people will be at the wedding?', 'लगभग दो सौ लोग होंगे।', 'lagbhag do sau log honge', 'There will be about two hundred people.', ['शादी', 'shaadee', 'wedding'], ['लगभग', 'lagbhag', 'about']),
      ] },
    { id: 'general', name: 'Generally, or regularly', use: 'What is true in general or happens again and again.',
      forms: [['One, masculine', 'होता है', 'hotaa hai'], ['One, feminine', 'होती है', 'hotee hai'], ['Many, masculine', 'होते हैं', 'hote hain'], ['Many, feminine', 'होती हैं', 'hotee hain']],
      tip: 'ये आम मीठे हैं means these mangoes are sweet. आम मीठे होते हैं means mangoes are sweet in general. Use the second for opinions.',
      questions: [
        q('भारत के आम कैसे होते हैं?', 'bhaarat ke aam kaise hote hain', 'What are Indian mangoes like?', 'भारत के आम बहुत मीठे होते हैं।', 'bhaarat ke aam bahut meethe hote hain', 'Indian mangoes are very sweet.', ['आम', 'aam', 'mango'], ['मीठा', 'meethaa', 'sweet']),
        q('आपके यहाँ सर्दी कैसी होती है?', 'aapke yahaan sardee kaisee hotee hai', 'What is winter like where you live?', 'यहाँ सर्दी बहुत ठंडी होती है।', 'yahaan sardee bahut thandee hotee hai', 'Winter here is very cold.', ['सर्दी', 'sardee', 'winter'], ['ठंडा', 'thandaa', 'cold']),
        q('आपकी दुकान में सबसे ज़्यादा भीड़ कब होती है?', 'aapkee dukaan mein sabse zyaadaa bheer kab hotee hai', 'When is your shop busiest?', 'शाम को सबसे ज़्यादा भीड़ होती है।', 'shaam ko sabse zyaadaa bheer hotee hai', 'It is busiest in the evening.', ['भीड़', 'bheer', 'crowd'], ['सबसे ज़्यादा', 'sabse zyaadaa', 'the most']),
      ] },
    { id: 'happened', name: 'Happened', use: 'Something took place. It agrees with the thing that happened.',
      forms: [['One, masculine', 'हुआ', 'huaa'], ['One, feminine', 'हुई', 'huee'], ['Many, masculine', 'हुए', 'hue'], ['Many, feminine', 'हुईं', 'hueen']],
      questions: [
        q('कल रात क्या हुआ?', 'kal raat kyaa huaa', 'What happened last night?', 'कल रात बिजली चली गई, और कुछ नहीं हुआ।', 'kal raat bijlee chalee gaee, aur kuchh naheen huaa', 'The power went out last night; nothing else happened.', ['बिजली', 'bijlee', 'electricity'], ['कुछ नहीं', 'kuchh naheen', 'nothing']),
        q('आपकी शादी कब हुई?', 'aapkee shaadee kab huee', 'When did you get married?', 'मेरी शादी दस साल पहले हुई।', 'meree shaadee das saal pahle huee', 'I got married ten years ago.', ['साल', 'saal', 'year'], ['पहले', 'pahle', 'ago, before']),
        q('समझौता कब हुआ?', 'samjhautaa kab huaa', 'When was the agreement reached?', 'समझौता पिछले साल हुआ।', 'samjhautaa pichhle saal huaa', 'The agreement was reached last year.', ['समझौता', 'samjhautaa', 'agreement'], ['पिछला', 'pichhlaa', 'last']),
      ] },
    { id: 'becoming', name: 'Happening or becoming now', use: 'A change or event in progress.',
      forms: [['One, masculine', 'हो रहा है', 'ho rahaa hai'], ['One, feminine', 'हो रही है', 'ho rahee hai'], ['Many', 'हो रहे हैं', 'ho rahe hain'], ['In the past', 'हो रहा था', 'ho rahaa thaa']],
      questions: [
        q('बाहर क्या हो रहा है?', 'baahar kyaa ho rahaa hai', 'What is happening outside?', 'बाहर बारिश हो रही है।', 'baahar baarish ho rahee hai', 'It is raining outside.', ['बाहर', 'baahar', 'outside'], ['बारिश', 'baarish', 'rain']),
        q('भारत की अर्थव्यवस्था कैसी है?', 'bhaarat kee arthvyavasthaa kaisee hai', 'How is India’s economy?', 'अर्थव्यवस्था मज़बूत हो रही है।', 'arthvyavasthaa mazboot ho rahee hai', 'The economy is getting stronger.', ['अर्थव्यवस्था', 'arthvyavasthaa', 'economy'], ['मज़बूत', 'mazboot', 'strong']),
        q('क्या चीज़ें महँगी हो रही हैं?', 'kyaa cheezen mahangee ho rahee hain', 'Are things getting expensive?', 'हाँ, सब कुछ महँगा हो रहा है।', 'haan, sab kuchh mahangaa ho rahaa hai', 'Yes, everything is getting expensive.', ['महँगा', 'mahangaa', 'expensive'], ['चीज़', 'cheez', 'thing']),
      ] },
    { id: 'done', name: 'Done, or became', use: 'A change is complete: it is finished, or it has turned into something.',
      forms: [['One, masculine', 'हो गया', 'ho gayaa'], ['One, feminine', 'हो गई', 'ho gaee'], ['Many, masculine', 'हो गए', 'ho gae'], ['Many, feminine', 'हो गईं', 'ho gaeen']],
      questions: [
        q('क्या काम हो गया?', 'kyaa kaam ho gayaa', 'Is the work done?', 'हाँ, काम हो गया।', 'haan, kaam ho gayaa', 'Yes, the work is done.', ['काम', 'kaam', 'work']),
        q('आपको क्या हुआ? आप बीमार लग रहे हैं।', 'aapko kyaa huaa? aap beemaar lag rahe hain', 'What happened to you? You look ill.', 'मुझे ज़ुकाम हो गया है।', 'mujhe zukaam ho gayaa hai', 'I have caught a cold.', ['बीमार', 'beemaar', 'ill'], ['ज़ुकाम', 'zukaam', 'a cold']),
        q('क्या बच्चे बड़े हो गए?', 'kyaa bachche bare ho gae', 'Have the children grown up?', 'हाँ, दोनों बच्चे बड़े हो गए हैं।', 'haan, donon bachche bare ho gae hain', 'Yes, both children have grown up.', ['बच्चा', 'bachchaa', 'child'], ['दोनों', 'donon', 'both']),
      ] },
    { id: 'maybe', name: 'Might be, or may it be', use: 'Possibility and wishes, often after शायद (maybe) or ताकि (so that).',
      forms: [['मैं', 'होऊँ (also हूँ)', 'hooon'], ['तू, यह, वह', 'हो', 'ho'], ['तुम', 'हो', 'ho'], ['आप, हम, वे', 'हों', 'hon']],
      questions: [
        q('राहुल आज काम पर क्यों नहीं आया?', 'raahul aaj kaam par kyon naheen aayaa', 'Why didn’t Rahul come to work today?', 'शायद वह बीमार हो।', 'shaayad vah beemaar ho', 'Maybe he is sick.', ['शायद', 'shaayad', 'maybe'], ['क्यों', 'kyon', 'why']),
        q('आप नए साल के लिए क्या चाहते हैं?', 'aap nae saal ke liye kyaa chaahte hain', 'What do you wish for in the new year?', 'मैं चाहता हूँ कि सब ख़ुश हों।', 'main chaahtaa hoon ki sab khush hon', 'I wish for everyone to be happy.', ['ख़ुश', 'khush', 'happy'], ['के लिए', 'ke liye', 'for']),
        q('क्या कल दुकान खुलेगी?', 'kyaa kal dukaan khulegee', 'Will the shop open tomorrow?', 'हो सकता है कि कल छुट्टी हो।', 'ho saktaa hai ki kal chhuttee ho', 'It may be that tomorrow is a holiday.', ['छुट्टी', 'chhuttee', 'holiday'], ['हो सकता है', 'ho saktaa hai', 'it may be']),
      ] },
    { id: 'guess', name: 'Must be (a guess)', use: 'The future forms also mean you are guessing about now.',
      forms: [['मैं', 'होऊँगा', 'hooongaa'], ['यह, वह', 'होगा / होगी', 'hogaa / hogee'], ['आप, वे', 'होंगे', 'honge']],
      questions: [
        q('अभी पिताजी कहाँ हैं?', 'abhee pitaajee kahaan hain', 'Where is Dad right now?', 'वे अभी दुकान पर होंगे।', 've abhee dukaan par honge', 'He must be at the shop now.', ['अभी', 'abhee', 'right now']),
        q('उस आदमी की उम्र क्या है?', 'us aadmee kee umr kyaa hai', 'How old is that man?', 'वह पचास साल का होगा।', 'vah pachaas saal kaa hogaa', 'He must be about fifty.', ['आदमी', 'aadmee', 'man'], ['उम्र', 'umr', 'age']),
        q('बच्चे इतने चुप क्यों हैं?', 'bachche itne chup kyon hain', 'Why are the children so quiet?', 'वे थके होंगे।', 've thake honge', 'They must be tired.', ['चुप', 'chup', 'quiet'], ['थका', 'thakaa', 'tired']),
      ] },
    { id: 'ifwere', name: 'If it were (but it isn’t)', use: 'Imagining something that is not so.',
      forms: [['One, masculine', 'होता', 'hotaa'], ['One, feminine', 'होती', 'hotee'], ['Many or respectful, masculine', 'होते', 'hote'], ['Many, feminine', 'होतीं', 'hoteen']],
      tip: 'Both halves take this kind of form: अगर … होता, तो … करता.',
      questions: [
        q('अगर आप मंत्री होते, तो क्या करते?', 'agar aap mantree hote, to kyaa karte', 'If you were a minister, what would you do?', 'अगर मैं मंत्री होता, तो कर कम करता।', 'agar main mantree hotaa, to kar kam kartaa', 'If I were a minister, I would cut taxes.', ['मंत्री', 'mantree', 'minister'], ['कर', 'kar', 'tax']),
        q('अगर आपके पास ज़्यादा समय होता, तो आप क्या करते?', 'agar aapke paas zyaadaa samay hotaa, to aap kyaa karte', 'If you had more time, what would you do?', 'अगर समय होता, तो मैं भारत घूमता।', 'agar samay hotaa, to main bhaarat ghoomtaa', 'If I had time, I would travel around India.', ['समय', 'samay', 'time'], ['घूमना', 'ghoomnaa', 'to travel around']),
        q('अगर आज छुट्टी होती, तो आप कहाँ जाते?', 'agar aaj chhuttee hotee, to aap kahaan jaate', 'If today were a holiday, where would you go?', 'अगर छुट्टी होती, तो मैं घर पर आराम करता।', 'agar chhuttee hotee, to main ghar par aaraam kartaa', 'If it were a holiday, I would rest at home.', ['आराम', 'aaraam', 'rest']),
      ] },
    { id: 'should', name: 'Should be', use: 'होना चाहिए. होना agrees with the thing.',
      forms: [['Masculine thing', 'होना चाहिए', 'honaa chaahiye'], ['Feminine thing', 'होनी चाहिए', 'honee chaahiye'], ['Many, masculine', 'होने चाहिए', 'hone chaahiye']],
      questions: [
        q('क्या शिक्षा मुफ़्त होनी चाहिए?', 'kyaa shikshaa muft honee chaahiye', 'Should education be free?', 'हाँ, शिक्षा मुफ़्त होनी चाहिए।', 'haan, shikshaa muft honee chaahiye', 'Yes, education should be free.', ['शिक्षा', 'shikshaa', 'education'], ['मुफ़्त', 'muft', 'free of charge']),
        q('एक अच्छा नेता कैसा होना चाहिए?', 'ek achchhaa netaa kaisaa honaa chaahiye', 'What should a good leader be like?', 'नेता ईमानदार होना चाहिए।', 'netaa eemaandaar honaa chaahiye', 'A leader should be honest.', ['नेता', 'netaa', 'leader'], ['ईमानदार', 'eemaandaar', 'honest']),
        q('शहर में क्या-क्या होना चाहिए?', 'shahar mein kyaa kyaa honaa chaahiye', 'What should a city have?', 'हर शहर में एक अच्छा अस्पताल होना चाहिए।', 'har shahar mein ek achchhaa aspataal honaa chaahiye', 'Every city should have a good hospital.', ['हर', 'har', 'every'], ['अस्पताल', 'aspataal', 'hospital']),
      ] },
    { id: 'helper', name: 'Helping other verbs', use: 'Keep the main verb and swap the helper to change the time.',
      forms: [['I work', 'करता हूँ', 'kartaa hoon'], ['I used to work', 'करता था', 'kartaa thaa'], ['I am / was working', 'कर रहा हूँ / था', 'kar rahaa hoon / thaa'], ['I have / had done it', 'किया है / था', 'kiyaa hai / thaa'], ['He must have done it', 'किया होगा', 'kiyaa hogaa']],
      questions: [
        q('आप क्या काम करते हैं?', 'aap kyaa kaam karte hain', 'What work do you do?', 'मैं अपनी दुकान चलाता हूँ।', 'main apnee dukaan chalaataa hoon', 'I run my own shop.', ['चलाना', 'chalaanaa', 'to run']),
        q('पहले आप क्या करते थे?', 'pahle aap kyaa karte the', 'What did you use to do before?', 'पहले मैं दफ़्तर में काम करता था।', 'pahle main daftar mein kaam kartaa thaa', 'Before, I used to work in an office.', ['काम करना', 'kaam karnaa', 'to work']),
        q('क्या आपने कभी ताजमहल देखा है?', 'kyaa aapne kabhee taajmahal dekhaa hai', 'Have you ever seen the Taj Mahal?', 'नहीं, मैंने अभी तक नहीं देखा है।', 'naheen, mainne abhee tak naheen dekhaa hai', 'No, I have not seen it yet.', ['कभी', 'kabhee', 'ever'], ['अभी तक', 'abhee tak', 'yet']),
      ] },
    { id: 'have', name: 'Where English says “have”', use: 'Hindi says something is near you, or is to you.',
      forms: [['I have (things)', 'मेरे पास … है', 'mere paas … hai'], ['I have (family)', 'मेरे … हैं', 'mere … hain'], ['I feel', 'मुझे … लगी है', 'mujhe … lagee hai'], ['I have to', 'मुझे … है', 'mujhe … hai']],
      questions: [
        q('क्या आपके पास समय है?', 'kyaa aapke paas samay hai', 'Do you have time?', 'हाँ, मेरे पास थोड़ा समय है।', 'haan, mere paas thoraa samay hai', 'Yes, I have a little time.', ['थोड़ा', 'thoraa', 'a little']),
        q('आपके कितने भाई-बहन हैं?', 'aapke kitne bhaaee bahan hain', 'How many brothers and sisters do you have?', 'मेरे दो भाई हैं।', 'mere do bhaaee hain', 'I have two brothers.', ['भाई-बहन', 'bhaaee bahan', 'brothers and sisters']),
        q('आज आप देर से क्यों जाएँगे?', 'aaj aap der se kyon jaaenge', 'Why will you leave late today?', 'मुझे बैंक जाना है।', 'mujhe baink jaanaa hai', 'I have to go to the bank.', ['देर से', 'der se', 'late']),
      ] },
  ],
};

/** A verb from its short entry: tables from the rules, questions from its lines. Only jobs with a question are practiced. */
function build(v: (typeof MORE)[number]): Verb {
  const jobs = conjugate(v);
  for (const line of v.questions.trim().split('\n')) {
    const [job, ask, askRoman, askEn, a, aRoman, aEn, words] = line.split('|');
    jobs.find(j => j.id === job)!.questions.push(q(ask, askRoman, askEn, a, aRoman, aEn, ...words.split(';').map(w => w.split(':') as [string, string, string])));
  }
  return { id: v.roman, hi: v.hi, roman: v.roman, meaning: v.meaning, about: v.tip ?? 'Tables follow the regular pattern.', jobs };
}

export const VERBS: Verb[] = [HONA, ...MORE.map(build)];
