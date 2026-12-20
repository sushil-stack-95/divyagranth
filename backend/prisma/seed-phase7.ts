import { PrismaClient } from '@prisma/client';
import { synthesizeDevotionalSpeech } from '../src/modules/tts/tts.service';
import { saveFile } from '../src/services/storage/storage.service';

const prisma = new PrismaClient();

async function main() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  await prisma.dailyShloka.upsert({
    where: { displayDate: today },
    update: {},
    create: {
      displayDate: today,
      sanskritText: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन। मा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
      transliteration: 'Karmanye vadhikaraste ma phaleshu kadachana.',
      meaningEn: 'You have a right to perform your prescribed duties, but you are not entitled to the fruits of your actions.',
      meaningHi: 'तुम्हारा अधिकार केवल कर्म करने में है, उसके फल में कभी नहीं। इसलिए फल की चिंता छोड़कर निष्काम भाव से कर्म करो।',
      source: 'Shrimad Bhagavad Gita 2.47',
    },
  });

  const existingThought = await prisma.devotionalContent.findFirst({ where: { type: 'THOUGHT' } });
  if (!existingThought) {
    await prisma.devotionalContent.create({
      data: {
        type: 'THOUGHT',
        title: 'आज का भक्ति विचार',
        body: 'प्रतिदिन १० मिनट शांत मन से भगवद्गीता या हनुमान चालीसा का पाठ करने से मन में धैर्य, स्पष्टता और सकारात्मक ऊर्जा आती है।',
        language: 'Hindi',
        publishDate: today,
        isPublished: true,
      },
    });
  }

  const existingFestival = await prisma.festival.findFirst();
  if (!existingFestival) {
    const nextWeek = new Date(today.getTime() + 5 * 86400000);
    const nextMonth = new Date(today.getTime() + 14 * 86400000);
    await prisma.festival.createMany({
      data: [
        {
          name: 'एकादशी व्रत एवं श्रीहरि पूजन',
          description: 'भगवान विष्णु की आराधना, तुलसी अर्पण और गीता पाठ का पावन दिवस।',
          festivalDate: nextWeek,
          poojaVidhi: 'प्रातः स्नान कर पीले पुष्प, तुलसी दल और पंचामृत अर्पित करें।',
          isActive: true,
        },
        {
          name: 'प्रदोष व्रत एवं शिव आराधना',
          description: 'संध्या काल में भगवान शिव का अभिषेक एवं शिव ताण्डव स्तोत्र पाठ।',
          festivalDate: nextMonth,
          poojaVidhi: 'बेलपत्र, जल और धूप-दीप से प्रदोष काल में पूजन करें।',
          isActive: true,
        },
      ],
    });
  }

  const upcoming2027Festivals = [
    {
      name: 'मकर संक्रांति एवं सूर्य उपासना',
      description: 'सूर्य देव के उत्तरायण होने का पावन पर्व, तिल-गुड़ दान और पवित्र स्नान।',
      festivalDate: new Date('2027-01-14T00:00:00.000Z'),
      poojaVidhi: 'प्रातः सूर्य को अर्घ्य दें, आदित्य हृदय स्तोत्र का पाठ और तिल का दान करें।',
    },
    {
      name: 'बसंत पंचमी एवं सरस्वती पूजन',
      description: 'विद्या, बुद्धि और संगीत की देवी माँ सरस्वती के प्राकट्य का पावन दिवस।',
      festivalDate: new Date('2027-02-11T00:00:00.000Z'),
      poojaVidhi: 'पीले वस्त्र धारण कर माँ सरस्वती को पीले पुष्प अर्पित करें और वंदना करें।',
    },
    {
      name: 'महाशिवरात्रि व्रत एवं रात्रि जागरण',
      description: 'भगवान शिव और माता पार्वती के पावन विवाह एवं आराधना की महा रात्रि।',
      festivalDate: new Date('2027-03-06T00:00:00.000Z'),
      poojaVidhi: 'शिवलिंग पर गंगाजल, दूध, बेलपत्र अर्पित करें और ॐ नमः शिवाय का जप करें।',
    },
    {
      name: 'होलिका दहन एवं रंगोत्सव (होली)',
      description: 'असत्य पर सत्य की विजय और प्रह्लाद की अटल भक्ति का पावन पर्व।',
      festivalDate: new Date('2027-03-22T00:00:00.000Z'),
      poojaVidhi: 'संध्या काल में होलिका पूजन कर परिवार के कल्याण की प्रार्थना करें।',
    },
    {
      name: 'चैत्र नवरात्रि एवं हिन्दू नववर्ष',
      description: 'माँ दुर्गा के नौ रूपों की आराधना एवं विक्रम संवत नववर्ष का शुभारंभ।',
      festivalDate: new Date('2027-04-07T00:00:00.000Z'),
      poojaVidhi: 'कलश स्थापना कर दुर्गा सप्तशती और देवी आरती का पाठ करें।',
    },
    {
      name: 'श्री राम नवमी महापर्व',
      description: 'मर्यादा पुरुषोत्तम भगवान श्रीराम के पावन जन्मोत्सव का महापर्व।',
      festivalDate: new Date('2027-04-15T00:00:00.000Z'),
      poojaVidhi: 'मध्याह्न में श्रीराम स्तुति, रामायण पाठ और तुलसी अर्पण करें।',
    },
    {
      name: 'श्री हनुमान जन्मोत्सव',
      description: 'संकटमोचन श्री हनुमान जी के प्राकट्य दिवस पर सुंदरकांड और चालीसा पाठ।',
      festivalDate: new Date('2027-04-21T00:00:00.000Z'),
      poojaVidhi: 'सिंदूर, चमेली का तेल अर्पित कर श्री हनुमान चालीसा का पाठ करें।',
    },
    {
      name: 'अक्षय तृतीया एवं परशुराम जयंती',
      description: 'अक्षय पुण्य देने वाला स्वयंसिद्ध मुहूर्त और दान-पुण्य का पावन दिवस।',
      festivalDate: new Date('2027-05-09T00:00:00.000Z'),
      poojaVidhi: 'भगवान विष्णु और माँ लक्ष्मी का पूजन कर जल एवं अन्न का दान करें।',
    },
    {
      name: 'गुरु पूर्णिमा एवं व्यास पूजन',
      description: 'महर्षि वेदव्यास जयंती और सद्गुरु के प्रति कृतज्ञता व्यक्त करने का दिवस।',
      festivalDate: new Date('2027-07-18T00:00:00.000Z'),
      poojaVidhi: 'गुरु मंत्र का स्मरण करें और गुरु स्तोत्र का पाठ करें।',
    },
    {
      name: 'श्री कृष्ण जन्माष्टमी',
      description: 'भगवान श्रीकृष्ण के पावन जन्मोत्सव एवं भक्ति जागरण का महापर्व।',
      festivalDate: new Date('2027-08-25T00:00:00.000Z'),
      poojaVidhi: 'मध्यरात्रि में बाल गोपाल का पंचामृत अभिषेक और भगवद्गीता पाठ करें।',
    },
    {
      name: 'श्री गणेश चतुर्थी महापर्व',
      description: 'विघ्नहर्ता भगवान श्री गणेश के आगमन एवं पूजन का पावन उत्सव।',
      festivalDate: new Date('2027-09-04T00:00:00.000Z'),
      poojaVidhi: 'दूर्वा, मोदक अर्पित कर श्री गणेश आरती एवं संकटनाशन स्तोत्र पढ़ें।',
    },
    {
      name: 'शारदीय नवरात्रि एवं विजयादशमी',
      description: 'शक्ति उपासना के नौ पावन दिवस और धर्म की विजय का महापर्व।',
      festivalDate: new Date('2027-10-01T00:00:00.000Z'),
      poojaVidhi: 'प्रातः-सायं माँ अम्बे की आरती और देवी कवच का पाठ करें।',
    },
    {
      name: 'दीपावली एवं श्री महालक्ष्मी पूजन',
      description: 'अंधकार पर प्रकाश की विजय और सुख-समृद्धि का महापर्व।',
      festivalDate: new Date('2027-10-29T00:00:00.000Z'),
      poojaVidhi: 'प्रदोष काल में श्री गणेश, माँ लक्ष्मी एवं कुबेर जी का विधिवत पूजन करें।',
    },
    {
      name: 'गीता जयंती एवं मोक्षदा एकादशी',
      description: 'श्रीमद्भगवद्गीता के दिव्य उपदेश के प्राकट्य का पावन दिवस।',
      festivalDate: new Date('2027-12-10T00:00:00.000Z'),
      poojaVidhi: 'श्रीमद्भगवद्गीता के प्रमुख अध्यायों का पाठ और श्रीहरि संकीर्तन करें।',
    },
  ];

  for (const fest of upcoming2027Festivals) {
    const exists = await prisma.festival.findFirst({ where: { name: fest.name } });
    if (!exists) {
      await prisma.festival.create({
        data: { ...fest, isActive: true },
      });
    }
  }

  const existingTracks = await prisma.bhajan.count();
  if (existingTracks === 0) {
    const tracks = [
      {
        title: 'श्री गणेश वंदना एवं आरती',
        artist: 'मधुर (Satsang Audio)',
        category: 'Aarti',
        language: 'Hindi',
        preset: 'satsang_male' as const,
        script:
          'वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ। निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा। जय गणेश जय गणेश जय गणेश देवा। माता जाकी पार्वती पिता महादेवा।',
      },
      {
        title: 'ॐ जय जगदीश हरे (पावन आरती)',
        artist: 'स्वरा (Satsang Audio)',
        category: 'Aarti',
        language: 'Hindi',
        preset: 'satsang_female' as const,
        script:
          'ॐ जय जगदीश हरे, स्वामी जय जगदीश हरे। भक्त जनों के संकट, क्षण में दूर करे। जो ध्यावै फल पावै, दुख बिनसे मन का। सुख संपति घर आवै, कष्ट मिटे तन का।',
      },
      {
        title: 'श्री राम धुन — रघुपति राघव राजा राम',
        artist: 'मधुर (Satsang Audio)',
        category: 'Bhajan',
        language: 'Hindi',
        preset: 'satsang_male' as const,
        script:
          'रघुपति राघव राजा राम, पतित पावन सीता राम। सीता राम, सीता राम, भज प्यारे तू सीता राम। ईश्वर अल्लाह तेरो नाम, सबको सन्मति दे भगवान।',
      },
      {
        title: 'गायत्री महामंत्र (१०८ जप परिचय)',
        artist: 'स्वरा (Satsang Audio)',
        category: 'Mantra',
        language: 'Sanskrit',
        preset: 'satsang_female' as const,
        script:
          'ॐ भूर्भुवः स्वः तत्सवितुर्वरेण्यं। भर्गो देवस्य धीमहि धियो यो नः प्रचोदयात्। ॐ शान्तिः शान्तिः शान्तिः।',
      },
    ];

    const createdIds: string[] = [];
    for (const tr of tracks) {
      const mp3Buf = await synthesizeDevotionalSpeech(tr.script, tr.preset);
      const saved = await saveFile('audio', `${tr.category.toLowerCase()}.mp3`, 'audio/mpeg', mp3Buf);
      const created = await prisma.bhajan.create({
        data: {
          title: tr.title,
          artist: tr.artist,
          category: tr.category,
          language: tr.language,
          audioKey: saved.storageKey,
          durationSec: Math.max(12, Math.round(mp3Buf.length / 6000)),
          isPremium: false,
          isPublished: true,
        },
      });
      createdIds.push(created.id);
    }

    const playlist = await prisma.playlist.create({
      data: { name: 'प्रातःकालीन संध्या वंदना', isSystem: true },
    });
    for (let i = 0; i < createdIds.length; i++) {
      await prisma.playlistItem.create({
        data: { playlistId: playlist.id, bhajanId: createdIds[i], sortOrder: i + 1 },
      });
    }
  }

  console.log('Phase 7 Daily Content, Festivals & Bhajan Audio seeded.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
