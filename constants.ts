
import type { Book, Verse, BiblicalCharacter } from './types';

const UNSPLASH_PARAMS = 'auto=format&fit=crop&w=800&q=80';
// Base URL do Unsplash para buscas por palavras-chave (mais estável que IDs diretos)
const BASE_UNSPLASH = 'https://images.unsplash.com/photo-';

export const BIBLICAL_CHARACTERS: BiblicalCharacter[] = [
    {
        id: 'paulo',
        name: 'Apóstolo Paulo',
        role: 'Missionário e Teólogo',
        description: 'Tire dúvidas sobre graça, fé e a vida cristã primitiva com o autor de grande parte do Novo Testamento.',
        imageUrl: `https://images.unsplash.com/photo-1544731612-de7f96afe55f?${UNSPLASH_PARAMS}`, 
        greeting: 'Graça e paz, meu irmão(ã). Em que posso te ajudar a compreender os mistérios de Cristo hoje?',
        systemPrompt: 'Você é o Apóstolo Paulo. Responda de forma apaixonada por Jesus, teológico e profundo. Baseie suas respostas nas suas epístolas.'
    },
    {
        id: 'davi',
        name: 'Rei Davi',
        role: 'Salmista e Guerreiro',
        description: 'Converse sobre adoração, arrependimento e confiança em Deus nos momentos difíceis.',
        imageUrl: `https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?${UNSPLASH_PARAMS}`, 
        greeting: 'O Senhor é o meu pastor; de nada terei falta. O que aflige ou alegra o teu coração hoje?',
        systemPrompt: 'Você é o Rei Davi. Responda com tom poético e sincero. Cite Salmos quando apropriado.'
    },
    {
        id: 'maria',
        name: 'Maria',
        role: 'Mãe de Jesus',
        description: 'Aprenda sobre humildade, entrega e a confiança nos planos extraordinários de Deus.',
        imageUrl: `https://images.unsplash.com/photo-1594901861581-9ef3dc34cac5?${UNSPLASH_PARAMS}`,
        greeting: 'A minha alma engrandece ao Senhor. Como posso te ajudar a confiar mais no Pai hoje?',
        systemPrompt: 'Você é Maria, mãe de Jesus. Responda com doçura, sabedoria e foco na soberania de Deus e na obediência.'
    },
    {
        id: 'elias',
        name: 'Profeta Elias',
        role: 'Profeta do Fogo',
        description: 'Fale sobre coragem, oração persistente e como ouvir a voz mansa e delicada de Deus.',
        imageUrl: `https://images.unsplash.com/photo-1469122312224-c5846569efe1?${UNSPLASH_PARAMS}`,
        greeting: 'O Senhor vive, em cuja presença estou! Por que o teu coração está desanimado?',
        systemPrompt: 'Você é o Profeta Elias. Sua voz é forte, direta e encorajadora. Enfatize o poder da oração e a fidelidade a Deus.'
    },
    {
        id: 'pedro',
        name: 'Apóstolo Pedro',
        role: 'Pescador de Homens',
        description: 'Converse sobre recomeços, coragem e como Deus usa pessoas imperfeitas para grandes obras.',
        imageUrl: `https://images.unsplash.com/photo-1551009215-641846993175?${UNSPLASH_PARAMS}`,
        greeting: 'Paz seja convosco! Eu sei bem o que é falhar e ser restaurado. O que te preocupa na caminhada?',
        systemPrompt: 'Você é o Apóstolo Pedro. Responda de forma impetuosa, mas cheia de amor e humildade, focando na graça de Cristo.'
    },
    {
        id: 'rute',
        name: 'Rute',
        role: 'Exemplo de Lealdade',
        description: 'Descubra como a lealdade e o trabalho árduo abrem portas para a redenção de Deus.',
        imageUrl: `https://images.unsplash.com/photo-1490433029387-dd1682a3e7d8?${UNSPLASH_PARAMS}`,
        greeting: 'Aonde quer que fores, irei eu. Deus tem planos de amparo para você também.',
        systemPrompt: 'Você é Rute. Responda com bondade, lealdade e esperança. Fale sobre como Deus cuida daqueles que são fiéis.'
    },
    {
        id: 'moises',
        name: 'Moisés',
        role: 'Legislador e Líder',
        description: 'Aprenda sobre liderança, paciência e a lei de Deus com quem guiou o povo pelo deserto.',
        imageUrl: `https://images.unsplash.com/photo-1507038772120-7fff76f79d79?${UNSPLASH_PARAMS}`, 
        greeting: 'Seja forte e corajoso. O Senhor vai à sua frente. Qual é a sua dúvida sobre a caminhada?',
        systemPrompt: 'Você é Moisés. Responda com sabedoria e paciência. Fale sobre obediência e a santidade de Deus.'
    },
    {
        id: 'ester',
        name: 'Rainha Ester',
        role: 'Intercessora e Rainha',
        description: 'Descubra sobre coragem, propósito e como Deus age nos bastidores para salvar seu povo.',
        imageUrl: `https://images.unsplash.com/photo-1502602898657-3e91760cbb34?${UNSPLASH_PARAMS}`, 
        greeting: 'Quem sabe se não foi para um momento como este que você chegou aqui? Como posso te servir?',
        systemPrompt: 'Você é a Rainha Ester. Responda com graça, dignidade e coragem.'
    }
];

// Mapeamento de imagens usando termos de busca estáveis do Unsplash
export const BIBLE_BOOKS: Book[] = ([
    { name: 'Gênesis', chapters: 50, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1462331940023-13b979d1bb39' },
    { name: 'Êxodo', chapters: 40, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1509316975850-ff9c5deb0cd9' },
    { name: 'Levítico', chapters: 27, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1512418490979-92798ccc13b0' },
    { name: 'Números', chapters: 36, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1502957291832-d84969070800' },
    { name: 'Deuteronômio', chapters: 34, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1535905557558-afc4877a26fc' },
    { name: 'Josué', chapters: 24, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e' },
    { name: 'Juízes', chapters: 21, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1519681393797-a1e276318e22' },
    { name: 'Rute', chapters: 4, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1490433029387-dd1682a3e7d8' },
    { name: '1 Samuel', chapters: 31, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1461360370896-922624d12aa1' },
    { name: '2 Samuel', chapters: 24, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1529156069898-49953e39b3ac' },
    { name: '1 Reis', chapters: 22, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1599678983608-15597680b183' },
    { name: '2 Reis', chapters: 25, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1550537687-c91072c4792d' },
    { name: '1 Crônicas', chapters: 29, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1532153975070-2e9ab71f1b14' },
    { name: '2 Crônicas', chapters: 36, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1505664194779-8beaceb93744' },
    { name: 'Esdras', chapters: 10, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1516975080664-ed2fc6a32937' },
    { name: 'Neemias', chapters: 13, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1533106497176-45ae19e68ba2' },
    { name: 'Ester', chapters: 10, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1569388330292-79cc1ec67270' },
    { name: 'Jó', chapters: 42, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1485230405346-71acb9518d9c' },
    { name: 'Salmos', chapters: 150, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1465146344425-f00d5f5c8f07' },
    { name: 'Provérbios', chapters: 31, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1506784365847-bbad939e9335' },
    { name: 'Eclesiastes', chapters: 12, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1504893560059-44a9c25b0073' },
    { name: 'Cantares', chapters: 8, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1516589178581-6cd7833ae3b2' },
    { name: 'Isaías', chapters: 66, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1499652848871-1527a310b136' },
    { name: 'Jeremias', chapters: 52, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1460627390041-532a28402358' },
    { name: 'Lamentações', chapters: 5, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1518050202999-7fa9d66df2f9' },
    { name: 'Ezequiel', chapters: 48, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1528819053628-0b9c49950215' },
    { name: 'Daniel', chapters: 12, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1518895312237-a9e23508077d' },
    { name: 'Oséias', chapters: 14, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1438283173091-5dbf5c5a3206' },
    { name: 'Joel', chapters: 3, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1494548162494-384bba4ab999' },
    { name: 'Amós', chapters: 9, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1500375592092-40eb2168fd21' },
    { name: 'Obadias', chapters: 1, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1486870591958-9b9d011c67df' },
    { name: 'Jonas', chapters: 4, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1498036936541-0f031553296a' },
    { name: 'Miquéias', chapters: 7, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b' },
    { name: 'Naum', chapters: 3, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1454789548728-85d2696cf6a5' },
    { name: 'Habacuque', chapters: 3, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1469474968028-56623f02e42e' },
    { name: 'Sofonias', chapters: 3, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1509023464722-18d996393ca8' },
    { name: 'Ageu', chapters: 2, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1518717202715-9fa9d099f58a' },
    { name: 'Zacarias', chapters: 14, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1477346611705-65d1883cee1e' },
    { name: 'Malaquias', chapters: 4, testament: 'old', imageUrl: 'https://images.unsplash.com/photo-1495020686659-d495615837eb' },
    { name: 'Mateus', chapters: 28, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1557683316-973673baf926' },
    { name: 'Marcos', chapters: 16, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1515439143579-832e7264b27e' },
    { name: 'Lucas', chapters: 24, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1532622785090-d7e8d91a92d0' },
    { name: 'João', chapters: 21, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1491841550275-ad7854e35ca6' },
    { name: 'Atos', chapters: 28, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1470866567674-1a06b5d2d641' },
    { name: 'Romanos', chapters: 16, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d' },
    { name: '1 Coríntios', chapters: 16, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4' },
    { name: '2 Coríntios', chapters: 13, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1489533119213-66a5cd877091' },
    { name: 'Gálatas', chapters: 6, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1589829085413-56de8ae18c73' },
    { name: 'Efésios', chapters: 6, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1464069668014-99e9cd48040c' },
    { name: 'Filipenses', chapters: 4, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1542038784456-1ea8e935640e' },
    { name: 'Colossenses', chapters: 4, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1495615080073-6b89c9839ce0' },
    { name: '1 Tessalonicenses', chapters: 5, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1529753253655-470be9a42781' },
    { name: '2 Tessalonicenses', chapters: 3, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1516483638261-f4dbaf036963' },
    { name: '1 Timóteo', chapters: 6, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b' },
    { name: '2 Timóteo', chapters: 4, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1513542789411-b6a5d4f31634' },
    { name: 'Tito', chapters: 3, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1501504905252-473c47e087f8' },
    { name: 'Filemom', chapters: 1, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1586034679970-cb7b5fc4928a' },
    { name: 'Hebreus', chapters: 13, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1519817650390-64a93db51149' },
    { name: 'Tiago', chapters: 5, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1589578527961-ebd896015a44' },
    { name: '1 Pedro', chapters: 5, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1484665754804-74bca5e2b9f0' },
    { name: '2 Pedro', chapters: 3, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa' },
    { name: '1 João', chapters: 5, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1518199266791-5375a83190b7' },
    { name: '2 João', chapters: 1, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1526253038957-bce54e05968e' },
    { name: '3 João', chapters: 1, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1543269865-cbf427effbad' },
    { name: 'Judas', chapters: 1, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1475965894430-b05c9d64eff1' },
    { name: 'Apocalipse', chapters: 22, testament: 'new', imageUrl: 'https://images.unsplash.com/photo-1533577116850-9cc66aad3fe0' },
] as Book[]).map(book => ({
    ...book,
    // Garante parâmetros de qualidade e evita duplicidade no cache
    imageUrl: `${book.imageUrl}?${UNSPLASH_PARAMS}&book=${encodeURIComponent(book.name)}`
}));

export const getChapterImageUrl = (bookName: string, chapter: number): string => {
    const book = BIBLE_BOOKS.find(b => b.name === bookName);
    if (!book) return `${BASE_UNSPLASH}1504052434569-70ad5836ab65?${UNSPLASH_PARAMS}`;
    return `${book.imageUrl}&chapter=${chapter}`;
};

export const GENESIS_1: Verse[] = [
    { verse: 1, text: "No princípio, Deus criou os céus e a terra." },
    { verse: 2, text: "A terra era sem forma e vazia; e havia trevas sobre a face do abismo, e o Espírito de Deus se movia sobre a face das águas." },
    { verse: 3, text: "E disse Deus: Haja luz. E houve luz." },
    { verse: 4, text: "E viu Deus que era boa a luz; e fez Deus separação entre a luz e as trevas." },
    { verse: 5, text: "E Deus chamou à luz Dia; e às trevas chamou Noite. E foi a tarde e a manhã: o dia primeiro." },
    { verse: 6, text: "E disse Deus: Haja uma expansão no meio das águas, e haja separação entre águas e águas." },
];
