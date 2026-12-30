import {DictCategory, DictionaryEntry, Difficulty} from '../types';

export type DictTuple = [
  id: string,
  word: string,
  en: string,
  syllables: string,
  category: DictCategory,
  icon: string,
  exampleId: string,
  exampleEn: string,
  difficulty: Difficulty
];

export function expandDictTuples(tuples: DictTuple[]): DictionaryEntry[] {
  return tuples.map(([id, word, en, syllables, category, icon, exampleId, exampleEn, difficulty]) => ({
    id,
    word,
    en,
    syllables,
    category,
    icon,
    exampleId,
    exampleEn,
    difficulty,
  }));
}

const ONES_ID = ['', 'Satu', 'Dua', 'Tiga', 'Empat', 'Lima', 'Enam', 'Tujuh', 'Delapan', 'Sembilan'];
const ONES_SYL = ['', 'Sa-tu', 'Du-a', 'Ti-ga', 'Em-pat', 'Li-ma', 'E-nam', 'Tu-juh', 'De-la-pan', 'Sem-bi-lan'];
const ONES_EN = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
const TEENS_ID = ['Sepuluh', 'Sebelas', 'Dua belas', 'Tiga belas', 'Empat belas', 'Lima belas', 'Enam belas', 'Tujuh belas', 'Delapan belas', 'Sembilan belas'];
const TEENS_SYL = ['Se-pu-luh', 'Se-be-las', 'Du-a be-las', 'Ti-ga be-las', 'Em-pat be-las', 'Li-ma be-las', 'E-nam be-las', 'Tu-juh be-las', 'De-la-pan be-las', 'Sem-bi-lan be-las'];
const TEENS_EN = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS_ID = ['', '', 'Dua puluh', 'Tiga puluh', 'Empat puluh', 'Lima puluh', 'Enam puluh', 'Tujuh puluh', 'Delapan puluh', 'Sembilan puluh'];
const TENS_SYL = ['', '', 'Du-a pu-luh', 'Ti-ga pu-luh', 'Em-pat pu-luh', 'Li-ma pu-luh', 'E-nam pu-luh', 'Tu-juh pu-luh', 'De-la-pan pu-luh', 'Sem-bi-lan pu-luh'];
const TENS_EN = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function buildNumberEntries(): DictionaryEntry[] {
  const list: DictionaryEntry[] = [];
  list.push({
    id: 'num_0',
    word: 'Nol',
    en: 'Zero',
    syllables: 'Nol',
    category: 'angka_waktu',
    icon: '0',
    exampleId: 'Angka nol berarti kosong atau tidak ada benda.',
    exampleEn: 'Zero means empty or no objects.',
    difficulty: 'easy',
  });

  for (let n = 1; n <= 100; n++) {
    let word = '';
    let syllables = '';
    let en = '';
    if (n < 10) {
      word = ONES_ID[n];
      syllables = ONES_SYL[n];
      en = ONES_EN[n];
    } else if (n < 20) {
      word = TEENS_ID[n - 10];
      syllables = TEENS_SYL[n - 10];
      en = TEENS_EN[n - 10];
    } else if (n === 100) {
      word = 'Seratus';
      syllables = 'Se-ra-tus';
      en = 'One hundred';
    } else {
      const t = Math.floor(n / 10);
      const o = n % 10;
      word = o === 0 ? TENS_ID[t] : `${TENS_ID[t]} ${ONES_ID[o].toLowerCase()}`;
      syllables = o === 0 ? TENS_SYL[t] : `${TENS_SYL[t]} ${ONES_SYL[o].toLowerCase()}`;
      en = o === 0 ? TENS_EN[t] : `${TENS_EN[t]}-${ONES_EN[o].toLowerCase()}`;
    }

    const icon = String(n);
    const difficulty: Difficulty = n <= 10 ? 'easy' : n <= 25 ? 'medium' : 'hard';
    list.push({
      id: `num_${n}`,
      word,
      en,
      syllables,
      category: 'angka_waktu',
      icon,
      exampleId:
        n === 1
          ? 'Aku memiliki 1 (satu) bintang emas.'
          : `Setelah angka ${n - 1} adalah angka ${n} (${word.toLowerCase()}).`,
      exampleEn: `The number ${n} is read as ${en.toLowerCase()}.`,
      difficulty,
    });
  }
  return list;
}

const TIME_TUPLES: DictTuple[] = [
  ['tm01', 'Pagi', 'Morning', 'Pa-gi', 'angka_waktu', '🌅', 'Matahari terbit di waktu pagi.', 'The sun rises in the morning.', 'easy'],
  ['tm02', 'Siang', 'Noon', 'Si-ang', 'angka_waktu', '☀️', 'Langit sangat terang pada siang hari.', 'The sky is very bright at noon.', 'easy'],
  ['tm03', 'Sore', 'Afternoon', 'So-re', 'angka_waktu', '🌇', 'Anak-anak bermain di taman saat sore.', 'Kids play in the park in the afternoon.', 'easy'],
  ['tm04', 'Malam', 'Night', 'Ma-lam', 'angka_waktu', '🌙', 'Kita tidur nyenyak di waktu malam.', 'We sleep soundly at night.', 'easy'],
  ['tm05', 'Senin', 'Monday', 'Se-nin', 'angka_waktu', '📅', 'Upacara bendera diadakan hari Senin.', 'The flag ceremony is held on Monday.', 'medium'],
  ['tm06', 'Selasa', 'Tuesday', 'Se-la-sa', 'angka_waktu', '📅', 'Hari Selasa kita belajar menggambar.', 'On Tuesday we learn to draw.', 'medium'],
  ['tm07', 'Rabu', 'Wednesday', 'Ra-bu', 'angka_waktu', '📅', 'Setelah Selasa adalah hari Rabu.', 'After Tuesday comes Wednesday.', 'medium'],
  ['tm08', 'Kamis', 'Thursday', 'Ka-mis', 'angka_waktu', '📅', 'Hari Kamis kami membaca buku cerita.', 'On Thursday we read story books.', 'medium'],
  ['tm09', 'Jumat', 'Friday', 'Ju-mat', 'angka_waktu', '📅', 'Hari Jumat kita bersih-bersih kelas.', 'On Friday we clean the classroom.', 'medium'],
  ['tm10', 'Sabtu', 'Saturday', 'Sab-tu', 'angka_waktu', '🎉', 'Hari Sabtu waktunya bersantai di rumah.', 'Saturday is time to relax at home.', 'medium'],
  ['tm11', 'Minggu', 'Sunday', 'Ming-gu', 'angka_waktu', '🏡', 'Hari Minggu kami jalan bersama keluarga.', 'On Sunday we walk with family.', 'medium'],
  ['tm12', 'Januari', 'January', 'Ja-nu-a-ri', 'angka_waktu', '🗓️', 'Januari adalah bulan pertama dalam setahun.', 'January is the first month of the year.', 'hard'],
  ['tm13', 'Februari', 'February', 'Fe-bru-a-ri', 'angka_waktu', '🗓️', 'Februari adalah bulan kedua.', 'February is the second month.', 'hard'],
  ['tm14', 'Maret', 'March', 'Ma-ret', 'angka_waktu', '🗓️', 'Bulan Maret datang setelah Februari.', 'March comes after February.', 'hard'],
  ['tm15', 'April', 'April', 'A-pril', 'angka_waktu', '🗓️', 'Bunga bermekaran indah pada bulan April.', 'Flowers bloom nicely in April.', 'hard'],
  ['tm16', 'Mei', 'May', 'Me-i', 'angka_waktu', '🗓️', 'Mei adalah bulan kelima.', 'May is the fifth month.', 'medium'],
  ['tm17', 'Juni', 'June', 'Ju-ni', 'angka_waktu', '🗓️', 'Libur sekolah sering dimulai bulan Juni.', 'School holidays often start in June.', 'medium'],
  ['tm18', 'Juli', 'July', 'Ju-li', 'angka_waktu', '🗓️', 'Tahun ajaran baru dimulai bulan Juli.', 'The new school year begins in July.', 'medium'],
  ['tm19', 'Agustus', 'August', 'A-gus-tus', 'angka_waktu', '🇮🇩', 'Indonesia merdeka pada bulan Agustus.', 'Indonesia celebrates independence in August.', 'hard'],
  ['tm20', 'September', 'September', 'Sep-tem-ber', 'angka_waktu', '🗓️', 'September adalah bulan kesembilan.', 'September is the ninth month.', 'hard'],
  ['tm21', 'Oktober', 'October', 'Ok-to-ber', 'angka_waktu', '🗓️', 'Oktober datang setelah bulan September.', 'October comes after September.', 'hard'],
  ['tm22', 'November', 'November', 'No-vem-ber', 'angka_waktu', '🗓️', 'November adalah bulan kesebelas.', 'November is the eleventh month.', 'hard'],
  ['tm23', 'Desember', 'December', 'De-sem-ber', 'angka_waktu', '🎄', 'Desember adalah bulan terakhir dalam setahun.', 'December is the last month of the year.', 'hard'],
  ['tm24', 'Detik', 'Second', 'De-tik', 'angka_waktu', '⏱️', 'Satu menit terdiri dari enam puluh detik.', 'One minute has sixty seconds.', 'medium'],
  ['tm25', 'Menit', 'Minute', 'Me-nit', 'angka_waktu', '⏲️', 'Istirahatkan mata selama beberapa menit.', 'Rest your eyes for a few minutes.', 'medium'],
  ['tm26', 'Tahun', 'Year', 'Ta-hun', 'angka_waktu', '📆', 'Satu tahun berisi dua belas bulan.', 'One year contains twelve months.', 'medium'],
  ['tm27', 'Kemarin', 'Yesterday', 'Ke-ma-rin', 'angka_waktu', '⏮️', 'Kemarin kita sudah bermain tebak kata.', 'Yesterday we played word guessing.', 'medium'],
  ['tm28', 'Besok', 'Tomorrow', 'Be-sok', 'angka_waktu', '⏭️', 'Besok kita akan pergi ke taman.', 'Tomorrow we will go to the park.', 'medium'],
  ['tm29', 'Lusa', 'Day after tomorrow', 'Lu-sa', 'angka_waktu', '⏩', 'Lusa adalah hari sesudah besok.', 'Lusa means the day after tomorrow.', 'medium'],
  ['tm30', 'Sekarang', 'Now', 'Se-ka-rang', 'angka_waktu', '⏰', 'Sekarang waktunya belajar dengan riang.', 'Now is time to learn cheerfully.', 'medium'],
  ['tm31', 'Subuh', 'Dawn', 'Su-buh', 'angka_waktu', '🌄', 'Udara terasa sejuk saat subuh.', 'The air feels cool at dawn.', 'medium'],
  ['tm32', 'Senja', 'Dusk', 'Sen-ja', 'angka_waktu', '🌆', 'Langit berwarna jingga indah saat senja.', 'The sky turns orange beautifully at dusk.', 'medium'],
  ['tm33', 'Tengah', 'Middle', 'Te-ngah', 'angka_waktu', '🎯', 'Jarum jam berada tepat di tengah lingkaran.', 'The clock hand sits in the middle of the circle.', 'medium'],
  ['tm34', 'Pekan', 'Week', 'Pe-kan', 'angka_waktu', '🗓️', 'Satu pekan memiliki tujuh hari.', 'One week has seven days.', 'medium'],
  ['tm35', 'Musim', 'Season', 'Mu-sim', 'angka_waktu', '🌦️', 'Indonesia punya musim hujan dan kemarau.', 'Indonesia has rainy and dry seasons.', 'medium'],
  ['tm36', 'Kemarau', 'Dry season', 'Ke-ma-rau', 'angka_waktu', '🌞', 'Pada musim kemarau matahari bersinar terik.', 'During dry season the sun shines brightly.', 'hard'],
  ['tm37', 'Utara', 'North', 'U-ta-ra', 'angka_waktu', '🧭', 'Jarum kompas menunjuk arah utara.', 'The compass needle points north.', 'medium'],
  ['tm38', 'Selatan', 'South', 'Se-la-tan', 'angka_waktu', '🧭', 'Arah selatan berlawanan dengan utara.', 'South is opposite to north.', 'medium'],
  ['tm39', 'Timur', 'East', 'Ti-mur', 'angka_waktu', '🌅', 'Matahari selalu terbit dari arah timur.', 'The sun always rises from the east.', 'medium'],
  ['tm40', 'Barat', 'West', 'Ba-rat', 'angka_waktu', '🌇', 'Matahari terbenam di sebelah barat.', 'The sun sets in the west.', 'medium'],
  ['tm41', 'Kalender', 'Calendar', 'Ka-len-der', 'angka_waktu', '📆', 'Kita melihat tanggal pada kalender dinding.', 'We check dates on the wall calendar.', 'hard'],
  ['tm42', 'Tanggal', 'Date', 'Tang-gal', 'angka_waktu', '📌', 'Tanggal ulang tahunku dilingkari merah.', 'My birthday date is circled in red.', 'medium'],
  ['tm43', 'Panjang', 'Length', 'Pan-jang', 'angka_waktu', '📏', 'Gunakan penggaris untuk mengukur panjang.', 'Use a ruler to measure length.', 'medium'],
  ['tm44', 'Berat', 'Weight', 'Be-rat', 'angka_waktu', '⚖️', 'Timbangan dipakai mengukur berat benda.', 'A scale is used to measure weight.', 'medium'],
  ['tm45', 'Tinggi', 'Height', 'Ting-gi', 'angka_waktu', '📐', 'Tinggi badan adik terus bertambah.', 'Little sibling keeps growing taller.', 'medium'],
];

export const DICT_NUMBERS_TIME: DictionaryEntry[] = [
  ...buildNumberEntries(),
  ...expandDictTuples(TIME_TUPLES),
];
