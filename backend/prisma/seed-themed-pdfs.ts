import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { AccessType, DocumentStatus, PrismaClient } from '@prisma/client';
import { saveFile } from '../src/services/storage/storage.service';

const prisma = new PrismaClient();

const CHROME_PATH = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

interface ThemedPage {
  sectionTitle?: string;
  calloutTitle?: string;
  calloutLines?: string[];
  verses: string[];
  endNote?: string;
}

interface ThemedBook {
  categorySlug: string;
  title: string;
  subtitle: string;
  description: string;
  language: string;
  accessType: AccessType;
  isFeatured: boolean;
  invocation: string;
  pages: ThemedPage[];
}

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
          ${
            p.sectionTitle
              ? `
            <div class="section-heading">${escapeHtml(p.sectionTitle)}</div>
            <div class="section-rule"></div>
          `
              : ''
          }
          ${
            p.calloutLines && p.calloutLines.length > 0
              ? `
            <div class="callout-box">
              ${p.calloutTitle ? `<div class="callout-title">${escapeHtml(p.calloutTitle)}</div>` : ''}
              ${p.calloutLines.map((l) => `<div class="callout-line">${escapeHtml(l)}</div>`).join('')}
            </div>
          `
              : ''
          }
          <div class="verses">
            ${p.verses
              .map((v) =>
                v === ''
                  ? '<div class="verse-gap"></div>'
                  : `<div class="verse-line">${escapeHtml(v)}</div>`,
              )
              .join('')}
          </div>
          ${
            p.endNote
              ? `<div class="end-banner">${escapeHtml(p.endNote)}</div>`
              : ''
          }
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
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&family=Noto+Sans+Devanagari:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4; margin: 0; }
    * { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    body { margin: 0; padding: 0; background: #FFF9EF; font-family: 'Noto Sans Devanagari', 'Inter', sans-serif; color: #30251F; }
    .page {
      width: 210mm;
      height: 297mm;
      padding: 16mm 18mm 14mm 18mm;
      background: #FFF9EF;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
    }
    .page:last-child { page-break-after: auto; }
    .page-inner { flex: 1; }
    .top-rule {
      border-top: 2.5px solid #722C32;
      border-bottom: 1px solid #C79A42;
      height: 5px;
      margin: 8px 0 12px 0;
    }
    .invocation {
      text-align: center;
      color: #722C32;
      font-weight: 700;
      font-size: 13px;
      margin-bottom: 6px;
    }
    .book-title {
      text-align: center;
      color: #5A1E24;
      font-size: 24px;
      font-weight: 700;
      margin: 4px 0;
    }
    .book-subtitle {
      text-align: center;
      color: #78695E;
      font-size: 12px;
      margin-bottom: 10px;
    }
    .section-heading {
      text-align: center;
      color: #722C32;
      font-size: 17px;
      font-weight: 700;
      margin-top: 10px;
    }
    .section-rule {
      border-bottom: 1.5px solid #C79A42;
      margin: 6px 0 14px 0;
    }
    .callout-box {
      background: #FDF2E2;
      border: 1.5px solid #C79A42;
      border-left: 5px solid #E58A24;
      border-radius: 4px;
      padding: 12px 16px;
      margin: 12px 0 16px 0;
      text-align: center;
    }
    .callout-title {
      color: #722C32;
      font-weight: 700;
      font-size: 13px;
      margin-bottom: 6px;
    }
    .callout-line {
      color: #5A1E24;
      font-weight: 700;
      font-size: 13.5px;
      line-height: 1.65;
    }
    .verses {
      text-align: center;
      font-size: 13.5px;
      line-height: 1.75;
    }
    .verse-gap { height: 10px; }
    .end-banner {
      margin-top: 18px;
      padding: 10px 14px;
      border: 1.5px solid #722C32;
      border-left: 5px solid #722C32;
      background: #FAF0E1;
      text-align: center;
      color: #722C32;
      font-weight: 700;
      font-size: 13.5px;
    }
    .page-footer {
      border-top: 1px solid #C79A42;
      padding-top: 8px;
      display: flex;
      justify-content: space-between;
      font-size: 11px;
      color: #78695E;
    }
  </style>
</head>
<body>${pagesHtml}</body>
</html>`;
}

function renderHtmlToPdfBuffer(html: string, slug: string): Buffer {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'bhakti-pdf-'));
  const htmlPath = path.join(tmpDir, `${slug}.html`);
  const pdfPath = path.join(tmpDir, `${slug}.pdf`);
  fs.writeFileSync(htmlPath, html, 'utf8');

  execFileSync(
    CHROME_PATH,
    [
      '--headless',
      '--disable-gpu',
      '--no-sandbox',
      '--no-pdf-header-footer',
      `--print-to-pdf=${pdfPath}`,
      `file:///${htmlPath.replace(/\\/g, '/')}`,
    ],
    { timeout: 30000 },
  );

  const buf = fs.readFileSync(pdfPath);
  fs.rmSync(tmpDir, { recursive: true, force: true });
  return buf;
}

const BOOKS: ThemedBook[] = [
  {
    categorySlug: 'hanuman-chalisa',
    title: 'श्री हनुमान चालीसा एवं संबद्ध पाठ संग्रह',
    subtitle: 'श्रेणी: हनुमान चालीसा • रचयिता: गोस्वामी तुलसीदास',
    description: 'संपूर्ण श्री हनुमान चालीसा (४० चौपाइयाँ), संकटमोचन हनुमानाष्टक एवं श्री बजरंग बाण।',
    language: 'Hindi',
    accessType: AccessType.FREE,
    isFeatured: true,
    invocation: '॥ श्री सीतारामचन्द्राभ्यां नमः ॥',
    pages: [
      {
        sectionTitle: '॥ १. श्री हनुमान चालीसा ॥',
        calloutTitle: '॥ दोहा ॥',
        calloutLines: [
          'श्रीगुरु चरन सरोज रज, निज मनु मुकुरु सुधारि ।',
          'बरनउँ रघुबर बिमल जसु, जो दायकु फल चारि ॥',
          'बुद्धिहीन तनु जानिके, सुमिरौं पवन-कुमार ।',
          'बल बुद्धि बिद्या देहु मोहिं, हरहु कलेस बिकार ॥',
        ],
        verses: [
          'जय हनुमान ज्ञान गुन सागर । जय कपीस तिहुँ लोक उजागर ॥ १ ॥',
          'राम दूत अतुलित बल धामा । अंजनि-पुत्र पवनसुत नामा ॥ २ ॥',
          'महाबीर बिक्रम बजरंगी । कुमति निवार सुमति के संगी ॥ ३ ॥',
          'कंचन बरन बिराज सुबेसा । कानन कुंडल कुंचित केसा ॥ ४ ॥',
          'हाथ बज्र औ ध्वजा बिराजै । काँधे मूँज जनेऊ साजै ॥ ५ ॥',
          'संकर सुवन केसरीनंदन । तेज प्रताप महा जग बंदन ॥ ६ ॥',
          'बिद्यावान गुनी अति चातुर । राम काज करिबे को आतुर ॥ ७ ॥',
          'प्रभु चरित्र सुनिबे को रसिया । राम लखन सीता मन बसिया ॥ ८ ॥',
          'सूक्ष्म रूप धरि सियहिं दिखावा । बिकट रूप धरि लंक जरावा ॥ ९ ॥',
          'भीम रूप धरि असुर सँहारे । रामचंद्र के काज सँवारे ॥ १० ॥',
          'लाय सजीवन लखन जियाये । श्रीरघुबीर हरषि उर लाये ॥ ११ ॥',
          'रघुपति कीन्ही बहुत बड़ाई । तुम मम प्रिय भरतहि सम भाई ॥ १२ ॥',
          'सहस बदन तुम्हरो जस गावैं । अस कहि श्रीपति कंठ लगावैं ॥ १३ ॥',
          'सनकादिक ब्रह्मादि मुनीसा । नारद सारद सहित अहीसा ॥ १४ ॥',
          'जम कुबेर दिगपाल जहाँ ते । कबि कोबिद कहि सके कहाँ ते ॥ १५ ॥',
          'तुम उपकार सुग्रीवहिं कीन्हा । राम मिलाय राज पद दीन्हा ॥ १६ ॥',
          'तुम्हरो मंत्र बिभीषन माना । लंकेस्वर भए सब जग जाना ॥ १७ ॥',
          'जुग सहस्र जोजन पर भानू । लील्यो ताहि मधुर फल जानू ॥ १८ ॥',
          'प्रभु मुद्रिका मेलि मुख माहीं । जलधि लाँघि गये अचरज नाहीं ॥ १९ ॥',
          'दुर्गम काज जगत के जेते । सुगम अनुग्रह तुम्हरे तेते ॥ २० ॥',
        ],
      },
      {
        verses: [
          'राम दुआरे तुम रखवारे । होत न आज्ञा बिनु पैसारे ॥ २१ ॥',
          'सब सुख लहै तुम्हारी सरना । तुम रच्छक काहू को डर ना ॥ २२ ॥',
          'आपन तेज सम्हारो आपै । तीनों लोक हाँक तें काँपै ॥ २३ ॥',
          'भूत पिसाच निकट नहिं आवै । महाबीर जब नाम सुनावै ॥ २४ ॥',
          'नासै रोग हरै सब पीरा । जपत निरंतर हनुमत बीरा ॥ २५ ॥',
          'संकट तें हनुमान छुड़ावै । मन क्रम बचन ध्यान जो लावै ॥ २६ ॥',
          'सब पर राम तपस्वी राजा । तिन के काज सकल तुम साजा ॥ २७ ॥',
          'और मनोरथ जो कोई लावै । सोइ अमित जीवन फल पावै ॥ २८ ॥',
          'चारों जुग परताप तुम्हारा । है परसिद्ध जगत उजियारा ॥ २९ ॥',
          'साधु-संत के तुम रखवारे । असुर निकंदन राम दुलारे ॥ ३० ॥',
          'अष्ट सिद्धि नौ निधि के दाता । अस बर दीन जानकी माता ॥ ३१ ॥',
          'राम रसायन तुम्हरे पासा । सदा रहो रघुपति के दासा ॥ ३२ ॥',
          'तुम्हरे भजन राम को पावै । जनम-जनम के दुख बिसरावै ॥ ३३ ॥',
          'अन्तकाल रघुबर पुर जाई । जहाँ जन्म हरि-भक्त कहाई ॥ ३४ ॥',
          'और देवता चित्त न धरई । हनुमत सेइ सर्ब सुख करई ॥ ३५ ॥',
          'संकट कटै मिटै सब पीरा । जो सुमिरै हनुमत बलबीरा ॥ ३६ ॥',
          'जै जै जै हनुमान गोसाईं । कृपा करहु गुरुदेव की नाईं ॥ ३७ ॥',
          'जो सत बार पाठ कर कोई । छूटहि बंदि महा सुख होई ॥ ३८ ॥',
          'जो यह पढ़ै हनुमान चालीसा । होय सिद्धि साखी गौरीसा ॥ ३९ ॥',
          'तुलसीदास सदा हरि चेरा । कीजै नाथ हृदय महँ डेरा ॥ ४० ॥',
        ],
        calloutTitle: '॥ समापन दोहा ॥',
        calloutLines: [
          'पवनतनय संकट हरन, मंगल मूरति रूप ।',
          'राम लखन सीता सहित, हृदय बसहु सुर भूप ॥',
        ],
        endNote: '॥ इति श्री हनुमान चालीसा सम्पूर्ण ॥',
      },
    ],
  },
  {
    categorySlug: 'aarti',
    title: 'श्री आरती संग्रह (गणेश, जगदीश एवं हनुमान आरती)',
    subtitle: 'श्रेणी: आरती • दैनिक पूजन हेतु संपूर्ण आरती पाठ',
    description: 'श्री गणेश जी की आरती, ॐ जय जगदीश हरे तथा श्री हनुमान जी की आरती।',
    language: 'Hindi',
    accessType: AccessType.FREE,
    isFeatured: true,
    invocation: '॥ श्री गणेशाय नमः ॥',
    pages: [
      {
        sectionTitle: '॥ १. श्री गणेश जी की आरती ॥',
        calloutTitle: '॥ गणेश वंदना ॥',
        calloutLines: ['वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ । निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥'],
        verses: [
          'जय गणेश जय गणेश, जय गणेश देवा । माता जाकी पार्वती, पिता महादेवा ॥',
          'एक दंत दयावंत, चार भुजा धारी । माथे सिंदूर सोहै, मूसे की सवारी ॥',
          'अंधन को आंख देत, कोढ़िन को काया । बांझन को पुत्र देत, निर्धन को माया ॥',
          'पान चढ़े फूल चढ़े, और चढ़े मेवा । लड्डुअन का भोग लगे, संत करें सेवा ॥',
          'दीनन की लाज रखो, शंभु सुत वारी । कामना को पूर्ण करो, जाऊं बलिहारी ॥',
        ],
      },
      {
        sectionTitle: '॥ २. श्री जगदीश जी की आरती ॥',
        verses: [
          'ॐ जय जगदीश हरे, स्वामी जय जगदीश हरे ।',
          'भक्त जनों के संकट, दास जनों के संकट, क्षण में दूर करे ॥',
          'जो ध्यावै फल पावै, दुख बिनसे मन का । सुख संपति घर आवै, कष्ट मिटे तन का ॥',
          'मात-पिता तुम मेरे, शरण गहूँ किसकी । तुम बिन और न दूजा, आस करूँ जिसकी ॥',
          'तुम पूरण परमात्मा, तुम अंतरयामी । पारब्रह्म परमेश्वर, तुम सबके स्वामी ॥',
          'तुम करुणा के सागर, तुम पालनकर्ता । मैं मूरख खल कामी, कृपा करो भर्ता ॥',
          'तुम हो एक अगोचर, सबके प्राणपति । किस विधि मिलूँ दयामय, तुमको मैं कुमति ॥',
          'दीनबंधु दुखहर्ता, तुम ठाकुर मेरे । अपने हाथ उठाओ, द्वार पड़ा तेरे ॥',
          'विषय विकार मिटाओ, पाप हरो देवा । श्रद्धा भक्ति बढ़ाओ, संतन की सेवा ॥',
        ],
        endNote: '॥ इति श्री आरती संग्रह समाप्त ॥',
      },
    ],
  },
  {
    categorySlug: 'bhajan',
    title: 'मधुर भक्ति भजन संग्रह',
    subtitle: 'श्रेणी: भजन • राम धुन एवं संतों के प्रसिद्ध भजन',
    description: 'रघुपति राघव राजा राम, वैष्णव जन तो तथा मीराबाई के भजन।',
    language: 'Hindi',
    accessType: AccessType.FREE,
    isFeatured: true,
    invocation: '॥ श्री सीताराम ॥',
    pages: [
      {
        sectionTitle: '॥ १. श्री राम धुन एवं वैष्णव जन ॥',
        calloutTitle: '॥ संकीर्तन ॥',
        calloutLines: ['रघुपति राघव राजा राम । पतित पावन सीता राम ॥'],
        verses: [
          'सीता राम सीता राम, भज प्यारे तू सीता राम ।',
          'ईश्वर अल्लाह तेरो नाम, सबको सन्मति दे भगवान ॥',
          '',
          'वैष्णव जन तो तेने कहिये, जे पीड पराई जाणे रे ।',
          'पर-दुःखे उपकार करे तोये, मन अभिमान न आणे रे ॥',
          'सकल लोकमां सहुने वंदे, निंदा न करे केनी रे ।',
          'वाच काछ मन निश्चल राखे, धन धन जननी तेनी रे ॥',
        ],
      },
      {
        sectionTitle: '॥ २. मीराबाई भजन — पायो जी मैंने राम रतन ॥',
        verses: [
          'पायो जी मैंने राम रतन धन पायो ।',
          'वस्तु अमोलिक दी मेरे सतगुरु, किरपा कर अपनायो ॥',
          'जनम-जनम की पूँजी पाई, जग में सभी खोवायो ।',
          'खरच न खूटै चोर न लूटै, दिन-दिन बढ़त सवायो ॥',
          'सत की नाव खेवटिया सतगुरु, भवसागर तर आयो ।',
          'मीरा के प्रभु गिरिधर नागर, हरख-हरख जस गायो ॥',
        ],
        endNote: '॥ इति मधुर भक्ति भजन संग्रह समाप्त ॥',
      },
    ],
  },
  {
    categorySlug: 'mantra',
    title: 'पावन वैदिक मंत्र एवं जप संग्रह',
    subtitle: 'श्रेणी: मंत्र • गायत्री, महामृत्युंजय एवं शांति मंत्र',
    description: 'दैनिक जप हेतु प्रमुख वैदिक मंत्र और उनका सरल भावार्थ।',
    language: 'Sanskrit',
    accessType: AccessType.FREE,
    isFeatured: false,
    invocation: '॥ ॐ तत् सत् ॥',
    pages: [
      {
        sectionTitle: '॥ १. गायत्री मंत्र एवं महामृत्युंजय मंत्र ॥',
        calloutTitle: '॥ श्री गायत्री मंत्र ॥',
        calloutLines: [
          'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं ।',
          'भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात् ॥',
        ],
        verses: [
          'भावार्थ: उस प्राणस्वरूप, दुःखनाशक, सुखस्वरूप, श्रेष्ठ, तेजस्वी परमात्मा का हम ध्यान करते हैं।',
          'वे हमारी बुद्धि को सन्मार्ग की ओर प्रेरित करें।',
          '',
          '॥ महामृत्युंजय मंत्र ॥',
          'ॐ त्र्यम्बकं यजामहे सुगन्धिं पुष्टिवर्धनम् ।',
          'उर्वारुकमिव बन्धनान्मृत्योर्मुक्षीय माऽमृतात् ॥',
          'भावार्थ: हम तीन नेत्रों वाले भगवान शिव की उपासना करते हैं; वे हमें रोग और मृत्यु के भय से मुक्त करें।',
        ],
      },
      {
        sectionTitle: '॥ २. शांति एवं कल्याण मंत्र ॥',
        verses: [
          'ॐ असतो मा सद्गमय । तमसो मा ज्योतिर्गमय । मृत्योर्मा अमृतं गमय ॥',
          'ॐ शान्तिः शान्तिः शान्तिः ॥',
          '',
          'ॐ सर्वे भवन्तु सुखिनः सर्वे सन्तु निरामयाः ।',
          'सर्वे भद्राणि पश्यन्तु मा कश्चिद्दुःखभाग्भवेत् ॥',
        ],
        endNote: '॥ इति पावन वैदिक मंत्र संग्रह समाप्त ॥',
      },
    ],
  },
  {
    categorySlug: 'stotra',
    title: 'श्री शिव ताण्डव स्तोत्रम्',
    subtitle: 'श्रेणी: स्तोत्र • रचयिता: लंकापति रावण',
    description: 'भगवान शिव की स्तुति का परम ओजस्वी स्तोत्र।',
    language: 'Sanskrit',
    accessType: AccessType.FREE,
    isFeatured: false,
    invocation: '॥ ॐ नमः शिवाय ॥',
    pages: [
      {
        sectionTitle: '॥ श्री शिव ताण्डव स्तोत्रम् ॥',
        calloutTitle: '॥ ध्यानम् ॥',
        calloutLines: ['कर्पूरगौरं करुणावतारं संसारसारं भुजगेन्द्रहारम् । सदा वसन्तं हृदयारविन्दे भवं भवानीसहितं नमामि ॥'],
        verses: [
          'जटाटवीगलज्जलप्रवाहपावितस्थले गलेऽवलम्ब्य लम्बितां भुजङ्गतुङ्गमालिकाम् ।',
          'डमड्डमड्डमड्डमन्निनादवड्डमर्वयं चकार चण्डताण्डवं तनोतु नः शिवः शिवम् ॥ १ ॥',
          '',
          'जटाकटाहसम्भ्रमभ्रमन्निलिम्पनिर्झरी विलोलवीचिवल्लरीविराजमानमूर्धनि ।',
          'धगद्धगद्धगज्ज्वलल्ललाटपट्टपावके किशोरचन्द्रशेखरे रतिः प्रतिक्षणं मम ॥ २ ॥',
          '',
          'धराधरेन्द्रनन्दिनीविलासबन्धुबन्धुर स्फुरद्दिगन्तसन्ततिप्रमोदमानमानसे ।',
          'कृपाकटाक्षधोरणीनिरुद्धदुर्धरापदि क्वचिद्दिगम्बरे मनो विनोदमेतु वस्तुनि ॥ ३ ॥',
        ],
        endNote: '॥ इति श्री शिव ताण्डव स्तोत्रम् ॥',
      },
    ],
  },
  {
    categorySlug: 'vrat-katha',
    title: 'श्री सत्यनारायण एवं एकादशी व्रत कथा सार',
    subtitle: 'श्रेणी: व्रत कथा • सत्य, श्रद्धा एवं भक्ति की पावन कथा',
    description: 'पूर्णिमा और एकादशी व्रत के नियम तथा श्री सत्यनारायण कथा सार।',
    language: 'Hindi',
    accessType: AccessType.FREE,
    isFeatured: false,
    invocation: '॥ ॐ नमो भगवते वासुदेवाय ॥',
    pages: [
      {
        sectionTitle: '॥ श्री सत्यनारायण व्रत कथा सार ॥',
        calloutTitle: '॥ संकल्प मंत्र ॥',
        calloutLines: ['सत्यं परं धीमहि — सत्य ही ईश्वर का परम स्वरूप है।'],
        verses: [
          'एक समय नैमिषारण्य तीर्थ में शौनकादि ऋषियों ने सूतजी से पूछा कि कलियुग में मनुष्यों के दुःखों का नाश और मनवांछित फल की प्राप्ति किस व्रत से होती है?',
          '',
          'सूतजी ने कहा: भगवान श्रीहरि ने नारदजी को बताया था कि श्रद्धा और भक्ति के साथ श्री सत्यनारायण भगवान का व्रत और कथा श्रवण करने से सभी कष्ट दूर होते हैं और घर में सुख-समृद्धि आती है।',
          '',
          'व्रत के मुख्य नियम: प्रातः स्नान कर स्वच्छ वस्त्र धारण करें, सत्य बोलने का संकल्प लें, केला व पंचामृत का प्रसाद अर्पित करें और कथा सुनकर प्रसाद सभी में बाँटें।',
        ],
        endNote: '॥ इति श्री सत्यनारायण व्रत कथा सार समाप्त ॥',
      },
    ],
  },
  {
    categorySlug: 'festival-pooja-vidhi',
    title: 'पर्व एवं दैनिक पूजन विधि संग्रह',
    subtitle: 'श्रेणी: पर्व एवं पूजन विधि • सरल पंचोपचार पूजन',
    description: 'दीपावली, नवरात्रि एवं दैनिक देव पूजन की सरल विधि।',
    language: 'Hindi',
    accessType: AccessType.FREE,
    isFeatured: false,
    invocation: '॥ श्री महालक्ष्म्यै नमः ॥',
    pages: [
      {
        sectionTitle: '॥ सरल पंचोपचार पूजन विधि ॥',
        calloutTitle: '॥ आचमन एवं पवित्रीकरण ॥',
        calloutLines: ['ॐ अपवित्रः पवित्रो वा सर्वावस्थां गतोऽपि वा । यः स्मरेत्पुण्डरीकाक्षं स बाह्याभ्यन्तरः शुचिः ॥'],
        verses: [
          '१. दीप प्रज्वलन: पूजन आरंभ करने से पहले शुद्ध घी या तिल के तेल का दीपक जलाएँ।',
          '२. आवाहन एवं आसन: इष्ट देव का ध्यान कर पुष्प अर्पित करें।',
          '३. स्नान एवं वस्त्र: शुद्ध जल से अभिषेक कर रोली, चंदन व अक्षत लगाएँ।',
          '४. पुष्प, धूप एवं दीप: सुगंधित पुष्प, धूप और दीप अर्पित करें।',
          '५. नैवेद्य एवं आरती: फल या मिष्ठान का भोग लगाकर अंत में आरती करें और क्षमा प्रार्थना करें।',
        ],
        endNote: '॥ इति सरल पूजन विधि समाप्त ॥',
      },
    ],
  },
  {
    categorySlug: 'daily-prayers',
    title: 'प्रातः एवं सायं दैनिक प्रार्थना संग्रह',
    subtitle: 'श्रेणी: दैनिक प्रार्थना • दिन की मंगलमय शुरुआत',
    description: 'प्रातः करदर्शन, पृथ्वी वंदना, स्नान मंत्र एवं शयन प्रार्थना।',
    language: 'Hindi',
    accessType: AccessType.FREE,
    isFeatured: false,
    invocation: '॥ ॐ शान्तिः ॥',
    pages: [
      {
        sectionTitle: '॥ प्रातः स्मरण एवं प्रार्थना ॥',
        calloutTitle: '॥ करदर्शन मंत्र ॥',
        calloutLines: [
          'कराग्रे वसते लक्ष्मीः करमध्ये सरस्वती ।',
          'करमूले तु गोविन्दः प्रभाते करदर्शनम् ॥',
        ],
        verses: [
          '॥ पृथ्वी वंदना ॥',
          'समुद्रवसने देवि पर्वतस्तनमण्डले । विष्णुपत्नि नमस्तुभ्यं पादस्पर्शं क्षमस्व मे ॥',
          '',
          '॥ भोजन मंत्र ॥',
          'ॐ सह नाववतु । सह नौ भुनक्तु । सह वीर्यं करवावहै ।',
          'तेजस्वि नावधीतमस्तु मा विद्विषावहै ॥ ॐ शान्तिः शान्तिः शान्तिः ॥',
        ],
        endNote: '॥ इति दैनिक प्रार्थना संग्रह समाप्त ॥',
      },
    ],
  },
  {
    categorySlug: 'bhagavad-gita',
    title: 'श्रीमद्भगवद्गीता — कर्मयोग एवं सांख्ययोग सार',
    subtitle: 'श्रेणी: भगवद्गीता • प्रमुख श्लोक एवं सरल भावार्थ',
    description: 'अध्याय २ और अध्याय ३ के प्रमुख श्लोक, उनका अर्थ तथा व्यावहारिक जीवन संदेश।',
    language: 'Sanskrit',
    accessType: AccessType.PREMIUM,
    isFeatured: true,
    invocation: '॥ श्री कृष्णाय परमात्मने नमः ॥',
    pages: [
      {
        sectionTitle: '॥ श्रीमद्भगवद्गीता — चयनित श्लोक ॥',
        calloutTitle: '॥ अध्याय २, श्लोक ४७ ॥',
        calloutLines: [
          'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन ।',
          'मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि ॥',
        ],
        verses: [
          'अर्थ: तुम्हारा अधिकार केवल कर्म करने में है, उसके फल में कभी नहीं। तुम कर्मफल का हेतु मत बनो और तुम्हारी अकर्मण्यता में भी आसक्ति न हो।',
          '',
          '॥ अध्याय २, श्लोक ४८ ॥',
          'योगस्थः कुरु कर्माणि सङ्गं त्यक्त्वा धनञ्जय ।',
          'सिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते ॥',
          'अर्थ: हे अर्जुन! आसक्ति त्यागकर तथा सिद्धि और असिद्धि में समभाव रखकर कर्म करो; यही समत्व भाव योग कहलाता है।',
        ],
        endNote: '॥ ॐ तत्सदिति श्रीमद्भगवद्गीतासूपनिषत्सु ॥',
      },
    ],
  },
  {
    categorySlug: 'spiritual-books',
    title: 'संत दोहावली — तुलसी एवं कबीर अमृतवाणी',
    subtitle: 'श्रेणी: आध्यात्मिक पुस्तकें • जीवन और भक्ति के अनमोल दोहे',
    description: 'गोस्वामी तुलसीदास तथा संत कबीरदास के प्रमुख दोहे और उनका सार।',
    language: 'Hindi',
    accessType: AccessType.FREE,
    isFeatured: false,
    invocation: '॥ श्री सद्गुरुदेवाय नमः ॥',
    pages: [
      {
        sectionTitle: '॥ संत वाणी दोहावली ॥',
        calloutTitle: '॥ कबीर दोहा ॥',
        calloutLines: ['दुःख में सुमिरन सब करे, सुख में करे न कोय । जो सुख में सुमिरन करे, तो दुःख काहे को होय ॥'],
        verses: [
          'ऐसी वाणी बोलिए, मन का आपा खोय । औरन को शीतल करे, आपहुं शीतल होय ॥',
          '',
          '॥ तुलसी दोहा ॥',
          'तुलसी मीठे बचन ते, सुख उपजत चहुँ ओर । बसीकरन इक मंत्र है, परिहरू बचन कठोर ॥',
          'आवत ही हरषै नहीं, नैनन नहीं सनेह । तुलसी तहाँ न जाइये, कंचन बरसे मेह ॥',
        ],
        endNote: '॥ इति संत दोहावली समाप्त ॥',
      },
    ],
  },
  {
    categorySlug: 'other-devotional-books',
    title: 'संस्कृत सुभाषितानि एवं नीति संग्रह',
    subtitle: 'श्रेणी: अन्य भक्ति पुस्तकें • विद्या, विनम्रता और धर्म',
    description: 'भारतीय संस्कृति के प्रसिद्ध संस्कृत सुभाषित श्लोक एवं उनका हिंदी भावार्थ।',
    language: 'Sanskrit',
    accessType: AccessType.FREE,
    isFeatured: false,
    invocation: '॥ सत्यमेव जयते ॥',
    pages: [
      {
        sectionTitle: '॥ संस्कृत सुभाषितानि ॥',
        calloutTitle: '॥ विद्या महिमा ॥',
        calloutLines: ['विद्या ददाति विनयं विनयाद्याति पात्रताम् । पात्रत्वाद्धनमाप्नोति धनाद्धर्मं ततः सुखम् ॥'],
        verses: [
          'भावार्थ: विद्या विनम्रता देती है, विनम्रता से योग्यता आती है, योग्यता से धन प्राप्त होता है और धन से धर्म तथा सुख की प्राप्ति होती है।',
          '',
          'उद्यमेन हि सिध्यन्ति कार्याणि न मनोरथैः । न हि सुप्तस्य सिंहस्य प्रविशन्ति मुखे मृगाः ॥',
          'भावार्थ: कार्य परिश्रम से सिद्ध होते हैं, केवल इच्छा करने से नहीं।',
        ],
        endNote: '॥ इति संस्कृत सुभाषितानि समाप्त ॥',
      },
    ],
  },
];

async function main() {
  const admin = await prisma.user.findUnique({ where: { email: 'admin@bhaktiapp.local' } });
  if (!admin) throw new Error('Admin user not found. Run prisma:seed first.');

  // Soft-delete old placeholder sample docs so the library shows the crisp themed editions cleanly
  await prisma.devotionalDocument.updateMany({
    where: {
      title: {
        in: [
          'Om Jai Jagdish Hare & Ganesh Aarti',
          'Shri Hanuman Chalisa (Complete)',
          'Raghupati Raghav & Vaishnava Jana To',
          'Gayatri & Maha Mrityunjaya Mantra',
          'Shri Shiv Tandava Stotram',
          'Bhagavad Gita - Chapter 2 Essence',
          'Daily Morning & Evening Prayers',
        ],
      },
    },
    data: { deletedAt: new Date(), status: DocumentStatus.UNPUBLISHED },
  });

  for (let i = 0; i < BOOKS.length; i++) {
    const book = BOOKS[i];
    const category = await prisma.devotionalCategory.findUnique({
      where: { slug: book.categorySlug },
    });
    if (!category) continue;

    const html = buildBookHtml(book);
    const pdfBuf = renderHtmlToPdfBuffer(html, book.categorySlug);
    const saved = await saveFile('pdf', `${book.categorySlug}.pdf`, 'application/pdf', pdfBuf);

    await prisma.documentUpload.create({
      data: {
        userId: admin.id,
        storageKey: saved.storageKey,
        mimeType: saved.mimeType,
        fileSize: saved.sizeBytes,
        purpose: 'pdf',
      },
    });

    const existing = await prisma.devotionalDocument.findFirst({
      where: { categoryId: category.id, title: book.title, deletedAt: null },
    });

    if (existing) {
      await prisma.devotionalDocument.update({
        where: { id: existing.id },
        data: {
          pdfKey: saved.storageKey,
          fileSize: saved.sizeBytes,
          pageCount: book.pages.length,
          status: DocumentStatus.PUBLISHED,
          publishedAt: new Date(),
        },
      });
    } else {
      await prisma.devotionalDocument.create({
        data: {
          title: book.title,
          description: book.description,
          categoryId: category.id,
          language: book.language,
          pdfKey: saved.storageKey,
          fileSize: saved.sizeBytes,
          pageCount: book.pages.length,
          accessType: book.accessType,
          status: DocumentStatus.PUBLISHED,
          isFeatured: book.isFeatured,
          displayOrder: i + 1,
          uploadedById: admin.id,
          publishedAt: new Date(),
        },
      });
    }

    console.log(`Generated & published [${book.categorySlug}]: ${book.title} (${book.pages.length}p, ${saved.sizeBytes} bytes)`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
