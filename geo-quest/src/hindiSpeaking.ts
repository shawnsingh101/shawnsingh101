// Prompts for the Hindi speaking test practice (components/HindiSpeaking.tsx). Written for this app; no Hindi speaker has
// checked them (data/hindi-review.csv). Forms are masculine. Each line: [Hindi, English].
export type Line = [hi: string, en: string];

export const CONVERSATIONS: { name: string; questions: Line[] }[] = [
  { name: 'Home and work', questions: [
    ['आप कहाँ रहते हैं?', 'Where do you live?'],
    ['आपके परिवार में कौन-कौन है?', 'Who is in your family?'],
    ['आप सुबह से शाम तक क्या-क्या करते हैं?', 'What do you do from morning to evening?'],
    ['आपका काम क्या है, और उसमें सबसे मुश्किल क्या है?', 'What is your work, and what is hardest about it?'],
    ['खाली समय में आपको क्या करना पसंद है?', 'What do you like to do in your free time?'],
    ['आपके शहर में पिछले कुछ सालों में क्या बदला है?', 'What has changed in your city in the last few years?'],
    ['आजकल महँगाई का आपके परिवार पर क्या असर पड़ रहा है?', 'How are rising prices affecting your family these days?'],
    ['आपको क्या लगता है, तकनीक से लोगों का जीवन बेहतर हुआ है?', 'Do you think technology has made people’s lives better?'],
    ['सरकार को सबसे पहले किस समस्या पर ध्यान देना चाहिए, और क्यों?', 'Which problem should the government attend to first, and why?'],
  ] },
  { name: 'Telling what happened', questions: [
    ['कल आपने क्या-क्या किया?', 'What did you do yesterday?'],
    ['आपका बचपन कहाँ और कैसे बीता?', 'Where and how did you spend your childhood?'],
    ['स्कूल के दिनों की कोई घटना सुनाइए।', 'Tell me about something that happened in your school days.'],
    ['आप अमेरिका कब और क्यों आए?', 'When and why did you come to America?'],
    ['आपने आखिरी शादी में क्या देखा?', 'What did you see at the last wedding you attended?'],
    ['क्या कभी आपकी गाड़ी रास्ते में खराब हुई? फिर क्या हुआ?', 'Has your car ever broken down on the way? What happened then?'],
    ['अपने काम की कोई मुश्किल घटना बताइए। आपने क्या किया?', 'Describe a difficult incident at work. What did you do?'],
    ['पिछले हफ़्ते की कोई बड़ी खबर क्या थी?', 'What was a big news story last week?'],
    ['बीस साल पहले आपका शहर कैसा था, और अब कैसा है?', 'What was your town like twenty years ago, and how is it now?'],
  ] },
  { name: 'Food, travel and society', questions: [
    ['आपका पसंदीदा खाना क्या है?', 'What is your favorite food?'],
    ['क्या आपको खाना बनाना आता है?', 'Do you know how to cook?'],
    ['आपने आखिरी बार कहाँ की यात्रा की थी?', 'Where did you last travel?'],
    ['त्योहार आपके घर में कैसे मनाया जाता है?', 'How is a festival celebrated in your home?'],
    ['बच्चों की पढ़ाई में माता-पिता की क्या भूमिका होनी चाहिए?', 'What role should parents play in children’s studies?'],
    ['आजकल लोग गाँव से शहर क्यों जा रहे हैं?', 'Why are people moving from villages to cities these days?'],
    ['प्रदूषण कम करने के लिए आम आदमी क्या कर सकता है?', 'What can an ordinary person do to reduce pollution?'],
    ['सोशल मीडिया के फ़ायदे और नुकसान क्या हैं?', 'What are the benefits and harms of social media?'],
    ['भारत और अमेरिका के संबंधों के बारे में आपकी क्या राय है?', 'What is your view on relations between India and the United States?'],
  ] },
];

export const STATEMENTS: { topic: string; points: string[]; followUps: Line[] }[] = [
  { topic: 'Running a small business', points: ['What the business does and a normal day', 'The biggest difficulty, with an example', 'What would help, and why'], followUps: [
    ['आपने यह काम कैसे शुरू किया?', 'How did you start this work?'],
    ['आपके ग्राहकों की सबसे बड़ी शिकायत क्या होती है?', 'What is your customers’ biggest complaint?'],
    ['पिछले साल के मुकाबले काम कैसा चल रहा है?', 'How is business compared with last year?'],
    ['लेकिन कुछ लोग कहते हैं कि छोटी दुकानों का समय खत्म हो गया है। आप क्या कहेंगे?', 'But some say the time of small shops is over. What would you say?'],
    ['अगर आपका खर्च अचानक दुगना हो जाए तो आप क्या करेंगे?', 'What if your costs suddenly doubled?'],
  ] },
  { topic: 'A day something went wrong', points: ['When and where it happened', 'What happened, in order', 'What you did and how it ended'], followUps: [
    ['यह घटना कब हुई थी?', 'When did this happen?'],
    ['सबसे पहले आपने क्या किया?', 'What did you do first?'],
    ['किसने आपकी मदद की?', 'Who helped you?'],
    ['मुझे लगता है कि गलती आपकी ही थी। आप क्या कहेंगे?', 'I think the mistake was yours. What would you say?'],
    ['अगर आप वहाँ नहीं होते तो क्या होता?', 'What if you had not been there?'],
  ] },
  { topic: 'Rising prices', points: ['What has become expensive', 'Who is hurt most, and why', 'What the government or families can do'], followUps: [
    ['किन चीज़ों के दाम सबसे ज़्यादा बढ़े हैं?', 'Which prices have risen most?'],
    ['इसका गरीब परिवारों पर क्या असर पड़ता है?', 'How does this affect poor families?'],
    ['आपके हिसाब से इसका मुख्य कारण क्या है?', 'What do you think is the main cause?'],
    ['मैं नहीं मानता कि सरकार कुछ कर सकती है। आप क्यों सोचते हैं कि कर सकती है?', 'I do not think the government can do anything. Why do you think it can?'],
    ['अगर तेल के दाम आधे हो जाएँ तो क्या होगा?', 'What if oil prices fell by half?'],
  ] },
  { topic: 'Schools and education', points: ['What schools are like where you live', 'One strength and one weakness, with examples', 'What you would change first'], followUps: [
    ['आपकी पढ़ाई कहाँ हुई थी?', 'Where did you study?'],
    ['अच्छे अध्यापक की पहचान क्या है?', 'What marks a good teacher?'],
    ['क्या पढ़ाई सिर्फ़ नौकरी के लिए होनी चाहिए?', 'Should education be only for getting a job?'],
    ['कुछ लोग कहते हैं कि ऑनलाइन पढ़ाई स्कूल से बेहतर है। क्या यह सही है?', 'Some say online study is better than school. Is that right?'],
    ['अगर आप एक साल के लिए शिक्षा मंत्री बनें तो क्या करेंगे?', 'What if you were education minister for a year?'],
  ] },
  { topic: 'Trade between India and the United States', points: ['What the two countries buy and sell', 'Where they disagree', 'What you expect in the next few years'], followUps: [
    ['दोनों देश एक-दूसरे को क्या बेचते हैं?', 'What do the two countries sell each other?'],
    ['इस व्यापार से आम लोगों को क्या फ़ायदा होता है?', 'How do ordinary people benefit from this trade?'],
    ['दोनों के बीच मुख्य मतभेद क्या हैं?', 'What are the main differences between them?'],
    ['मुझे लगता है कि विदेशी सामान पर भारी कर लगाना चाहिए। आप सहमत हैं?', 'I think foreign goods should be heavily taxed. Do you agree?'],
    ['अगर यह व्यापार बंद हो जाए तो किसका ज़्यादा नुकसान होगा?', 'What if this trade stopped: who would lose more?'],
  ] },
  { topic: 'Immigrant life in America', points: ['Why people come', 'What is hard at first', 'What stays from home and what changes'], followUps: [
    ['नए देश में सबसे मुश्किल क्या होता है?', 'What is hardest in a new country?'],
    ['बच्चे अपनी भाषा कैसे याद रख सकते हैं?', 'How can children keep their language?'],
    ['आप भारत और अमेरिका के जीवन में क्या बड़ा अंतर देखते हैं?', 'What big difference do you see between life in India and America?'],
    ['लेकिन कुछ लोग कहते हैं कि आप्रवासी नौकरियाँ छीन लेते हैं। आपका जवाब क्या है?', 'But some say immigrants take jobs. What is your answer?'],
    ['अगर आपको वापस जाना पड़े तो आप क्या साथ ले जाएँगे?', 'What if you had to go back: what would you take with you?'],
  ] },
];

export interface Interview { who: string; about: string; turns: { ask: string; question: Line; answer: Line; points: string[] }[] }
export const INTERVIEWS: Interview[] = [
  { who: 'A shopkeeper', about: 'Find out about the shop and how business is going.', turns: [
    { ask: 'Ask how long the shop has been open.', question: ['आपकी दुकान कब से चल रही है?', 'How long has your shop been running?'], answer: ['यह दुकान बारह साल पहले मेरे पिता ने शुरू की थी। पाँच साल से मैं इसे चलाता हूँ।', 'My father started this shop twelve years ago. I have run it for five years.'], points: ['Started twelve years ago by the father', 'The speaker has run it for five years'] },
    { ask: 'Ask what sells the most.', question: ['सबसे ज़्यादा क्या बिकता है?', 'What sells the most?'], answer: ['सबसे ज़्यादा दूध, चाय और ठंडा पेय बिकता है। सुबह बहुत भीड़ रहती है।', 'Milk, tea and cold drinks sell the most. Mornings are very crowded.'], points: ['Milk, tea, cold drinks', 'Busy in the mornings'] },
    { ask: 'Ask about the biggest problem.', question: ['आपकी सबसे बड़ी समस्या क्या है?', 'What is your biggest problem?'], answer: ['किराया और बिजली का खर्च बहुत बढ़ गया है, लेकिन मैं दाम ज़्यादा नहीं बढ़ा सकता।', 'Rent and electricity costs have risen a lot, but I cannot raise prices much.'], points: ['Rent and electricity are up', 'Cannot raise prices much'] },
    { ask: 'Ask what they plan to do next year.', question: ['अगले साल आप क्या करना चाहते हैं?', 'What do you want to do next year?'], answer: ['अगर बैंक से कर्ज़ मिल गया तो दुकान बड़ी करूँगा और एक आदमी और रखूँगा।', 'If I get a bank loan, I will enlarge the shop and hire one more person.'], points: ['Depends on a bank loan', 'Bigger shop and one more worker'] },
  ] },
  { who: 'A school teacher', about: 'Find out about the school and its students.', turns: [
    { ask: 'Ask what they teach.', question: ['आप क्या पढ़ाते हैं?', 'What do you teach?'], answer: ['मैं सरकारी स्कूल में आठवीं कक्षा को विज्ञान और गणित पढ़ाता हूँ।', 'I teach science and mathematics to the eighth grade at a government school.'], points: ['Science and mathematics', 'Eighth grade, government school'] },
    { ask: 'Ask how many students are in a class.', question: ['एक कक्षा में कितने बच्चे होते हैं?', 'How many children are in a class?'], answer: ['लगभग पचास बच्चे होते हैं। हर बच्चे पर ध्यान देना मुश्किल है।', 'About fifty. It is hard to give each child attention.'], points: ['About fifty per class', 'Hard to give individual attention'] },
    { ask: 'Ask what the school lacks.', question: ['स्कूल में किस चीज़ की कमी है?', 'What is the school short of?'], answer: ['प्रयोगशाला है, पर सामान कम है। इंटरनेट भी अक्सर बंद रहता है।', 'There is a laboratory, but little equipment. The internet is also often down.'], points: ['Laboratory with little equipment', 'Internet often down'] },
    { ask: 'Ask what would help most.', question: ['सबसे ज़्यादा किस चीज़ से मदद मिलेगी?', 'What would help most?'], answer: ['दो और अध्यापक मिल जाएँ तो कक्षाएँ छोटी हो जाएँगी और नतीजे बेहतर होंगे।', 'With two more teachers, classes would be smaller and results better.'], points: ['Two more teachers', 'Smaller classes, better results'] },
  ] },
  { who: 'A neighbor after a theft', about: 'Find out what happened last night.', turns: [
    { ask: 'Ask what happened.', question: ['कल रात क्या हुआ था?', 'What happened last night?'], answer: ['रात को करीब दो बजे हमारे घर में चोर घुसा। मैं आवाज़ सुनकर जागा।', 'Around two at night a thief got into our house. The noise woke me.'], points: ['About 2 a.m.', 'Woken by a noise'] },
    { ask: 'Ask what was taken.', question: ['चोर क्या-क्या ले गया?', 'What did the thief take?'], answer: ['वह मेरी पत्नी के गहने और एक पुराना फ़ोन ले गया, पर पैसे बच गए।', 'He took my wife’s jewelry and an old phone, but the money was safe.'], points: ['Jewelry and an old phone', 'Money not taken'] },
    { ask: 'Ask what they did next.', question: ['फिर आपने क्या किया?', 'What did you do then?'], answer: ['मैंने तुरंत पुलिस को फ़ोन किया, लेकिन वे एक घंटे बाद पहुँचे।', 'I called the police at once, but they arrived an hour later.'], points: ['Called police immediately', 'They came an hour later'] },
    { ask: 'Ask whether anyone was caught.', question: ['क्या कोई पकड़ा गया?', 'Was anyone caught?'], answer: ['अभी नहीं। पड़ोसी के कैमरे में एक आदमी दिखा है और जाँच चल रही है।', 'Not yet. A man shows on a neighbor’s camera and the inquiry is going on.'], points: ['No arrest yet', 'Man seen on a neighbor’s camera'] },
  ] },
  { who: 'An economist', about: 'Find out their view of the economy.', turns: [
    { ask: 'Ask how the economy is doing.', question: ['आजकल अर्थव्यवस्था की हालत कैसी है?', 'How is the economy these days?'], answer: ['विकास तेज़ है, लेकिन इसका फ़ायदा सब तक बराबर नहीं पहुँच रहा है।', 'Growth is fast, but its benefit is not reaching everyone equally.'], points: ['Fast growth', 'Benefits uneven'] },
    { ask: 'Ask about jobs.', question: ['रोज़गार के बारे में आपका क्या कहना है?', 'What do you say about jobs?'], answer: ['हर साल लाखों युवा काम ढूँढते हैं, पर उतनी अच्छी नौकरियाँ नहीं बन रही हैं।', 'Every year millions of young people look for work, but not enough good jobs are being created.'], points: ['Millions of young job seekers each year', 'Too few good jobs'] },
    { ask: 'Ask what the government should do.', question: ['सरकार को क्या करना चाहिए?', 'What should the government do?'], answer: ['छोटे उद्योगों को आसान कर्ज़ देना चाहिए और कौशल प्रशिक्षण पर निवेश करना चाहिए।', 'It should give small industries easy credit and invest in skills training.'], points: ['Easy credit for small industry', 'Invest in skills training'] },
    { ask: 'Ask about the biggest risk.', question: ['सबसे बड़ा खतरा क्या है?', 'What is the biggest risk?'], answer: ['अगर तेल महँगा हुआ तो महँगाई बढ़ेगी, क्योंकि भारत बाहर से बहुत तेल खरीदता है।', 'If oil gets expensive, inflation will rise, because India buys much of its oil from abroad.'], points: ['Expensive oil would raise inflation', 'India imports much of its oil'] },
  ] },
];

export const RANDOM_TOPICS: string[] = [
  'Your home town', 'A person you admire', 'A normal working day', 'Your favorite festival', 'A trip you remember', 'Food you grew up with',
  'Is city life better than village life?', 'Should children have phones?', 'Why exercise matters', 'A problem in your neighborhood',
  'Advice to a new business owner', 'How you learned something difficult', 'The weather and how it affects work', 'Family duties',
  'Electric cars', 'Water shortage', 'Working from home', 'Who should care for the elderly?', 'Taxes', 'News you heard this week',
];
