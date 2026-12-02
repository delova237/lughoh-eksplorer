export type IstimaQuestion = {
  id: number
  prompt: string
  audioText: string
  options: string[]
  answer: number
  analysis: string
}

export const istimaQuestions: Record<number, IstimaQuestion[]> = {
  "1": [
    {
      "id": 1,
      "prompt": "Kata yang menjadi mubtada dalam kalimat yang kamu dengar adalah apa?",
      "audioText": "الطَّالِبُ مُجْتَهِدٌ.",
      "options": [
        "الطَّالِبُ",
        "مُجْتَهِدٌ",
        "الطَّالِبَ",
        "الْمُجْتَهِدِينَ"
      ],
      "answer": 0,
      "analysis": "الطَّالِبُ adalah mubtada karena menjadi pokok pembicaraan dalam jumlah ismiyyah tersebut."
    },
    {
      "id": 2,
      "prompt": "Kata manakah yang berfungsi sebagai khabar?",
      "audioText": "الْحَدِيقَةُ جَمِيلَةٌ.",
      "options": [
        "الْحَدِيقَةُ",
        "جَمِيلَةٌ",
        "الْحَدَائِقُ",
        "جَمِيلًا"
      ],
      "answer": 1,
      "analysis": "جَمِيلَةٌ adalah khabar karena memberikan informasi tentang الْحَدِيقَةُ."
    },
    {
      "id": 3,
      "prompt": "Mubtada pada kalimat yang terdengar menunjukkan jumlah berapa?",
      "audioText": "الْبَيْتَانِ كَبِيرَانِ.",
      "options": [
        "Mufrad (satu)",
        "Mutsanna (dua)",
        "Jamak (lebih dari dua)",
        "Tidak menunjukkan jumlah"
      ],
      "answer": 1,
      "analysis": "الْبَيْتَانِ berbentuk mutsanna karena menunjukkan dua rumah."
    },
    {
      "id": 4,
      "prompt": "Bagaimana bentuk khabar dalam kalimat yang kamu dengar?",
      "audioText": "الْمُعَلِّمَاتُ حَاضِرَاتٌ.",
      "options": [
        "Mufrad mudzakkar",
        "Mufrad muannats",
        "Jamak mudzakkar",
        "Jamak muannats"
      ],
      "answer": 3,
      "analysis": "حَاضِرَاتٌ berbentuk jamak muannats dan sesuai dengan الْمُعَلِّمَاتُ."
    },
    {
      "id": 5,
      "prompt": "Kata yang menjadi khabar pada kalimat tersebut adalah ...",
      "audioText": "الطَّالِبَةُ نَشِيطَةٌ.",
      "options": [
        "الطَّالِبَةُ",
        "نَشِيطَةٌ",
        "الطَّالِبَاتُ",
        "نَشِيطٌ"
      ],
      "answer": 1,
      "analysis": "نَشِيطَةٌ adalah khabar yang menerangkan keadaan الطَّالِبَةُ."
    },
    {
      "id": 6,
      "prompt": "Mubtada pada kalimat berikut berbentuk ...",
      "audioText": "الْمُسْلِمُونَ صَادِقُونَ.",
      "options": [
        "Mufrad muannats",
        "Mutsanna mudzakkar",
        "Jamak mudzakkar",
        "Jamak muannats"
      ],
      "answer": 2,
      "analysis": "الْمُسْلِمُونَ menunjukkan jamak mudzakkar."
    },
    {
      "id": 7,
      "prompt": "Mengapa khabar pada kalimat yang terdengar berbentuk muannats mufrad?",
      "audioText": "الْكُتُبُ مُفِيدَةٌ.",
      "options": [
        "Karena الْكُتُبُ menunjukkan jamak benda tidak berakal",
        "Karena الْكُتُبُ berbentuk mutsanna",
        "Karena مُفِيدَةٌ adalah fi'il",
        "Karena kalimat tersebut berbentuk perintah"
      ],
      "answer": 0,
      "analysis": "Kata jamak benda tidak berakal lazimnya diikuti sifat atau khabar berbentuk muannats mufrad, seperti مُفِيدَةٌ."
    },
    {
      "id": 8,
      "prompt": "Kata yang menunjukkan khabar mutsanna adalah ...",
      "audioText": "الْوَلَدَانِ صَغِيرَانِ.",
      "options": [
        "الْوَلَدَانِ",
        "صَغِيرَانِ",
        "الْوَلَدُ",
        "صَغِيرٌ"
      ],
      "answer": 1,
      "analysis": "صَغِيرَانِ adalah khabar berbentuk mutsanna yang sesuai dengan mubtada الْوَلَدَانِ."
    },
    {
      "id": 9,
      "prompt": "Siapakah yang disebut hadir dalam percakapan tersebut?",
      "audioText": "مَنْ حَاضِرٌ فِي الْفَصْلِ؟ الطَّالِبَانِ حَاضِرَانِ.",
      "options": [
        "Seorang guru",
        "Dua orang murid",
        "Banyak guru",
        "Seorang murid perempuan"
      ],
      "answer": 1,
      "analysis": "Jawaban الطَّالِبَانِ حَاضِرَانِ menyebut dua orang murid yang hadir."
    },
    {
      "id": 10,
      "prompt": "Kata manakah yang menjadi khabar untuk الشَّمْسُ dalam kalimat yang didengar?",
      "audioText": "السَّمَاءُ صَافِيَةٌ وَالشَّمْسُ مُشْرِقَةٌ.",
      "options": [
        "السَّمَاءُ",
        "صَافِيَةٌ",
        "الشَّمْسُ",
        "مُشْرِقَةٌ"
      ],
      "answer": 3,
      "analysis": "مُشْرِقَةٌ menjadi khabar bagi الشَّمْسُ karena menerangkan keadaan matahari."
    }
  ],
  "2": [
    {
      "id": 1,
      "prompt": "Fi'il yang terdengar pada awal kalimat adalah ...",
      "audioText": "كَتَبَ عَلِيٌّ الدَّرْسَ.",
      "options": [
        "كَتَبَ",
        "عَلِيٌّ",
        "الدَّرْسَ",
        "الْكِتَابُ"
      ],
      "answer": 0,
      "analysis": "كَتَبَ adalah fi'il madhi yang menunjukkan pekerjaan menulis telah dilakukan."
    },
    {
      "id": 2,
      "prompt": "Siapakah fa'il dalam kalimat yang kamu dengar?",
      "audioText": "قَرَأَتْ فَاطِمَةُ الْقِصَّةَ.",
      "options": [
        "الْقِصَّةَ",
        "قَرَأَتْ",
        "فَاطِمَةُ",
        "الْكِتَابَ"
      ],
      "answer": 2,
      "analysis": "فَاطِمَةُ adalah fa'il karena menjadi pelaku pekerjaan membaca."
    },
    {
      "id": 3,
      "prompt": "Kata yang berkedudukan sebagai maf'ul bih adalah ...",
      "audioText": "فَتَحَ الْوَلَدُ الْبَابَ.",
      "options": [
        "فَتَحَ",
        "الْوَلَدُ",
        "الْبَابَ",
        "مَفْتُوحٌ"
      ],
      "answer": 2,
      "analysis": "الْبَابَ adalah maf'ul bih karena menjadi objek yang dibuka oleh anak laki-laki."
    },
    {
      "id": 4,
      "prompt": "Fi'il pada kalimat yang terdengar termasuk jenis ...",
      "audioText": "يَذْهَبُ أَحْمَدُ إِلَى الْمَدْرَسَةِ.",
      "options": [
        "Fi'il madhi",
        "Fi'il mudhari'",
        "Fi'il amr",
        "Isim"
      ],
      "answer": 1,
      "analysis": "يَذْهَبُ adalah fi'il mudhari' yang menunjukkan kegiatan sedang atau akan berlangsung."
    },
    {
      "id": 5,
      "prompt": "Kata yang menunjukkan fi'il madhi dalam kalimat adalah ...",
      "audioText": "ذَهَبَتْ مَرْيَمُ إِلَى الْمَكْتَبَةِ.",
      "options": [
        "مَرْيَمُ",
        "إِلَى",
        "الْمَكْتَبَةِ",
        "ذَهَبَتْ"
      ],
      "answer": 3,
      "analysis": "ذَهَبَتْ merupakan fi'il madhi yang menunjukkan Maryam telah pergi."
    },
    {
      "id": 6,
      "prompt": "Dua kata yang merupakan fi'il amr dalam audio adalah ...",
      "audioText": "اِفْتَحِ النَّافِذَةَ ثُمَّ اجْلِسْ.",
      "options": [
        "اِفْتَحْ dan اجْلِسْ",
        "النَّافِذَةَ dan ثُمَّ",
        "اِفْتَحْ dan النَّافِذَةَ",
        "ثُمَّ dan اجْلِسْ"
      ],
      "answer": 0,
      "analysis": "اِفْتَحْ dan اجْلِسْ merupakan bentuk perintah atau fi'il amr."
    },
    {
      "id": 7,
      "prompt": "Siapakah fa'il dalam kalimat yang didengar?",
      "audioText": "يَلْعَبُ الْأَطْفَالُ فِي الْحَدِيقَةِ.",
      "options": [
        "فِي",
        "الْحَدِيقَةِ",
        "الْأَطْفَالُ",
        "يَلْعَبُ"
      ],
      "answer": 2,
      "analysis": "الْأَطْفَالُ adalah fa'il karena merekalah yang melakukan kegiatan bermain."
    },
    {
      "id": 8,
      "prompt": "Apa objek dari pekerjaan minum pada kalimat tersebut?",
      "audioText": "شَرِبَ الطِّفْلُ الْحَلِيبَ.",
      "options": [
        "شَرِبَ",
        "الطِّفْلُ",
        "الْحَلِيبَ",
        "الْمَاءُ"
      ],
      "answer": 2,
      "analysis": "الْحَلِيبَ adalah maf'ul bih, yaitu sesuatu yang diminum oleh anak."
    },
    {
      "id": 9,
      "prompt": "Apa kegiatan yang sedang dilakukan penutur dalam percakapan?",
      "audioText": "مَاذَا تَفْعَلُ؟ أَقْرَأُ الْكِتَابَ.",
      "options": [
        "Menulis buku",
        "Membaca buku",
        "Membuka pintu",
        "Pergi ke sekolah"
      ],
      "answer": 1,
      "analysis": "أَقْرَأُ الْكِتَابَ berarti saya sedang membaca buku; أَقْرَأُ adalah fi'il mudhari'."
    },
    {
      "id": 10,
      "prompt": "Kata kerja perintah yang terdengar dalam instruksi adalah ...",
      "audioText": "اِسْمَعِ النَّصَّ وَاكْتُبِ الْإِجَابَةَ.",
      "options": [
        "اِسْمَعْ dan اُكْتُبْ",
        "النَّصَّ dan الْإِجَابَةَ",
        "اِسْمَعْ dan النَّصَّ",
        "وَ dan الْإِجَابَةَ"
      ],
      "answer": 0,
      "analysis": "اِسْمَعْ dan اُكْتُبْ adalah fi'il amr yang memerintahkan pendengar untuk menyimak dan menulis."
    }
  ],
  "3": [
    {
      "id": 1,
      "prompt": "Kata yang menjadi khabar Kana dalam kalimat yang terdengar adalah ...",
      "audioText": "كَانَ الطَّالِبُ مُجْتَهِدًا.",
      "options": [
        "كَانَ",
        "الطَّالِبُ",
        "مُجْتَهِدًا",
        "الطَّالِبَ"
      ],
      "answer": 2,
      "analysis": "مُجْتَهِدًا adalah khabar Kana dan berstatus manshub, sedangkan الطَّالِبُ tetap sebagai isim Kana yang marfu'."
    },
    {
      "id": 2,
      "prompt": "Isim Kana pada kalimat tersebut adalah ...",
      "audioText": "كَانَ الْجَوُّ جَمِيلًا.",
      "options": [
        "كَانَ",
        "الْجَوُّ",
        "جَمِيلًا",
        "الْجَوَّ"
      ],
      "answer": 1,
      "analysis": "الْجَوُّ adalah isim Kana. Isim Kana tetap marfu' setelah كَانَ masuk ke jumlah ismiyyah."
    },
    {
      "id": 3,
      "prompt": "Kata yang berstatus manshub setelah Kana adalah ...",
      "audioText": "كَانَ الْبَيْتُ وَاسِعًا.",
      "options": [
        "كَانَ",
        "الْبَيْتُ",
        "وَاسِعًا",
        "الْبَيْتَ"
      ],
      "answer": 2,
      "analysis": "وَاسِعًا merupakan khabar Kana sehingga berstatus manshub."
    },
    {
      "id": 4,
      "prompt": "Pada kalimat yang didengar, kata مُعْتَدِلًا berkedudukan sebagai ...",
      "audioText": "أَصْبَحَ الْجَوُّ مُعْتَدِلًا.",
      "options": [
        "Isim أصبح",
        "Khabar أصبح",
        "Fa'il",
        "Maf'ul bih"
      ],
      "answer": 1,
      "analysis": "مُعْتَدِلًا adalah khabar أصبح dan menjadi manshub."
    },
    {
      "id": 5,
      "prompt": "Kata yang menjadi khabar لَيْسَ adalah ...",
      "audioText": "لَيْسَ الْفَصْلُ بَعِيدًا.",
      "options": [
        "لَيْسَ",
        "الْفَصْلُ",
        "بَعِيدًا",
        "الْفَصْلَ"
      ],
      "answer": 2,
      "analysis": "بَعِيدًا adalah khabar لَيْسَ yang berstatus manshub."
    },
    {
      "id": 6,
      "prompt": "Siapakah isim Kana dalam kalimat yang kamu dengar?",
      "audioText": "كَانَتِ الْمُعَلِّمَةُ حَاضِرَةً.",
      "options": [
        "كَانَتْ",
        "الْمُعَلِّمَةُ",
        "حَاضِرَةً",
        "الْمُعَلِّمَةَ"
      ],
      "answer": 1,
      "analysis": "الْمُعَلِّمَةُ menjadi isim Kana dan tetap marfu'."
    },
    {
      "id": 7,
      "prompt": "Kata manakah yang tetap marfu' setelah ظَلَّ masuk ke kalimat?",
      "audioText": "ظَلَّ الْبَابُ مَفْتُوحًا.",
      "options": [
        "ظَلَّ",
        "الْبَابُ",
        "مَفْتُوحًا",
        "الْبَابَ"
      ],
      "answer": 1,
      "analysis": "الْبَابُ adalah isim ظَلَّ dan tetap marfu', sedangkan مَفْتُوحًا menjadi khabarnya yang manshub."
    },
    {
      "id": 8,
      "prompt": "Bagaimana keadaan pasien dalam kalimat yang terdengar?",
      "audioText": "أَمْسَى الْمَرِيضُ مُتْعَبًا.",
      "options": [
        "Sehat",
        "Lapar",
        "Lelah",
        "Gembira"
      ],
      "answer": 2,
      "analysis": "مُتْعَبًا berarti lelah dan menjadi khabar أَمْسَى."
    },
    {
      "id": 9,
      "prompt": "Bagaimana keadaan ujian menurut jawaban dalam percakapan?",
      "audioText": "كَيْفَ كَانَ الِامْتِحَانُ؟ كَانَ سَهْلًا.",
      "options": [
        "Sulit",
        "Mudah",
        "Panjang",
        "Membosankan"
      ],
      "answer": 1,
      "analysis": "سَهْلًا berarti mudah dan berfungsi sebagai khabar Kana yang manshub."
    },
    {
      "id": 10,
      "prompt": "Kata بَارِدًا dalam kalimat yang didengar berfungsi sebagai ...",
      "audioText": "صَارَ الْمَاءُ بَارِدًا.",
      "options": [
        "Isim صار",
        "Khabar صار",
        "Mubtada",
        "Fa'il"
      ],
      "answer": 1,
      "analysis": "بَارِدًا adalah khabar صار dan berstatus manshub."
    }
  ],
  "4": [
    {
      "id": 1,
      "prompt": "Isim Inna dalam kalimat yang terdengar adalah ...",
      "audioText": "إِنَّ الْعِلْمَ نَافِعٌ.",
      "options": [
        "إِنَّ",
        "الْعِلْمَ",
        "نَافِعٌ",
        "الْعِلْمُ"
      ],
      "answer": 1,
      "analysis": "الْعِلْمَ adalah isim Inna dan berstatus manshub setelah إِنَّ masuk ke jumlah ismiyyah."
    },
    {
      "id": 2,
      "prompt": "Kata yang menjadi khabar Inna adalah ...",
      "audioText": "إِنَّ الصِّدْقَ مَحْمُودٌ.",
      "options": [
        "إِنَّ",
        "الصِّدْقَ",
        "مَحْمُودٌ",
        "الصَّادِقُ"
      ],
      "answer": 2,
      "analysis": "مَحْمُودٌ adalah khabar Inna dan tetap marfu'."
    },
    {
      "id": 3,
      "prompt": "Kata manakah yang berubah menjadi manshub setelah إِنَّ?",
      "audioText": "إِنَّ الطَّالِبَ مُجْتَهِدٌ.",
      "options": [
        "إِنَّ",
        "الطَّالِبَ",
        "مُجْتَهِدٌ",
        "الْمُجْتَهِدُ"
      ],
      "answer": 1,
      "analysis": "الطَّالِبَ merupakan isim Inna yang manshub, sedangkan مُجْتَهِدٌ sebagai khabar tetap marfu'."
    },
    {
      "id": 4,
      "prompt": "Khabar pada kalimat yang kamu dengar adalah ...",
      "audioText": "لَعَلَّ الْمَطَرَ قَرِيبٌ.",
      "options": [
        "لَعَلَّ",
        "الْمَطَرَ",
        "قَرِيبٌ",
        "الْمَطَرُ"
      ],
      "answer": 2,
      "analysis": "قَرِيبٌ adalah khabar لَعَلَّ dan berstatus marfu'."
    },
    {
      "id": 5,
      "prompt": "Isim كَأَنَّ pada kalimat tersebut adalah ...",
      "audioText": "كَأَنَّ الْقَمَرَ مِصْبَاحٌ.",
      "options": [
        "كَأَنَّ",
        "الْقَمَرَ",
        "مِصْبَاحٌ",
        "الْقَمَرُ"
      ],
      "answer": 1,
      "analysis": "الْقَمَرَ adalah isim كَأَنَّ dan berstatus manshub."
    },
    {
      "id": 6,
      "prompt": "Kata yang tetap marfu' sebagai khabar Inna adalah ...",
      "audioText": "إِنَّ الْمُعَلِّمَةَ مُخْلِصَةٌ.",
      "options": [
        "إِنَّ",
        "الْمُعَلِّمَةَ",
        "مُخْلِصَةٌ",
        "الْمُعَلِّمَةُ"
      ],
      "answer": 2,
      "analysis": "مُخْلِصَةٌ merupakan khabar Inna yang tetap marfu'."
    },
    {
      "id": 7,
      "prompt": "Kata yang menjadi isim لَيْتَ adalah ...",
      "audioText": "لَيْتَ الشَّبَابَ عَائِدٌ.",
      "options": [
        "لَيْتَ",
        "الشَّبَابَ",
        "عَائِدٌ",
        "الشَّبَابُ"
      ],
      "answer": 1,
      "analysis": "الشَّبَابَ adalah isim لَيْتَ dan berstatus manshub."
    },
    {
      "id": 8,
      "prompt": "Apa yang ditegaskan penutur dalam percakapan?",
      "audioText": "مَاذَا تَقُولُ عَنِ الصَّبْرِ؟ إِنَّ الصَّبْرَ جَمِيلٌ.",
      "options": [
        "Kesabaran itu indah",
        "Kesabaran itu sulit",
        "Kesabaran itu singkat",
        "Kesabaran itu jauh"
      ],
      "answer": 0,
      "analysis": "Kalimat إِنَّ الصَّبْرَ جَمِيلٌ menyatakan bahwa kesabaran itu indah."
    },
    {
      "id": 9,
      "prompt": "Kata yang tetap marfu' pada kalimat tersebut adalah ...",
      "audioText": "إِنَّ الْكِتَابَيْنِ مُفِيدَانِ.",
      "options": [
        "إِنَّ",
        "الْكِتَابَيْنِ",
        "مُفِيدَانِ",
        "الْكِتَابَانِ"
      ],
      "answer": 2,
      "analysis": "مُفِيدَانِ adalah khabar Inna dan tetap marfu' dengan tanda alif karena mutsanna."
    },
    {
      "id": 10,
      "prompt": "Kata yang menjadi isim إِنَّ dalam kalimat yang terdengar adalah ...",
      "audioText": "إِنَّ الطَّالِبَاتِ مُجْتَهِدَاتٌ.",
      "options": [
        "إِنَّ",
        "الطَّالِبَاتِ",
        "مُجْتَهِدَاتٌ",
        "الْمُجْتَهِدَاتُ"
      ],
      "answer": 1,
      "analysis": "الطَّالِبَاتِ adalah isim Inna. Pada jamak muannats salim, tanda nashabnya berupa kasrah."
    }
  ],
  "5": [
    {
      "id": 1,
      "prompt": "Kata yang menunjukkan keterangan waktu dalam kalimat adalah ...",
      "audioText": "أَذْهَبُ إِلَى الْمَدْرَسَةِ صَبَاحًا.",
      "options": [
        "أَذْهَبُ",
        "الْمَدْرَسَةِ",
        "صَبَاحًا",
        "إِلَى"
      ],
      "answer": 2,
      "analysis": "صَبَاحًا berarti pada pagi hari dan berfungsi sebagai zharaf zaman."
    },
    {
      "id": 2,
      "prompt": "Di manakah anak laki-laki itu duduk?",
      "audioText": "يَجْلِسُ الْوَلَدُ أَمَامَ الْبَيْتِ.",
      "options": [
        "Di belakang rumah",
        "Di depan rumah",
        "Di dalam rumah",
        "Di bawah rumah"
      ],
      "answer": 1,
      "analysis": "أَمَامَ الْبَيْتِ berarti di depan rumah dan merupakan keterangan tempat."
    },
    {
      "id": 3,
      "prompt": "Kapan anak itu tidur?",
      "audioText": "نَامَ الطِّفْلُ لَيْلًا.",
      "options": [
        "Pada pagi hari",
        "Pada siang hari",
        "Pada sore hari",
        "Pada malam hari"
      ],
      "answer": 3,
      "analysis": "لَيْلًا berarti pada malam hari dan menjadi zharaf zaman."
    },
    {
      "id": 4,
      "prompt": "Di manakah tas berada?",
      "audioText": "الْحَقِيبَةُ تَحْتَ الْمَكْتَبِ.",
      "options": [
        "Di atas meja",
        "Di samping meja",
        "Di bawah meja",
        "Di belakang meja"
      ],
      "answer": 2,
      "analysis": "تَحْتَ الْمَكْتَبِ berarti di bawah meja dan menunjukkan zharaf makan."
    },
    {
      "id": 5,
      "prompt": "Kapan anak-anak bermain?",
      "audioText": "يَلْعَبُ الْأَوْلَادُ بَعْدَ الظُّهْرِ.",
      "options": [
        "Sebelum subuh",
        "Setelah zuhur",
        "Pada tengah malam",
        "Besok pagi"
      ],
      "answer": 1,
      "analysis": "بَعْدَ الظُّهْرِ menunjukkan waktu setelah zuhur."
    },
    {
      "id": 6,
      "prompt": "Di manakah masjid berada?",
      "audioText": "الْمَسْجِدُ خَلْفَ الْمَدْرَسَةِ.",
      "options": [
        "Di depan sekolah",
        "Di dalam sekolah",
        "Di samping sekolah",
        "Di belakang sekolah"
      ],
      "answer": 3,
      "analysis": "خَلْفَ الْمَدْرَسَةِ berarti di belakang sekolah."
    },
    {
      "id": 7,
      "prompt": "Kegiatan membaca Al-Qur'an dilakukan kapan?",
      "audioText": "أَقْرَأُ الْقُرْآنَ بَعْدَ الْفَجْرِ.",
      "options": [
        "Setelah subuh",
        "Sebelum magrib",
        "Tengah malam",
        "Setelah zuhur"
      ],
      "answer": 0,
      "analysis": "بَعْدَ الْفَجْرِ berarti setelah waktu fajar atau subuh."
    },
    {
      "id": 8,
      "prompt": "Di mana mobil berhenti?",
      "audioText": "تَقِفُ السَّيَّارَةُ أَمَامَ الْمَنْزِلِ.",
      "options": [
        "Di belakang rumah",
        "Di dalam rumah",
        "Di depan rumah",
        "Di bawah rumah"
      ],
      "answer": 2,
      "analysis": "أَمَامَ الْمَنْزِلِ menunjukkan tempat di depan rumah."
    },
    {
      "id": 9,
      "prompt": "Kapan kedua orang dalam percakapan akan bertemu?",
      "audioText": "مَتَى نَلْتَقِي؟ نَلْتَقِي غَدًا فِي الْمَكْتَبَةِ.",
      "options": [
        "Hari ini",
        "Kemarin",
        "Besok",
        "Malam ini"
      ],
      "answer": 2,
      "analysis": "غَدًا berarti besok dan berfungsi sebagai keterangan waktu."
    },
    {
      "id": 10,
      "prompt": "Di manakah mereka duduk dalam cerita singkat yang terdengar?",
      "audioText": "فِي الصَّبَاحِ ذَهَبْنَا إِلَى الْحَدِيقَةِ، وَجَلَسْنَا تَحْتَ الشَّجَرَةِ.",
      "options": [
        "Di depan gerbang",
        "Di bawah pohon",
        "Di dalam kelas",
        "Di samping sungai"
      ],
      "answer": 1,
      "analysis": "تَحْتَ الشَّجَرَةِ berarti di bawah pohon dan menjelaskan tempat mereka duduk."
    }
  ],
  "6": [
    {
      "id": 1,
      "prompt": "Kata yang menjadi na't dalam kalimat yang terdengar adalah ...",
      "audioText": "جَاءَ الطَّالِبُ الْمُجْتَهِدُ.",
      "options": [
        "جَاءَ",
        "الطَّالِبُ",
        "الْمُجْتَهِدُ",
        "الطُّلَّابُ"
      ],
      "answer": 2,
      "analysis": "الْمُجْتَهِدُ adalah na't karena menerangkan sifat الطَّالِبُ."
    },
    {
      "id": 2,
      "prompt": "Kata manakah yang menjadi man'ut?",
      "audioText": "رَأَيْتُ بِنْتًا صَالِحَةً.",
      "options": [
        "رَأَيْتُ",
        "بِنْتًا",
        "صَالِحَةً",
        "صَالِحٌ"
      ],
      "answer": 1,
      "analysis": "بِنْتًا adalah man'ut, yaitu isim yang diterangkan oleh na't صَالِحَةً."
    },
    {
      "id": 3,
      "prompt": "Frasa yang terdengar menunjukkan kesesuaian jumlah apa?",
      "audioText": "الْبَيْتَانِ الْكَبِيرَانِ.",
      "options": [
        "Mufrad",
        "Mutsanna",
        "Jamak",
        "Tidak sesuai jumlah"
      ],
      "answer": 1,
      "analysis": "الْبَيْتَانِ dan الْكَبِيرَانِ sama-sama berbentuk mutsanna."
    },
    {
      "id": 4,
      "prompt": "Kata sifat pada frasa yang didengar menunjukkan jenis ...",
      "audioText": "الْمُعَلِّمَةُ الْمُخْلِصَةُ.",
      "options": [
        "Mudzakkar",
        "Muannats",
        "Jamak mudzakkar",
        "Tidak menunjukkan jenis"
      ],
      "answer": 1,
      "analysis": "الْمُخْلِصَةُ berbentuk muannats dan mengikuti man'ut الْمُعَلِّمَةُ."
    },
    {
      "id": 5,
      "prompt": "Bagaimana i'rab na't dalam kalimat yang terdengar?",
      "audioText": "مَرَرْتُ بِالطَّالِبِ النَّشِيطِ.",
      "options": [
        "Marfu'",
        "Manshub",
        "Majrur",
        "Majzum"
      ],
      "answer": 2,
      "analysis": "النَّشِيطِ mengikuti الطَّالِبِ yang majrur karena didahului huruf jar بِـ."
    },
    {
      "id": 6,
      "prompt": "Mengapa kata الْجَدِيدَةُ berbentuk muannats mufrad?",
      "audioText": "الْكُتُبُ الْجَدِيدَةُ.",
      "options": [
        "Karena الْكُتُبُ adalah jamak benda tidak berakal",
        "Karena الْكُتُبُ adalah mutsanna",
        "Karena الْجَدِيدَةُ adalah fi'il",
        "Karena frasa tersebut nakirah"
      ],
      "answer": 0,
      "analysis": "Na't bagi jamak benda tidak berakal lazim berbentuk muannats mufrad, seperti الْجَدِيدَةُ."
    },
    {
      "id": 7,
      "prompt": "Frasa yang didengar menunjukkan sifat untuk ...",
      "audioText": "الطَّالِبَاتُ الْمُجْتَهِدَاتُ.",
      "options": [
        "Seorang murid laki-laki",
        "Dua murid perempuan",
        "Banyak murid perempuan",
        "Banyak murid laki-laki"
      ],
      "answer": 2,
      "analysis": "الطَّالِبَاتُ الْمُجْتَهِدَاتُ menunjukkan jamak muannats dan na't mengikuti man'utnya."
    },
    {
      "id": 8,
      "prompt": "Kedua kata dalam frasa yang terdengar berstatus ...",
      "audioText": "قَرَأْتُ كِتَابًا مُفِيدًا.",
      "options": [
        "Ma'rifah",
        "Nakirah",
        "Majzum",
        "Mutsanna"
      ],
      "answer": 1,
      "analysis": "كِتَابًا dan مُفِيدًا sama-sama nakirah, ditandai tanwin."
    },
    {
      "id": 9,
      "prompt": "Kata yang menjadi na't dalam jawaban percakapan adalah ...",
      "audioText": "أَيُّ قَلَمٍ تُرِيدُ؟ أُرِيدُ الْقَلَمَ الْأَزْرَقَ.",
      "options": [
        "أَيُّ",
        "قَلَمٍ",
        "الْقَلَمَ",
        "الْأَزْرَقَ"
      ],
      "answer": 3,
      "analysis": "الْأَزْرَقَ adalah na't yang menerangkan الْقَلَمَ."
    },
    {
      "id": 10,
      "prompt": "Apa makna sifat yang didengar pada frasa حَدِيقَةٌ وَاسِعَةٌ?",
      "audioText": "هَذِهِ حَدِيقَةٌ وَاسِعَةٌ.",
      "options": [
        "Taman yang sempit",
        "Taman yang luas",
        "Taman yang jauh",
        "Taman yang bersih"
      ],
      "answer": 1,
      "analysis": "وَاسِعَةٌ berarti luas dan menjadi sifat bagi حَدِيقَةٌ."
    }
  ],
  "7": [
    {
      "id": 1,
      "prompt": "Kata yang menjadi mudhaf ilaih dalam kalimat yang terdengar adalah ...",
      "audioText": "كِتَابُ الطَّالِبِ جَدِيدٌ.",
      "options": [
        "كِتَابُ",
        "الطَّالِبِ",
        "جَدِيدٌ",
        "الْكِتَابُ"
      ],
      "answer": 1,
      "analysis": "الطَّالِبِ adalah mudhaf ilaih karena menjadi isim kedua dalam susunan idhafah كِتَابُ الطَّالِبِ."
    },
    {
      "id": 2,
      "prompt": "Kata yang menjadi mudhaf pada kalimat tersebut adalah ...",
      "audioText": "بَابُ الْفَصْلِ مَفْتُوحٌ.",
      "options": [
        "بَابُ",
        "الْفَصْلِ",
        "مَفْتُوحٌ",
        "الْفَصْلَ"
      ],
      "answer": 0,
      "analysis": "بَابُ adalah mudhaf, yaitu isim pertama dalam susunan idhafah."
    },
    {
      "id": 3,
      "prompt": "Apa makna frasa yang kamu dengar?",
      "audioText": "مِفْتَاحُ الْبَيْتِ.",
      "options": [
        "Pintu rumah",
        "Kunci rumah",
        "Atap rumah",
        "Halaman rumah"
      ],
      "answer": 1,
      "analysis": "مِفْتَاحُ الْبَيْتِ berarti kunci rumah; الْبَيْتِ menjadi mudhaf ilaih."
    },
    {
      "id": 4,
      "prompt": "Kata yang menjadi mudhaf ilaih adalah ...",
      "audioText": "مُدِيرُ الْمَدْرَسَةِ حَاضِرٌ.",
      "options": [
        "مُدِيرُ",
        "الْمَدْرَسَةِ",
        "حَاضِرٌ",
        "الْمُدِيرُ"
      ],
      "answer": 1,
      "analysis": "الْمَدْرَسَةِ adalah mudhaf ilaih yang menerangkan مُدِيرُ."
    },
    {
      "id": 5,
      "prompt": "Tas yang disebut dalam frasa tersebut merupakan milik siapa?",
      "audioText": "حَقِيبَةُ الْمُعَلِّمَةِ.",
      "options": [
        "Murid laki-laki",
        "Guru perempuan",
        "Kepala sekolah",
        "Dua orang murid"
      ],
      "answer": 1,
      "analysis": "الْمُعَلِّمَةِ berarti guru perempuan sehingga frasa tersebut bermakna tas guru perempuan."
    },
    {
      "id": 6,
      "prompt": "Kata yang menjadi mudhaf dalam kalimat yang terdengar adalah ...",
      "audioText": "سَاحَةُ الْمَدْرَسَةِ وَاسِعَةٌ.",
      "options": [
        "سَاحَةُ",
        "الْمَدْرَسَةِ",
        "وَاسِعَةٌ",
        "الْمَدْرَسَةُ"
      ],
      "answer": 0,
      "analysis": "سَاحَةُ adalah mudhaf karena berada di posisi pertama pada susunan idhafah."
    },
    {
      "id": 7,
      "prompt": "Kata yang menjadi mudhaf ilaih adalah ...",
      "audioText": "قَلَمُ الْوَلَدِ مَكْسُورٌ.",
      "options": [
        "قَلَمُ",
        "الْوَلَدِ",
        "مَكْسُورٌ",
        "الْقَلَمُ"
      ],
      "answer": 1,
      "analysis": "الْوَلَدِ adalah mudhaf ilaih yang menerangkan kepemilikan atau penyandaran pada قَلَمُ."
    },
    {
      "id": 8,
      "prompt": "Apa hubungan makna dalam frasa yang terdengar?",
      "audioText": "مَكْتَبَةُ الْجَامِعَةِ كَبِيرَةٌ.",
      "options": [
        "Perpustakaan universitas",
        "Universitas perpustakaan",
        "Buku universitas",
        "Guru perpustakaan"
      ],
      "answer": 0,
      "analysis": "مَكْتَبَةُ الْجَامِعَةِ berarti perpustakaan universitas."
    },
    {
      "id": 9,
      "prompt": "Milik siapakah buku catatan dalam percakapan tersebut?",
      "audioText": "لِمَنْ هَذَا الدَّفْتَرُ؟ هَذَا دَفْتَرُ فَاطِمَةَ.",
      "options": [
        "Ali",
        "Ahmad",
        "Fatimah",
        "Guru"
      ],
      "answer": 2,
      "analysis": "Jawaban دَفْتَرُ فَاطِمَةَ berarti buku catatan milik Fatimah."
    },
    {
      "id": 10,
      "prompt": "Kata pertama dalam frasa yang didengar berkedudukan sebagai ...",
      "audioText": "نَافِذَةُ الْغُرْفَةِ مَفْتُوحَةٌ.",
      "options": [
        "Mudhaf",
        "Mudhaf ilaih",
        "Khabar Inna",
        "Fi'il"
      ],
      "answer": 0,
      "analysis": "نَافِذَةُ adalah mudhaf karena menjadi isim pertama yang disandarkan kepada الْغُرْفَةِ."
    }
  ],
  "8": [
    {
      "id": 1,
      "prompt": "Kata yang menjadi na't dalam kalimat yang terdengar adalah ...",
      "audioText": "جَاءَ الْمُعَلِّمُ الْجَدِيدُ.",
      "options": [
        "جَاءَ",
        "الْمُعَلِّمُ",
        "الْجَدِيدُ",
        "الْمُعَلِّمَ"
      ],
      "answer": 2,
      "analysis": "الْجَدِيدُ adalah na't yang menerangkan الْمُعَلِّمُ."
    },
    {
      "id": 2,
      "prompt": "Huruf athaf yang terdengar dalam kalimat adalah ...",
      "audioText": "حَضَرَ عَلِيٌّ وَحَسَنٌ.",
      "options": [
        "حَضَرَ",
        "عَلِيٌّ",
        "وَ",
        "حَسَنٌ"
      ],
      "answer": 2,
      "analysis": "وَ adalah huruf athaf yang menghubungkan عَلِيٌّ dan حَسَنٌ."
    },
    {
      "id": 3,
      "prompt": "Kata yang berfungsi sebagai taukid dalam kalimat adalah ...",
      "audioText": "جَاءَ الْمُدِيرُ نَفْسُهُ.",
      "options": [
        "جَاءَ",
        "الْمُدِيرُ",
        "نَفْسُهُ",
        "الْمُدِيرَ"
      ],
      "answer": 2,
      "analysis": "نَفْسُهُ berfungsi sebagai taukid untuk menegaskan bahwa kepala sekolah itu sendiri yang datang."
    },
    {
      "id": 4,
      "prompt": "Kata yang menjadi badal dalam kalimat yang terdengar adalah ...",
      "audioText": "زَارَنِي أَخُوكَ خَالِدٌ.",
      "options": [
        "زَارَنِي",
        "أَخُوكَ",
        "خَالِدٌ",
        "نِي"
      ],
      "answer": 2,
      "analysis": "خَالِدٌ menjadi badal yang menjelaskan siapa أَخُوكَ yang dimaksud."
    },
    {
      "id": 5,
      "prompt": "Na't pada kalimat yang terdengar adalah ...",
      "audioText": "رَأَيْتُ الطَّالِبَ الْمُجْتَهِدَ.",
      "options": [
        "رَأَيْتُ",
        "الطَّالِبَ",
        "الْمُجْتَهِدَ",
        "الطُّلَّابُ"
      ],
      "answer": 2,
      "analysis": "الْمُجْتَهِدَ adalah na't yang mengikuti الطَّالِبَ dalam keadaan manshub."
    },
    {
      "id": 6,
      "prompt": "Jenis tabi' yang ditandai dengan penghubung وَ adalah ...",
      "audioText": "مَرَرْتُ بِمُحَمَّدٍ وَعَلِيٍّ.",
      "options": [
        "Na't",
        "Athaf",
        "Taukid",
        "Badal"
      ],
      "answer": 1,
      "analysis": "Susunan وَعَلِيٍّ menunjukkan athaf karena isim kedua dihubungkan dengan huruf وَ."
    },
    {
      "id": 7,
      "prompt": "Kata yang menjadi taukid dalam kalimat adalah ...",
      "audioText": "جَاءَ الْقَوْمُ كُلُّهُمْ.",
      "options": [
        "جَاءَ",
        "الْقَوْمُ",
        "كُلُّهُمْ",
        "الْقَوْمَ"
      ],
      "answer": 2,
      "analysis": "كُلُّهُمْ adalah taukid yang menegaskan keseluruhan الْقَوْمُ."
    },
    {
      "id": 8,
      "prompt": "Kata yang dihubungkan dengan الْمُعَلِّمِ melalui athaf adalah ...",
      "audioText": "سَلَّمْتُ عَلَى الْمُعَلِّمِ وَالْمُدِيرِ.",
      "options": [
        "سَلَّمْتُ",
        "عَلَى",
        "الْمُعَلِّمِ",
        "الْمُدِيرِ"
      ],
      "answer": 3,
      "analysis": "الْمُدِيرِ dihubungkan dengan الْمُعَلِّمِ menggunakan huruf athaf وَ."
    },
    {
      "id": 9,
      "prompt": "Nama yang menjelaskan kata الطَّبِيبُ dalam kalimat adalah ...",
      "audioText": "جَاءَ الطَّبِيبُ أَحْمَدُ.",
      "options": [
        "جَاءَ",
        "الطَّبِيبُ",
        "أَحْمَدُ",
        "الطَّبِيبَ"
      ],
      "answer": 2,
      "analysis": "أَحْمَدُ menjadi badal yang menjelaskan identitas الطَّبِيبُ."
    },
    {
      "id": 10,
      "prompt": "Kata yang menegaskan bahwa guru perempuan itu sendiri hadir adalah ...",
      "audioText": "حَضَرَتِ الْمُعَلِّمَةُ نَفْسُهَا.",
      "options": [
        "حَضَرَتْ",
        "الْمُعَلِّمَةُ",
        "نَفْسُهَا",
        "الْمُعَلِّمَاتُ"
      ],
      "answer": 2,
      "analysis": "نَفْسُهَا merupakan taukid yang menegaskan الْمُعَلِّمَةُ."
    }
  ]
}
