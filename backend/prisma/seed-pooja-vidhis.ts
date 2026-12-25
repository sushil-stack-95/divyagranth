import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { DocumentStatus, PrismaClient } from '@prisma/client';
import { saveFile } from '../src/services/storage/storage.service';
import { ThemedBook } from './data/books-part1';

const prisma = new PrismaClient();

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const POOJA_VIDHI_BOOKS: ThemedBook[] = [
  {
    categorySlug: 'festival-pooja-vidhi',
    title: 'नित्य पंचोपचार एवं षोडशोपचार संपूर्ण पूजन विधि',
    subtitle: 'श्रेणी: पूजन विधि • दैनिक पूजा, सामग्री, संकल्प और १६ चरण मंत्र',
    description: 'आचमन, पवित्रीकरण, आसन शुद्धि से लेकर १६ चरण षोडशोपचार पूजन एवं क्षमा प्रार्थना।',
    language: 'Hindi',
    accessType: 'FREE',
    isFeatured: true,
    invocation: '॥ श्री गणेशाय नमः ॥',
    pages: [
      {
        sectionTitle: '॥ १. पूजा सामग्री एवं प्रारंभिक विधि ॥',
        calloutTitle: '॥ पवित्रीकरण मंत्र ॥',
        calloutLines: ['ॐ अपवित्रः पवित्रो वा सर्वावस्थां गतोऽपि वा।', 'यः स्मरेत्पुण्डरीकाक्षं स बाह्याभ्यन्तरः शुचिः॥'],
        verses: [
          'पूजा सामग्री: शुद्ध जल, गंगाजल, रोली, मौली, अक्षत (चावल), पुष्प, धूप, घी का दीपक, नैवेद्य (फल/मिठाई), पान-सुपारी।',
          '१. आचमन: "ॐ केशवाय नमः, ॐ नारायणाय नमः, ॐ माधवाय नमः" बोलकर तीन बार जल ग्रहण करें।',
          '२. संकल्प: दाएं हाथ में जल, अक्षत व पुष्प लेकर अपना नाम, गोत्र, तिथि व पूजा उद्देश्य बोलें।',
          '३. पंचोपचार पूजन: गन्ध (चन्दन/रोली), पुष्प, धूप, दीप और नैवेद्य — इन ५ उपचारों से दैनिक पूजन करें।',
        ],
      },
      {
        sectionTitle: '॥ २. षोडशोपचार (१६ चरण) पूजन क्रम ॥',
        verses: [
          '१. ध्यान एवं आवाहन  २. आसन  ३. पाद्य  ४. अर्घ्य  ५. आचमन  ६. स्नान (पंचामृत)',
          '७. वस्त्र  ८. यज्ञोपवीत  ९. गन्ध/रोली  १०. पुष्प  ११. धूप  १२. दीप',
          '१३. नैवेद्य  १४. ताम्बूल/दक्षिणा  १५. आरती एवं प्रदक्षिणा  १६. पुष्पांजलि व क्षमा प्रार्थना।',
        ],
        endNote: '॥ ॐ सर्वे भवन्तु सुखिनः • पूजन विधि संपूर्णम् ॥',
      },
    ],
  },
  {
    categorySlug: 'festival-pooja-vidhi',
    title: 'रुद्राभिषेक एवं पार्थिव शिवलिंग पूजन विधि',
    subtitle: 'श्रेणी: पूजन विधि • सावन, सोमवार, प्रदोष एवं महाशिवरात्रि विशेष',
    description: 'पार्थिव शिवलिंग निर्माण, विविध द्रव्यों (दूध, दही, घी, गन्ने के रस) से रुद्राभिषेक फल व विधि।',
    language: 'Hindi',
    accessType: 'FREE',
    isFeatured: true,
    invocation: '॥ ॐ नमः शिवाय ॥',
    pages: [
      {
        sectionTitle: '॥ पार्थिव शिवलिंग एवं रुद्राभिषेक विधि ॥',
        verses: [
          '१. शुद्ध मिट्टी या गंगाजल मिश्रित मृत्तिका से अंगुष्ठ प्रमाण पार्थिव शिवलिंग का निर्माण करें।',
          '२. सर्वप्रथम गणेश व गौरी पूजन कर "ॐ नमः शिवाय" मंत्र से महादेव का आवाहन करें।',
          '३. अभिषेक फल: जल से शांति, दुग्ध से संतान व आरोग्य, दही से वाहन-भूमि सुख, घी से वंश वृद्धि, शहद से पाप नाश, गन्ने के रस से धन-धान्य की प्राप्ति होती है।',
          '४. अभिषेक के समय रुद्राष्टाध्यायी अथवा महामृत्युंजय मंत्र का जप करें, अंत में भस्म, बेलपत्र, धतूरा अर्पित कर आरती करें।',
        ],
        endNote: '॥ हर हर महादेव शम्भु ॥',
      },
    ],
  },
  {
    categorySlug: 'festival-pooja-vidhi',
    title: 'नवग्रह शांति एवं हवन पूजन संपूर्ण विधि',
    subtitle: 'श्रेणी: पूजन विधि • ग्रह दोष निवारण एवं ज्योतिषीय शांति उपाय',
    description: 'नवग्रह मण्डल स्थापना, नौ ग्रहों की समिधा, दान सामग्री एवं हवन आहुति मंत्र।',
    language: 'Hindi',
    accessType: 'FREE',
    isFeatured: false,
    invocation: '॥ ॐ नवग्रहेभ्यो नमः ॥',
    pages: [
      {
        sectionTitle: '॥ नवग्रह शांति पूजन एवं हवन विधि ॥',
        verses: [
          '१. एक चौकी पर श्वेत वस्त्र बिछाकर अक्षत से नौ ग्रहों के स्थान (मध्य में सूर्य) बनाएं।',
          '२. समिधा: सूर्य (अर्क), चन्द्र (पलाश), मंगल (खदिर), बुध (अपामार्ग), गुरु (पीपल), शुक्र (गूलर), शनि (शमी), राहु (दूर्वा), केतु (कुशा)।',
          '३. प्रत्येक ग्रह के बीज मंत्र से १०८ या कम से कम ११ आहुतियाँ घी व हवन सामग्री से दें।',
          '४. अंत में पूर्णाहुति, वसोर्धारा और कन्या/ब्राह्मण भोजन या अन्न दान करें।',
        ],
        endNote: '॥ सर्वे ग्रहाः शान्तिकरा भवन्तु ॥',
      },
    ],
  },
  {
    categorySlug: 'festival-pooja-vidhi',
    title: 'गृह प्रवेश एवं वास्तु शांति संपूर्ण पूजन विधि',
    subtitle: 'श्रेणी: पूजन विधि • नवीन गृह प्रवेश, द्वार पूजन एवं वास्तु मण्डल',
    description: 'नए घर में कलश स्थापना, दूध उबालना, वास्तु पुरुष पूजन और हवन विधि।',
    language: 'Hindi',
    accessType: 'PREMIUM',
    isFeatured: false,
    invocation: '॥ ॐ वास्तुपुरुषाय नमः ॥',
    pages: [
      {
        sectionTitle: '॥ गृह प्रवेश एवं वास्तु शांति विधि ॥',
        verses: [
          '१. शुभ मुहूर्त में मुख्य द्वार पर आम के पत्तों का तोरण, स्वस्तिक व रंगोली सजाएं।',
          '२. घर की स्त्री या यजमान सिर/हाथ में मंगल कलश रखकर दाहिने पैर से सर्वप्रथम गृह में प्रवेश करें।',
          '३. ईशान कोण में गणेश-लक्ष्मी, कलश व वास्तु मण्डल पूजन करें; रसोई में नया दूध उबालकर भगवान को भोग लगाएं।',
          '४. वास्तु शांति हवन कर "ॐ वास्तुपुरुषाय नमः" की आहुति दें और पूरे घर में गंगाजल छिड़कें।',
        ],
        endNote: '॥ शुभं गृहं मंगलम् ॥',
      },
    ],
  },
  {
    categorySlug: 'festival-pooja-vidhi',
    title: 'वाहन पूजन, भूमि पूजन एवं व्यापार शुभारंभ विधि',
    subtitle: 'श्रेणी: पूजन विधि • नई कार/बाइक, प्लॉट और दुकान/ऑफिस मुहूर्त पूजन',
    description: 'दैनिक जीवन में नए वाहन, भूमि शिलान्यास और नए व्यापार के शुभारंभ की सरल पूजन विधि।',
    language: 'Hindi',
    accessType: 'FREE',
    isFeatured: false,
    invocation: '॥ श्री गणेशाय नमः ॥',
    pages: [
      {
        sectionTitle: '॥ १. वाहन पूजन विधि ॥',
        verses: [
          '१. नए वाहन को स्वच्छ कर बोनट/हैंडल पर रोली से स्वस्तिक बनाएं और कलावा (मौली) बांधें।',
          '२. श्री गणेश जी का स्मरण कर पुष्पमाला, धूप-दीप दिखाएं और नारियल फोड़कर प्रसाद बांटें।',
        ],
      },
      {
        sectionTitle: '॥ २. भूमि पूजन एवं व्यापार शुभारंभ ॥',
        verses: [
          '१. ईशान कोण में भूमि पर गंगाजल छिड़कें, कलश, तांबे का नाग-नागिन व ५ ईंटों का पूजन करें।',
          '२. नए व्यापार/दुकान में बही-खाता/कंप्यूटर पर "ॐ श्री गणेशाय नमः" व स्वस्तिक बनाकर शुभ लाभ लिखें।',
        ],
        endNote: '॥ सर्वकार्य सिद्धि भवतु ॥',
      },
    ],
  },
  {
    categorySlug: 'festival-pooja-vidhi',
    title: 'श्री सत्यनारायण कथा एवं हवन संपूर्ण विधि',
    subtitle: 'श्रेणी: पूजन विधि • पूर्णिमा एवं शुभ अवसर पर कथा पूजन',
    description: 'सत्यनारायण पूजन सामग्री, चरणामृत/पंजीरी प्रसाद, पंचलोकपाल पूजन व कथा क्रम।',
    language: 'Hindi',
    accessType: 'FREE',
    isFeatured: false,
    invocation: '॥ ॐ नमो भगवते वासुदेवाय ॥',
    pages: [
      {
        sectionTitle: '॥ श्री सत्यनारायण पूजन विधि ॥',
        verses: [
          '१. केले के चार खम्भों से मण्डप सजाएं, मध्य में श्रीहरि/सालिग्राम व कलश स्थापित करें।',
          '२. प्रसाद: आटे की भुनी पंजीरी (कसार), पंचामृत, केले और तुलसी दल अवश्य रखें।',
          '३. गणेश व नवग्रह पूजन के उपरांत ५ अध्यायों की श्री सत्यनारायण कथा श्रद्धापूर्वक सुनें और आरती करें।',
        ],
        endNote: '॥ बोलो श्री सत्यनारायण भगवान की जय ॥',
      },
    ],
  },
  {
    categorySlug: 'festival-pooja-vidhi',
    title: 'श्री सूक्त, कुबेर एवं वैभव लक्ष्मी पूजन विधि',
    subtitle: 'श्रेणी: पूजन विधि • धन, समृद्धि एवं शुक्रवार/धनतेरस विशेष',
    description: 'कनकधारा स्तोत्र, श्री सूक्त के प्रमुख मंत्र और कमलगट्टे से लक्ष्मी पूजन विधि।',
    language: 'Hindi',
    accessType: 'PREMIUM',
    isFeatured: false,
    invocation: '॥ ॐ श्रीं ह्रीं श्रीं महालक्ष्म्यै नमः ॥',
    pages: [
      {
        sectionTitle: '॥ श्री महालक्ष्मी एवं कुबेर पूजन विधि ॥',
        verses: [
          '१. उत्तर दिशा की ओर मुख कर बैठें; कमल पुष्प, कौड़ी, गोमती चक्र और श्रीयंत्र स्थापित करें।',
          '२. "ॐ हिरण्यवर्णां हरिणीं सुवर्णरजतस्रजाम्..." (श्री सूक्त) से १६ बार पुष्प या घी की आहुति दें।',
          '३. श्री कुबेर मंत्र: "ॐ यक्षाय कुबेराय वैश्रवणाय धनधान्याधिपतये धनधान्यसमृद्धिं मे देहि दापय स्वाहा॥"',
        ],
        endNote: '॥ जय माँ महालक्ष्मी ॥',
      },
    ],
  },
  {
    categorySlug: 'festival-pooja-vidhi',
    title: 'सोलह संस्कार संक्षिप्त पूजन विधि (नामकरण से विवाह)',
    subtitle: 'श्रेणी: पूजन विधि • भारतीय सनातन परंपरा के प्रमुख संस्कार',
    description: 'पुंसवन, जातकर्म, नामकरण, अन्नप्राशन, चूड़ाकर्म (मुंडन), विद्यारंभ, उपनयन व विवाह संस्कार परिचय।',
    language: 'Hindi',
    accessType: 'FREE',
    isFeatured: false,
    invocation: '॥ संस्कारा हि गुणान्तरमादधाति ॥',
    pages: [
      {
        sectionTitle: '॥ प्रमुख सनातन संस्कार एवं संक्षिप्त विधि ॥',
        verses: [
          '१. नामकरण संस्कार (जन्म के ११वें या शुभ दिन): गणेश पूजन व शिशु के कान में राशि अनुसार नाम उच्चारण।',
          '२. अन्नप्राशन (६ठे माह): चांदी के चम्मच से खीर चटाना।',
          '३. मुंडन (चूड़ाकर्म) एवं विद्यारंभ (पाटी पूजन): माँ सरस्वती व गुरु वंदना के साथ अक्षर लेखन।',
          '४. विवाह संस्कार: वाग्दान, गणेश पूजन, कन्यादान, सप्तपदी (७ फेरे) और आशीर्वाद।',
        ],
        endNote: '॥ धर्म, अर्थ, काम, मोक्ष सिद्ध्यर्थम् ॥',
      },
    ],
  },
  {
    categorySlug: 'festival-pooja-vidhi',
    title: 'पितृ तर्पण एवं श्राद्ध सरल पूजन विधि',
    subtitle: 'श्रेणी: पूजन विधि • अमावस्या एवं पितृपक्ष विशेष तर्पण विधान',
    description: 'देव, ऋषि एवं पितृ तर्पण, कुशा-तिल का प्रयोग और पंचबलि (गाय, कुत्ता, कौआ) विधि।',
    language: 'Hindi',
    accessType: 'FREE',
    isFeatured: false,
    invocation: '॥ ॐ पितृदेवताभ्यो नमः ॥',
    pages: [
      {
        sectionTitle: '॥ सरल पितृ तर्पण विधि ॥',
        verses: [
          '१. दक्षिण दिशा की ओर मुख कर बैठें; तांबे के लोटे में जल, कच्चा दूध, काले तिल और जौ मिलाएं।',
          '२. देव तर्पण पूर्व मुख से (उंगलियों के अग्रभाग से), ऋषि तर्पण उत्तर मुख से, और पितृ तर्पण दक्षिण मुख से (अंगूठे व तर्जनी के मध्य से) दें।',
          '३. मंत्र: "ॐ आगच्छन्तु मे पितर इमं गृह्णन्तु जलाञ्जलिम्।" इसके बाद गाय, कुत्ते और कौए के लिए ग्रास निकालें।',
        ],
        endNote: '॥ पितृ देवो भव ॥',
      },
    ],
  },
  {
    categorySlug: 'festival-pooja-vidhi',
    title: 'सुंदरकांड एवं अखंड रामायण पाठ शुभारंभ पूजन विधि',
    subtitle: 'श्रेणी: पूजन विधि • घर में सामूहिक पाठ से पूर्व आवश्यक पूजन',
    description: 'रामायण पोथी पूजन, हनुमान आसन स्थापना, व्यास पूजन और विश्राम आरती विधि।',
    language: 'Hindi',
    accessType: 'FREE',
    isFeatured: false,
    invocation: '॥ सियावर रामचन्द्र की जय ॥',
    pages: [
      {
        sectionTitle: '॥ रामायण एवं सुंदरकांड पाठ शुभारंभ विधि ॥',
        verses: [
          '१. लाल वस्त्र बिछी चौकी पर श्री रामदरबार, श्री हनुमान जी और श्रीरामचरितमानस पोथी रखें।',
          '२. एक अलग आसन हनुमान जी के लिए खाली छोड़ें और उस पर पुष्प व लड्डू/गुड़-चना रखें।',
          '३. पोथी पर रोली-चावल से तिलक कर "मंगल भवन अमंगल हारी" संकीर्तन से पाठ प्रारंभ करें।',
          '४. पाठ समापन पर हवन/आरती कर सभी को प्रसाद वितरित करें।',
        ],
        endNote: '॥ बोलो पवनसुत हनुमान की जय ॥',
      },
    ],
  },
];

function escapeHtml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildBookHtml(book: ThemedBook): string {
  const total = book.pages.length;
  const pagesHtml = book.pages
    .map((p, idx) => {
      const pageNum = idx + 1;
      return `
      <section class="page">
        <div class="page-inner">
          ${
            idx === 0
              ? `
            <div class="top-rule"></div>
            <div class="invocation">${escapeHtml(book.invocation)}</div>
            <h1 class="book-title">${escapeHtml(book.title)}</h1>
            <div class="book-subtitle">${escapeHtml(book.subtitle)}</div>
            <div class="top-rule"></div>
          `
              : ''
          }
          ${p.sectionTitle ? `<div class="section-heading">${escapeHtml(p.sectionTitle)}</div><div class="section-rule"></div>` : ''}
          ${
            p.calloutLines && p.calloutLines.length > 0
              ? `<div class="callout-box">${p.calloutTitle ? `<div class="callout-title">${escapeHtml(p.calloutTitle)}</div>` : ''}${p.calloutLines.map((l) => `<div class="callout-line">${escapeHtml(l)}</div>`).join('')}</div>`
              : ''
          }
          <div class="verses">
            ${p.verses.map((v) => (v === '' ? '<div class="verse-gap"></div>' : `<div class="verse-line">${escapeHtml(v)}</div>`)).join('')}
          </div>
          ${p.endNote ? `<div class="end-banner">${escapeHtml(p.endNote)}</div>` : ''}
        </div>
        <footer class="page-footer">
          <span>भक्ति पुस्तकालय — ${escapeHtml(book.title)}</span>
          <span>Page ${pageNum} of ${total}</span>
        </footer>
      </section>`;
    })
    .join('\n');

  return `<!doctype html>
<html lang="hi">
<head>
  <meta charset="UTF-8" />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { margin: 0; padding: 0; background: #FFF9EF; font-family: 'Noto Sans Devanagari', 'Inter', sans-serif; color: #30251F; }
    .page { width: 210mm; height: 297mm; padding: 16mm 18mm 14mm 18mm; background: #FFF9EF; display: flex; flex-direction: column; justify-content: space-between; page-break-after: always; }
    .page:last-child { page-break-after: auto; }
    .page-inner { flex: 1; }
    .top-rule { border-top: 2.5px solid #722C32; border-bottom: 1px solid #C79A42; height: 5px; margin: 8px 0 12px 0; }
    .invocation { text-align: center; color: #722C32; font-weight: 700; font-size: 13px; margin-bottom: 6px; }
    .book-title { text-align: center; color: #5A1E24; font-size: 22px; font-weight: 700; margin: 4px 0; }
    .book-subtitle { text-align: center; color: #78695E; font-size: 12px; margin-bottom: 10px; }
    .section-heading { text-align: center; color: #722C32; font-size: 16.5px; font-weight: 700; margin-top: 10px; }
    .section-rule { border-bottom: 1.5px solid #C79A42; margin: 6px 0 14px 0; }
    .callout-box { background: #FDF2E2; border: 1.5px solid #C79A42; border-left: 5px solid #E58A24; border-radius: 4px; padding: 12px 16px; margin: 12px 0 16px 0; text-align: center; }
    .callout-title { color: #722C32; font-weight: 700; font-size: 13px; margin-bottom: 6px; }
    .callout-line { color: #5A1E24; font-weight: 700; font-size: 13.5px; line-height: 1.65; }
    .verses { text-align: center; font-size: 13.5px; line-height: 1.8; }
    .verse-gap { height: 10px; }
    .end-banner { margin-top: 18px; padding: 10px 14px; border: 1.5px solid #722C32; border-left: 5px solid #722C32; background: #FAF0E1; text-align: center; color: #722C32; font-weight: 700; font-size: 13.5px; }
    .page-footer { border-top: 1px solid #C79A42; padding-top: 8px; display: flex; justify-content: space-between; font-size: 11px; color: #78695E; }
  </style>
</head>
<body>${pagesHtml}</body>
</html>`;
}

function renderHtmlToPdfBuffer(html: string, slug: string): Buffer {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bhakti-pooja-'));
  const htmlPath = path.join(tmpDir, `${slug}.html`);
  const pdfPath = path.join(tmpDir, `${slug}.pdf`);
  fs.writeFileSync(htmlPath, html, 'utf8');
  execFileSync(
    CHROME_PATH,
    ['--headless', '--disable-gpu', '--no-sandbox', '--no-pdf-header-footer', `--print-to-pdf=${pdfPath}`, `file:///${htmlPath.replace(/\\/g, '/')}`],
    { timeout: 30000 },
  );
  const buf = fs.readFileSync(pdfPath);
  fs.rmSync(tmpDir, { recursive: true, force: true });
  return buf;
}

async function main() {
  const admin = await prisma.user.findFirst({ where: { email: 'admin@bhaktiapp.local' } });
  if (!admin) throw new Error('Admin user not found.');
  const cat = await prisma.devotionalCategory.findUnique({ where: { slug: 'festival-pooja-vidhi' } });
  if (!cat) throw new Error('festival-pooja-vidhi category not found.');

  let created = 0;
  for (let i = 0; i < POOJA_VIDHI_BOOKS.length; i++) {
    const book = POOJA_VIDHI_BOOKS[i];
    const existing = await prisma.devotionalDocument.findFirst({
      where: { categoryId: cat.id, title: book.title, deletedAt: null },
    });
    if (existing) continue;

    const pdfBuf = renderHtmlToPdfBuffer(buildBookHtml(book), `pooja-${i + 1}`);
    const saved = await saveFile('pdf', `pooja-vidhi-${i + 1}.pdf`, 'application/pdf', pdfBuf);
    await prisma.devotionalDocument.create({
      data: {
        categoryId: cat.id,
        title: book.title,
        description: book.description,
        language: book.language,
        pdfKey: saved.storageKey,
        fileSize: saved.size,
        pageCount: book.pages.length,
        accessType: book.accessType,
        status: DocumentStatus.PUBLISHED,
        isFeatured: book.isFeatured,
        displayOrder: 60 + i,
        uploadedById: admin.id,
        publishedAt: new Date(),
      },
    });
    created++;
    console.log(`[${created}/10] Seeded Pooja Vidhi: ${book.title}`);
  }
  const total = await prisma.devotionalDocument.count({ where: { deletedAt: null, status: 'PUBLISHED' } });
  console.log(`Pooja Vidhi seed done! Created=${created}, Total Library PDFs=${total}`);
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
