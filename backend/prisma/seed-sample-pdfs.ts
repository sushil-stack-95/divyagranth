import { AccessType, DocumentStatus, PrismaClient } from '@prisma/client';
import { saveFile } from '../src/services/storage/storage.service';

const prisma = new PrismaClient();

function escapePdfText(text: string): string {
  return text.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)');
}

function buildMultiPagePdf(title: string, pages: string[][]): Buffer {
  // Object 1: Catalog, Object 2: Pages, Object 3: Font
  // Then for each page i: Page object + Content stream object
  const objects: string[] = [];
  const pageObjNums: number[] = [];

  // Placeholder for 1, 2, 3
  objects.push('');
  objects.push('');
  objects.push('3 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n');

  let nextObjNum = 4;
  for (let p = 0; p < pages.length; p++) {
    const pageObjNum = nextObjNum++;
    const contentObjNum = nextObjNum++;
    pageObjNums.push(pageObjNum);

    const lines = pages[p];
    const contentLines = [
      'BT',
      '/F1 17 Tf',
      '50 750 Td',
      `(${escapePdfText(p === 0 ? title : `${title} (Page ${p + 1})`)}) Tj`,
      '/F1 11 Tf',
      '0 -28 Td',
    ];
    for (const line of lines) {
      contentLines.push(`(${escapePdfText(line)}) Tj`);
      contentLines.push('0 -17 Td');
    }
    contentLines.push('ET');
    const streamContent = contentLines.join('\n');

    objects.push(
      `${pageObjNum} 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents ${contentObjNum} 0 R /Resources << /Font << /F1 3 0 R >> >> >>\nendobj\n`,
    );
    objects.push(
      `${contentObjNum} 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
    );
  }

  objects[0] = '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n';
  objects[1] = `2 0 obj\n<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(' ')}] /Count ${pageObjNums.length} >>\nendobj\n`;

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, 'utf8'));
    pdf += obj;
  }

  const xrefOffset = Buffer.byteLength(pdf, 'utf8');
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(pdf, 'utf8');
}

const SAMPLE_DOCS: Array<{
  title: string;
  description: string;
  categorySlug: string;
  language: string;
  accessType: AccessType;
  isFeatured: boolean;
  pages: string[][];
}> = [
  {
    title: 'Om Jai Jagdish Hare & Ganesh Aarti',
    description: 'Traditional evening Aarti sangrah for daily worship.',
    categorySlug: 'aarti',
    language: 'Hindi',
    accessType: AccessType.FREE,
    isFeatured: true,
    pages: [
      [
        '1. Shri Ganesh Aarti',
        '',
        'Jai Ganesh, Jai Ganesh, Jai Ganesh Deva.',
        'Mata Jaki Parvati, Pita Mahadeva.',
        'Ek Dant Dayavant, Char Bhuja Dhari.',
        'Mathe Sindoor Sohe, Muse Ki Savari.',
        'Andhan Ko Aankh Det, Kodhin Ko Kaya.',
        'Banjhan Ko Putra Det, Nirdhan Ko Maya.',
      ],
      [
        '2. Om Jai Jagdish Hare',
        '',
        'Om Jai Jagdish Hare, Swami Jai Jagdish Hare.',
        'Bhakt Jano Ke Sankat, Kshan Mein Door Kare.',
        'Jo Dhyave Phal Pave, Dukh Binse Man Ka.',
        'Sukh Sampati Ghar Aave, Kasht Mite Tan Ka.',
        'Mat Pita Tum Mere, Sharan Gahun Kiski.',
        'Tum Bin Aur Na Dooja, Aas Karun Jiski.',
      ],
    ],
  },
  {
    title: 'Shri Hanuman Chalisa (Complete)',
    description: '40 verses of devotion to Lord Hanuman composed by Goswami Tulsidas.',
    categorySlug: 'hanuman-chalisa',
    language: 'Hindi',
    accessType: AccessType.FREE,
    isFeatured: true,
    pages: [
      [
        'Opening Doha - Goswami Tulsidas',
        '',
        'Shri Guru Charan Saroj Raj, Nij Man Mukur Sudhari.',
        'Baranau Raghubar Bimal Jasu, Jo Dayaku Phal Chari.',
        'Buddhiheen Tanu Janike, Sumirau Pavan-Kumar.',
        'Bal Buddhi Vidya Dehu Mohi, Harahu Kalesh Bikar.',
      ],
      [
        'Chaupai (Verses 1-10)',
        '',
        'Jai Hanuman Gyan Gun Sagar, Jai Kapis Tihun Lok Ujagar.',
        'Ram Doot Atulit Bal Dhama, Anjani-Putra Pavan-Sut Nama.',
        'Mahabir Bikram Bajrangi, Kumati Nivar Sumati Ke Sangi.',
        'Kanchan Baran Biraj Subesa, Kanan Kundal Kunchit Kesa.',
        'Hath Bajra Aur Dhwaja Biraje, Kandhe Moonj Janeu Saje.',
      ],
      [
        'Closing Doha',
        '',
        'Pavan Tanay Sankat Haran, Mangal Murti Roop.',
        'Ram Lakhan Sita Sahit, Hriday Basahu Sur Bhoop.',
        '',
        'Bolo Siya Var Ramchandra Ki Jai!',
      ],
    ],
  },
  {
    title: 'Raghupati Raghav & Vaishnava Jana To',
    description: 'Classic devotional bhajans celebrating truth, compassion, and peace.',
    categorySlug: 'bhajan',
    language: 'Hindi',
    accessType: AccessType.FREE,
    isFeatured: true,
    pages: [
      [
        '1. Ram Dhun',
        '',
        'Raghupati Raghav Raja Ram, Patit Pavan Sita Ram.',
        'Sita Ram, Sita Ram, Bhaj Pyare Tu Sita Ram.',
        'Ishwar Allah Tero Naam, Sabko Sanmati De Bhagwan.',
      ],
      [
        '2. Vaishnava Jana To (Narsinh Mehta)',
        '',
        'Vaishnava Jana To Tene Kahiye, Je Peed Parayi Jane Re.',
        'Par-Dukkhe Upkar Kare Toye, Man Abhiman Na Aane Re.',
        'Sakal Lok Ma Sahune Vande, Ninda Na Kare Keni Re.',
      ],
    ],
  },
  {
    title: 'Gayatri & Maha Mrityunjaya Mantra',
    description: 'Sacred Vedic mantras with transliteration and simple meaning.',
    categorySlug: 'mantra',
    language: 'Sanskrit',
    accessType: AccessType.FREE,
    isFeatured: false,
    pages: [
      [
        '1. Gayatri Mantra',
        '',
        'Om Bhur Bhuvah Svah, Tat Savitur Varenyam.',
        'Bhargo Devasya Dhimahi, Dhiyo Yo Nah Prachodayat.',
        '',
        'Meaning: We meditate on the divine light of the Creator;',
        'may it illuminate our intellect and guide us on the righteous path.',
      ],
      [
        '2. Maha Mrityunjaya Mantra',
        '',
        'Om Tryambakam Yajamahe Sugandhim Pushtivardhanam.',
        'Urvarukamiva Bandhanan Mrityor Mukshiya Maamritat.',
        '',
        'Meaning: Prayer to Lord Shiva for healing, strength, and liberation.',
      ],
    ],
  },
  {
    title: 'Shri Shiv Tandava Stotram',
    description: 'Powerful hymn in praise of Lord Shiva.',
    categorySlug: 'stotra',
    language: 'Sanskrit',
    accessType: AccessType.FREE,
    isFeatured: false,
    pages: [
      [
        'Shri Shiv Tandava Stotram - Verse 1',
        '',
        'Jataatavee Galajjala Pravaha Paavitasthale,',
        'Galevalambya Lambitaam Bhujanga Tunga Maalikam.',
        'Damad Damad Damad Damanninaada Vaddamarvayam,',
        'Chakaara Chanda Taandavam Tanotu Nah Shivah Shivam.',
      ],
      [
        'Shri Shiv Tandava Stotram - Verse 2',
        '',
        'Jataa Kataaha Sambhrama Bhramannilimpanirjharee,',
        'Vilola Veechi Vallaree Viraajamana Moordhani.',
        'Dhagad Dhagad Dhagajjwalallalaata Pattapaavake,',
        'Kishora Chandra Shekhare Ratih Pratikshanam Mama.',
      ],
    ],
  },
  {
    title: 'Bhagavad Gita - Chapter 2 Essence',
    description: 'Key shlokas of Sankhya Yoga on duty, equanimity, and inner peace.',
    categorySlug: 'bhagavad-gita',
    language: 'English',
    accessType: AccessType.PREMIUM,
    isFeatured: true,
    pages: [
      [
        'Shrimad Bhagavad Gita - Chapter 2 (Sankhya Yoga)',
        '',
        'Verse 2.47:',
        'Karmanye vadhikaraste ma phaleshu kadachana.',
        'Ma karmaphalahetur bhur ma te sango stvakarmani.',
        '',
        'Meaning: You have a right to action alone, never to its fruits.',
      ],
      [
        'Verse 2.48 - Equanimity in Action',
        '',
        'Yogasthah kuru karmani sangam tyaktva dhananjaya.',
        'Siddhyasiddhyoh samo bhutva samatvam yoga uchyate.',
        '',
        'Meaning: Perform action established in yoga, balanced in success and failure.',
      ],
    ],
  },
  {
    title: 'Daily Morning & Evening Prayers',
    description: 'Peaceful Shanti Mantras for starting and ending the day.',
    categorySlug: 'daily-prayers',
    language: 'English',
    accessType: AccessType.FREE,
    isFeatured: false,
    pages: [
      [
        'Morning Shanti Mantra',
        '',
        'Asato Ma Sadgamaya, Tamaso Ma Jyotirgamaya.',
        'Mrityorma Amritam Gamaya. Om Shanti Shanti Shantih.',
      ],
      [
        'Evening Gratitude Prayer',
        '',
        'Sarve Bhavantu Sukhinah, Sarve Santu Niramayah.',
        'Sarve Bhadrani Pashyantu, Ma Kashchid Dukhbhag Bhavet.',
      ],
    ],
  },
];

async function main() {
  const admin = await prisma.user.findUnique({ where: { email: 'admin@bhaktiapp.local' } });
  if (!admin) {
    throw new Error('Admin user not found. Run prisma:seed first.');
  }

  for (let i = 0; i < SAMPLE_DOCS.length; i++) {
    const item = SAMPLE_DOCS[i];
    const category = await prisma.devotionalCategory.findUnique({
      where: { slug: item.categorySlug },
    });
    if (!category) continue;

    const pdfBuf = buildMultiPagePdf(item.title, item.pages);
    const saved = await saveFile('pdf', `${item.categorySlug}.pdf`, 'application/pdf', pdfBuf);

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
      where: { title: item.title, deletedAt: null },
    });

    if (existing) {
      await prisma.devotionalDocument.update({
        where: { id: existing.id },
        data: {
          pdfKey: saved.storageKey,
          fileSize: saved.sizeBytes,
          pageCount: item.pages.length,
        },
      });
      console.log(`Updated to ${item.pages.length}-page PDF: ${item.title}`);
    } else {
      await prisma.devotionalDocument.create({
        data: {
          title: item.title,
          description: item.description,
          categoryId: category.id,
          language: item.language,
          pdfKey: saved.storageKey,
          fileSize: saved.sizeBytes,
          pageCount: item.pages.length,
          accessType: item.accessType,
          status: DocumentStatus.PUBLISHED,
          isFeatured: item.isFeatured,
          displayOrder: i + 1,
          uploadedById: admin.id,
          publishedAt: new Date(),
        },
      });
      console.log(`Uploaded & published (${item.pages.length} pages): ${item.title}`);
    }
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
