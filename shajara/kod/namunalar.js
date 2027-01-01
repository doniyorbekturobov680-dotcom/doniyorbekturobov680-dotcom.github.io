/* Namuna shajaralar. Manbalar: _shajara/MANBALAR.md
 * Har qator: [kalit, ism, jins, tugʻilgan, vafot, ota, ona, juft, joy, izoh, rasm]
 * Rasmlar: talaba.me/tarix portretlari (T) va shu loyiha uchun Google Flow'da chizilganlari (F). Hammasi tasavvur. */
import { tozala } from './model.js';
const T = '../../img/tarix/', F = '../../img/shajara/';

const TEMURIYLAR = [
  ['taragay', 'Amir Taragʻay', 'e', '', '1360', '', '', ['takina'], 'Kesh (Shahrisabz)', 'Barlos urugʻi beklaridan, Amir Temurning otasi.'],
  ['takina', 'Takina xotun', 'a', '', '', '', '', [], '', 'Amir Temurning onasi.'],
  ['temur', 'Amir Temur', 'e', '1336', '1405', 'taragay', 'takina', ['saroy'], 'Samarqand', '1370-yilda Movarounnahrda hokimiyatni qoʻlga olib, Samarqandni poytaxt qilgan. Goʻri Amir maqbarasiga dafn etilgan.', T + '07-temur-yuz.webp'],
  ['saroy', 'Saroymulkxonim', 'a', '', '', '', '', [], 'Samarqand', 'Amir Temurning bosh xotini. Xalq orasida Bibixonim nomi bilan mashhur.', F + 'saroymulk.webp'],
  ['jahongir', 'Jahongir Mirzo', 'e', '1356', '1376', 'temur', '', [], '', 'Yosh vafot etgan. Uning oʻgʻillarini Temur oʻziga valiahd qilgan.', F + 'jahongir.webp'],
  ['umarshayx', 'Umarshayx Mirzo', 'e', '1356', '1394', 'temur', '', [], 'Fargʻona, keyin Fors', 'Fargʻona va Forsni boshqargan. Husayn Boyqaro uning avlodidan.', F + 'umarshayx.webp'],
  ['mironshoh', 'Mironshoh Mirzo', 'e', '1366', '1408', 'temur', '', [], 'Xuroson, Ozarbayjon', 'Bobur va Boburiylar sulolasi uning avlodidan.', F + 'mironshoh.webp'],
  ['shohrux', 'Shohrux Mirzo', 'e', '1377', '1447', 'temur', '', ['gavharshod'], 'Hirot', 'Poytaxtni Hirotga koʻchirgan. Uning davrida ilm va kitobat sanʼati gullagan.', F + 'shohrux.webp'],
  ['ogabegi', 'Ogʻo Begi', 'a', '', '', 'temur', '', [], '', 'Jahongir Mirzoning singlisi.'],
  ['gavharshod', 'Gavharshod begim', 'a', '', '1457', '', '', [], 'Hirot, Mashhad', 'Hirot va Mashhadda masjid va madrasalar qurdirgan.', F + 'gavharshod.webp'],
  ['msulton', 'Muhammad Sulton', 'e', '1375', '1403', 'jahongir', '', [], 'Samarqand', 'Temurning valiahdi. Goʻri Amir majmuasi dastlab u qurdirgan madrasa va xonaqoh oʻrnida paydo boʻlgan.'],
  ['pirmuh', 'Pirmuhammad', 'e', '1374', '1407', 'jahongir', '', [], 'Kobul, Qandahor', 'Muhammad Sulton vafotidan keyin Temur uni valiahd qilib tayinlagan.'],
  ['pirmuh2', 'Pirmuhammad', 'e', '1379', '1409', 'umarshayx', '', [], 'Sheroz', ''],
  ['rustam', 'Rustam Mirzo', 'e', '1381', '1425', 'umarshayx', '', [], 'Isfahon', ''],
  ['iskandar', 'Iskandar Mirzo', 'e', '1384', '1415', 'umarshayx', '', [], 'Sheroz', 'Ilm-fan va kitobat sanʼati homiysi boʻlgan.'],
  ['boyqaro', 'Boyqaro Mirzo', 'e', '1392', '1422', 'umarshayx', '', [], '', 'Husayn Boyqaroning bobosi.'],
  ['mansur', 'Mansur Mirzo', 'e', '', '1446', 'boyqaro', '', [], '', ''],
  ['husayn', 'Husayn Boyqaro', 'e', '1438', '1506', 'mansur', '', [], 'Hirot', 'Xuroson hukmdori, Husayniy taxallusi bilan gʻazallar yozgan. Alisher Navoiyning doʻsti va homiysi.', F + 'boyqaro.webp'],
  ['badiuz', 'Badiuzzamon', 'e', '', '1517', 'husayn', '', [], '', ''],
  ['muzaffar', 'Muzaffar Husayn', 'e', '', '1507', 'husayn', '', [], '', ''],
  ['xalil', 'Xalil Sulton', 'e', '1384', '1411', 'mironshoh', '', [], 'Samarqand', 'Temurdan keyin 1405–1409-yillarda Samarqand taxtida oʻtirgan.'],
  ['abubakr', 'Abubakr Mirzo', 'e', '', '', 'mironshoh', '', [], '', ''],
  ['smuh', 'Sulton Muhammad', 'e', '', '', 'mironshoh', '', [], '', 'Abu Saidning otasi, Boburning katta bobosi.'],
  ['abusaid', 'Abu Said Mirzo', 'e', '1424', '1469', 'smuh', '', [], 'Samarqand, Hirot', 'Movarounnahr va Xurosonni bir muddat birlashtirgan.'],
  ['sahmad', 'Sulton Ahmad', 'e', '1451', '1494', 'abusaid', '', [], 'Samarqand', ''],
  ['smahmud', 'Sulton Mahmud', 'e', '1453', '1495', 'abusaid', '', [], 'Hisor', ''],
  ['umar2', 'Umarshayx Mirzo', 'e', '1456', '1494', 'abusaid', '', ['qutlugʻ'], 'Andijon, Axsi', 'Fargʻona hokimi, Boburning otasi.'],
  ['qutlugʻ', 'Qutlugʻ Nigorxonim', 'a', '', '', '', '', [], '', 'Boburning onasi, Toshkent xoni Yunusxonning qizi.'],
  ['xonzoda', 'Xonzoda begim', 'a', '', '', 'umar2', 'qutlugʻ', [], '', 'Boburning opasi.'],
  ['bobur', 'Zahiriddin Muhammad Bobur', 'e', '1483', '1530', 'umar2', 'qutlugʻ', [], 'Andijon — Agra', 'Shoir va sarkarda, «Boburnoma» muallifi. 1526-yilda Hindistonda Boburiylar davlatiga asos solgan.', T + '10-bobur-yuz.webp'],
  ['ulugbek', 'Mirzo Ulugʻbek', 'e', '1394', '1449', 'shohrux', 'gavharshod', [], 'Samarqand', 'Olim va hukmdor. Samarqandda rasadxona qurdirgan, mingdan ortiq yulduz jadvalini tuzgan.', T + '08-ulugbek-yuz.webp'],
  ['ibrohim', 'Ibrohim Sulton', 'e', '1394', '1435', 'shohrux', '', [], 'Sheroz', 'Sheroz hokimi, xattot.'],
  ['boysunqur', 'Boysunqur Mirzo', 'e', '1397', '1433', 'shohrux', 'gavharshod', [], 'Hirot', 'Hirotda mashhur kitobat ustaxonasini tashkil qilgan, xattot boʻlgan.', F + 'boysungur.webp'],
  ['suyur', 'Suyurgʻatmish', 'e', '1399', '1426', 'shohrux', '', [], 'Kobul', ''],
  ['jogiy', 'Muhammad Joʻgiy', 'e', '1402', '1445', 'shohrux', 'gavharshod', [], '', ''],
  ['abdullatif', 'Abdullatif', 'e', '1420', '1450', 'ulugbek', '', [], 'Samarqand', ''],
  ['abdulaziz', 'Abdulaziz', 'e', '', '1449', 'ulugbek', '', [], 'Samarqand', ''],
  ['abdulloh', 'Abdulloh Mirzo', 'e', '1410', '1451', 'ibrohim', '', [], '', ''],
  ['aloud', 'Alouddavla', 'e', '1417', '1460', 'boysunqur', '', [], 'Hirot', ''],
  ['smuh2', 'Sulton Muhammad', 'e', '1418', '1452', 'boysunqur', '', [], '', ''],
  ['abulqosim', 'Abulqosim Bobur', 'e', '1422', '1457', 'boysunqur', '', [], 'Hirot', ''],
];

const BOBURIYLAR = [
  ['bobur', 'Zahiriddin Muhammad Bobur', 'e', '1483', '1530', '', '', ['mohim', 'gulrux', 'dildor'], 'Andijon — Agra', 'Shoir va sarkarda, «Boburnoma» muallifi. 1526-yilda Hindistonda Boburiylar davlatiga asos solgan.', T + '10-bobur-yuz.webp'],
  ['mohim', 'Mohim begim', 'a', '', '', '', '', [], '', ''], ['gulrux', 'Gulrux begim', 'a', '', '', '', '', [], '', ''], ['dildor', 'Dildor begim', 'a', '', '', '', '', [], '', ''],
  ['humoyun', 'Humoyun', 'e', '1508', '1556', 'bobur', 'mohim', ['hamida'], 'Dehli', 'Taxtni boy berib, oʻn besh yildan keyin qaytarib olgan.', F + 'humoyun.webp'],
  ['komron', 'Komron Mirzo', 'e', '1509', '1557', 'bobur', 'gulrux', [], 'Kobul, Lohur', 'Turkiy va forsiy tilda sheʼrlar yozgan.'],
  ['askariy', 'Askariy Mirzo', 'e', '1516', '1557', 'bobur', 'gulrux', [], '', ''],
  ['hindol', 'Hindol Mirzo', 'e', '1519', '1551', 'bobur', 'dildor', [], '', ''],
  ['gulbadan', 'Gulbadan begim', 'a', '1523', '1603', 'bobur', 'dildor', [], 'Kobul, Agra', '«Humoyunnoma» muallifi.', F + 'gulbadan.webp'],
  ['hamida', 'Hamida Bonu begim', 'a', '1527', '1604', '', '', [], '', ''],
  ['akbar', 'Akbarshoh', 'e', '1542', '1605', 'humoyun', 'hamida', [], 'Agra, Fathpur Sikri', 'Yarim asrga yaqin hukmronlik qilib, davlatni eng qudratli saltanatlardan biriga aylantirgan.', F + 'akbar.webp'],
  ['hakim', 'Muhammad Hakim', 'e', '1553', '1585', 'humoyun', '', [], 'Kobul', ''],
  ['jahongir', 'Jahongirshoh', 'e', '1569', '1627', 'akbar', '', ['nurjahon'], 'Agra, Lohur', 'Asl ismi Salim. Rassomlik homiysi, «Jahongirnoma» muallifi.', F + 'jahongirshoh.webp'],
  ['nurjahon', 'Nurjahon begim', 'a', '1577', '1645', '', '', [], 'Lohur', 'Davlat ishlarida katta taʼsirga ega boʻlgan malika.'],
  ['murod', 'Murod Mirzo', 'e', '1570', '1599', 'akbar', '', [], '', ''], ['doniyol', 'Doniyol Mirzo', 'e', '1572', '1605', 'akbar', '', [], '', ''],
  ['xusrav', 'Xusrav Mirzo', 'e', '1587', '1622', 'jahongir', '', [], '', ''], ['parvez', 'Parvez Mirzo', 'e', '1589', '1626', 'jahongir', '', [], '', ''],
  ['shohjahon', 'Shoh Jahon', 'e', '1592', '1666', 'jahongir', '', ['mumtoz'], 'Agra, Dehli', 'Toj Mahalni rafiqasi Mumtoz Mahal xotirasiga qurdirgan.', F + 'shohjahon.webp'],
  ['mumtoz', 'Mumtoz Mahal', 'a', '1593', '1631', '', '', [], 'Agra', 'Asl ismi Arjumand Bonu begim. Toj Mahalda dafn etilgan.', F + 'mumtoz.webp'],
  ['shahriyor', 'Shahriyor Mirzo', 'e', '1605', '1628', 'jahongir', '', [], '', ''],
  ['jahonoro', 'Jahonoro begim', 'a', '1614', '1681', 'shohjahon', 'mumtoz', [], 'Dehli', 'Dehlidagi Chandni Chouk bozorini loyihalatgan.'],
  ['doro', 'Doro Shukuh', 'e', '1615', '1659', 'shohjahon', 'mumtoz', [], '', ''], ['shujo', 'Shoh Shujoʼ', 'e', '1616', '1661', 'shohjahon', 'mumtoz', [], 'Bengaliya', ''],
  ['ravshan', 'Ravshanoro begim', 'a', '1617', '1671', 'shohjahon', 'mumtoz', [], '', ''],
  ['avrangzeb', 'Avrangzeb Olamgir', 'e', '1618', '1707', 'shohjahon', 'mumtoz', [], 'Dehli, Dekan', 'Saltanat uning davrida eng katta hududga yetgan.', F + 'avrangzeb.webp'],
  ['murodb', 'Murod Baxsh', 'e', '1624', '1661', 'shohjahon', 'mumtoz', [], '', ''],
  ['zeb', 'Zebunniso', 'a', '1638', '1702', 'avrangzeb', '', [], 'Dehli', 'Shoira, forsiy devon muallifi.'],
  ['bahodir1', 'Bahodirshoh I', 'e', '1643', '1712', 'avrangzeb', '', [], '', ''], ['azam', 'Aʼzamshoh', 'e', '1653', '1707', 'avrangzeb', '', [], '', ''],
  ['jahondor', 'Jahondorshoh', 'e', '1661', '1713', 'bahodir1', '', [], '', ''], ['olamgir2', 'Olamgir II', 'e', '1699', '1759', 'jahondor', '', [], '', ''],
  ['sholam', 'Shoh Olam II', 'e', '1728', '1806', 'olamgir2', '', [], 'Dehli', ''], ['akbar2', 'Akbarshoh II', 'e', '1760', '1837', 'sholam', '', [], 'Dehli', ''],
  ['zafar', 'Bahodirshoh Zafar', 'e', '1775', '1862', 'akbar2', '', [], 'Dehli — Rangun', 'Sulolaning soʻnggi hukmdori, urdu tilida ijod qilgan shoir.', F + 'zafar.webp'],
];

const SOMONIYLAR = [
  ['somon', 'Somonxudot', 'e', '', '', '', '', [], 'Balx yaqinidagi Somon', 'Sulola uning nomi bilan atalgan. VIII asrda yashagan, islomni qabul qilgan.'],
  ['asad', 'Asad ibn Somon', 'e', '', '', 'somon', '', [], '', 'Toʻrt oʻgʻli Movarounnahr va Hirotga hokim etib tayinlangan.'],
  ['nuh0', 'Nuh ibn Asad', 'e', '', '842', 'asad', '', [], 'Samarqand', ''],
  ['ahmad', 'Ahmad ibn Asad', 'e', '', '864', 'asad', '', [], 'Fargʻona, keyin Samarqand', ''],
  ['yahyo', 'Yahyo ibn Asad', 'e', '', '855', 'asad', '', [], 'Shosh (Toshkent)', ''],
  ['ilyos', 'Ilyos ibn Asad', 'e', '', '', 'asad', '', [], 'Hirot', ''],
  ['nasr1', 'Nasr I', 'e', '', '892', 'ahmad', '', [], 'Samarqand', 'Akasi sifatida Ismoilni Buxoroga hokim qilib yuborgan.'],
  ['ismoil', 'Ismoil Somoniy', 'e', '849', '907', 'ahmad', '', [], 'Buxoro', 'Buxoroni poytaxt qilib, kuchli davlat barpo etgan. Buxorodagi Somoniylar maqbarasi jahon meʼmorchiligining noyob yodgorligidir.', F + 'ismoil.webp'],
  ['ishoq', 'Isʼhoq', 'e', '', '', 'ahmad', '', [], '', ''],
  ['ahmad2', 'Ahmad ibn Ismoil', 'e', '', '914', 'ismoil', '', [], 'Buxoro', ''],
  ['nasr2', 'Nasr II', 'e', '906', '943', 'ahmad2', '', [], 'Buxoro', 'Shoir Rudakiy uning saroyida yashagan.', F + 'nasr2.webp'],
  ['nuh1', 'Nuh I', 'e', '926', '954', 'nasr2', '', [], 'Buxoro', ''],
  ['malik1', 'Abdulmalik I', 'e', '', '961', 'nuh1', '', [], 'Buxoro', ''], ['mansur1', 'Mansur I', 'e', '', '976', 'nuh1', '', [], 'Buxoro', ''],
  ['nuh2', 'Nuh II', 'e', '', '997', 'mansur1', '', [], 'Buxoro', 'Yosh Ibn Sino uni davolagan va saroy kutubxonasidan foydalanishga ruxsat olgan.'],
  ['mansur2', 'Mansur II', 'e', '', '', 'nuh2', '', [], 'Buxoro', ''], ['malik2', 'Abdulmalik II', 'e', '', '', 'nuh2', '', [], 'Buxoro', 'Sulolaning Buxorodagi soʻnggi hukmdori (999).'],
  ['muntasir', 'Ismoil Muntasir', 'e', '', '1005', 'nuh2', '', [], '', 'Davlatni qayta tiklashga uringan soʻnggi somoniy.'],
];

const MANBA = { temuriylar: ['Temuriylar', TEMURIYLAR, 'bobur'], boburiylar: ['Boburiylar', BOBURIYLAR, 'zafar'], somoniylar: ['Somoniylar', SOMONIYLAR, 'muntasir'] };
export const NAMUNALAR = [
  { id: 'temuriylar', nom: 'Temuriylar', izoh: 'Amir Temurdan Bobur, Ulugʻbek va Husayn Boyqarogacha.' },
  { id: 'boburiylar', nom: 'Boburiylar', izoh: 'Boburdan soʻnggi hukmdor Bahodirshoh Zafargacha, oʻn ikki avlod.' },
  { id: 'somoniylar', nom: 'Somoniylar', izoh: 'Ismoil Somoniyning ajdodlari va avlodi.' },
];
export function namunaOl(id) {
  const m = MANBA[id];
  if (!Object.hasOwn(MANBA, id)) throw new Error('Bunday namuna yoʻq.');
  const k = (x) => x.replace(/ʻ/g, ''), odamlar = {};
  for (const [id2, ism, j, t, v, ota, ona, juft, joy, izoh, rasm] of m[1]) odamlar[k(id2)] = { ism, j, t, v, o: 1, ota: k(ota), ona: k(ona), juft: juft.map(k), joy, izoh, rasm };
  return tozala({ id: `namuna${id}`, nom: m[0], men: m[2], tartib: m[1].map((x) => k(x[0])), odamlar }, { ichki: true });
}
