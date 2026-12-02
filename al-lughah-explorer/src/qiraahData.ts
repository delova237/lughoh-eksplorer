export type QiraahAnalysis = {
  title: string
  detail: string
}
export type QiraahLesson = {
  id: number
  intro: string
  focus: string
  passage: string
  translation: string
  analysis: QiraahAnalysis[]
  example: string
  exampleTitle: string
  exampleExplanation: string
  takeaways: string[]
}

export const qiraahLessons: QiraahLesson[] = [
  {
    id: 1,
    intro: "Baca situasi kelas berikut, lalu temukan bagaimana isim menjadi pokok pembicaraan dan khabar menyempurnakan maknanya.",
    focus: "Mubtada dan khabar",
    passage: "الْفَصْلُ نَظِيفٌ. الطَّالِبَانِ مُجْتَهِدَانِ. الْمُعَلِّمَةُ حَاضِرَةٌ. الْكُتُبُ مُرَتَّبَةٌ عَلَى الرُّفُوفِ.",
    translation: "Kelas itu bersih. Dua siswa itu rajin. Guru perempuan itu hadir. Buku-buku tersusun rapi di rak.",
    analysis: [
      {title:"Kenali mubtada",detail:"Mubtada adalah isim yang menjadi pokok pembicaraan. Pada الْفَصْلُ نَظِيفٌ, kata الْفَصْلُ menjadi mubtada karena hal yang dibicarakan adalah kelas."},
      {title:"Temukan khabar",detail:"Khabar memberi informasi tentang mubtada. Kata نَظِيفٌ menjelaskan keadaan الْفَصْلُ sehingga makna kalimat menjadi lengkap."},
      {title:"Perhatikan i'rab",detail:"Pada jumlah ismiyyah dasar, mubtada dan khabar sama-sama marfu'. Isim mufrad umumnya ditandai dhammah, sedangkan bentuk mutsanna seperti الطَّالِبَانِ dan مُجْتَهِدَانِ ditandai alif."},
      {title:"Cermati kesesuaian",detail:"Khabar perlu sesuai dengan mubtada dalam konteks kalimat. Pada الْكُتُبُ مُرَتَّبَةٌ, kata مُرَتَّبَةٌ berbentuk mufrad muannats sebagai khabar bagi jamak benda nonmanusia."}
    ],
    example: "الطَّالِبَانِ مُجْتَهِدَانِ",
    exampleTitle: "Jumlah ismiyyah dengan mutsanna",
    exampleExplanation: "الطَّالِبَانِ adalah mubtada berbentuk mutsanna dan مُجْتَهِدَانِ adalah khabar yang juga berbentuk mutsanna. Keduanya marfu' dengan tanda alif.",
    takeaways: [
      "Jumlah ismiyyah dasar diawali isim.",
      "Mubtada menjadi pokok pembicaraan, sedangkan khabar memberi informasi.",
      "Mubtada dan khabar pada susunan dasar berstatus marfu'."
    ]
  },
  {
    id: 2,
    intro: "Ikuti kegiatan seorang siswa dari berangkat ke sekolah hingga mengerjakan tugas. Perhatikan kata kerja, pelaku, dan objeknya.",
    focus: "Fi'il, fa'il, dan maf'ul bih",
    passage: "ذَهَبَ الطَّالِبُ إِلَى الْمَدْرَسَةِ. فَتَحَ الطَّالِبُ الْكِتَابَ، وَقَرَأَ الطَّالِبُ الدَّرْسَ، ثُمَّ كَتَبَ الطَّالِبُ الْوَاجِبَ فِي الدَّفْتَرِ.",
    translation: "Siswa itu pergi ke sekolah. Siswa itu membuka buku, membaca pelajaran, kemudian menulis tugas di dalam buku tulis.",
    analysis: [
      {title:"Kalimat dimulai dengan fi'il",detail:"Jumlah fi'liyyah pada susunan dasarnya diawali fi'il atau kata kerja. ذَهَبَ, فَتَحَ, قَرَأَ, dan كَتَبَ merupakan fi'il madhi yang menunjukkan pekerjaan telah terjadi."},
      {title:"Temukan fa'il",detail:"Fa'il adalah pelaku pekerjaan. Pada ذَهَبَ الطَّالِبُ, kata الطَّالِبُ menjadi fa'il karena siswa itulah yang melakukan pekerjaan pergi."},
      {title:"Kenali maf'ul bih",detail:"Maf'ul bih merupakan objek yang dikenai pekerjaan. Pada فَتَحَ الطَّالِبُ الْكِتَابَ, kata الْكِتَابَ menjadi maf'ul bih dan berstatus manshub."},
      {title:"Bedakan pelaku dan objek",detail:"Fa'il pada susunan dasar berstatus marfu', sedangkan maf'ul bih berstatus manshub. Jangan menentukan fungsi kata hanya dari urutannya; perhatikan hubungan maknanya dengan fi'il."}
    ],
    example: "فَتَحَ الطَّالِبُ الْكِتَابَ",
    exampleTitle: "Fi'il, fa'il, dan maf'ul bih",
    exampleExplanation: "فَتَحَ adalah fi'il, الطَّالِبُ adalah fa'il yang melakukan pekerjaan, dan الْكِتَابَ adalah maf'ul bih yang dikenai pekerjaan membuka.",
    takeaways: [
      "Jumlah fi'liyyah pada susunan dasar diawali fi'il.",
      "Fa'il adalah pelaku dan berstatus marfu'.",
      "Maf'ul bih adalah objek dan berstatus manshub."
    ]
  },
  {
    id: 3,
    intro: "Bacalah perubahan keadaan cuaca dan siswa. Amati bagaimana كَانَ memengaruhi isim dan khabarnya.",
    focus: "Isim Kana dan khabar Kana",
    passage: "كَانَ الْجَوُّ جَمِيلًا فِي الصَّبَاحِ. وَكَانَ الطَّالِبُ نَشِيطًا فِي الْفَصْلِ.",
    translation: "Cuaca itu indah pada pagi hari. Siswa itu dahulu aktif di kelas.",
    analysis: [
      {title:"Pahami fungsi Kana",detail:"كَانَ dan saudara-saudaranya termasuk fi'il nāqiṣ yang masuk ke jumlah ismiyyah dan mengubah kedudukan i'rab unsur-unsurnya."},
      {title:"Isim Kana tetap marfu'",detail:"Mubtada setelah dimasuki كَانَ disebut isim Kana. Pada كَانَ الْجَوُّ جَمِيلًا, الْجَوُّ adalah isim Kana dan tetap berstatus marfu'."},
      {title:"Khabar Kana menjadi manshub",detail:"Khabar yang semula menerangkan mubtada disebut khabar Kana dan berstatus manshub. Kata جَمِيلًا menjadi khabar Kana dengan tanda fathah."},
      {title:"Bandingkan susunannya",detail:"Tanpa Kana: الْجَوُّ جَمِيلٌ. Dengan Kana: كَانَ الْجَوُّ جَمِيلًا. Perubahan terlihat pada khabar, dari marfu' menjadi manshub."}
    ],
    example: "كَانَ الْجَوُّ جَمِيلًا",
    exampleTitle: "Perubahan setelah Kana",
    exampleExplanation: "الْجَوُّ merupakan isim Kana yang marfu', sedangkan جَمِيلًا merupakan khabar Kana yang manshub. Perhatikan perubahan harakat akhir pada khabar.",
    takeaways: [
      "Kana masuk ke jumlah ismiyyah.",
      "Isim Kana tetap marfu'.",
      "Khabar Kana berubah menjadi manshub."
    ]
  },
  {
    id: 4,
    intro: "Baca pernyataan tentang ilmu dan siswa. Perhatikan perbedaan pengaruh إِنَّ dengan كَانَ.",
    focus: "Isim Inna dan khabar Inna",
    passage: "إِنَّ الْعِلْمَ نُورٌ. وَإِنَّ الطَّالِبَ الْمُجْتَهِدَ مَحْبُوبٌ عِنْدَ مُعَلِّمِهِ.",
    translation: "Sesungguhnya ilmu adalah cahaya. Sesungguhnya siswa yang rajin dicintai oleh gurunya.",
    analysis: [
      {title:"Kenali Inna dan saudara-saudaranya",detail:"إِنَّ termasuk kelompok huruf yang masuk ke jumlah ismiyyah untuk memberi penegasan. Isim yang mengikutinya disebut isim Inna, sedangkan unsur pemberi informasinya disebut khabar Inna."},
      {title:"Isim Inna berstatus manshub",detail:"Pada إِنَّ الْعِلْمَ نُورٌ, kata الْعِلْمَ adalah isim Inna. Kedudukannya manshub dan pada isim mufrad ditandai fathah."},
      {title:"Khabar Inna tetap marfu'",detail:"Kata نُورٌ adalah khabar Inna yang memberikan informasi tentang الْعِلْمَ. Khabar Inna berstatus marfu'."},
      {title:"Jangan tertukar dengan Kana",detail:"Inna menjadikan isimnya manshub dan khabarnya marfu'. Sebaliknya, Kana menjadikan isimnya marfu' dan khabarnya manshub."}
    ],
    example: "إِنَّ الْعِلْمَ نُورٌ",
    exampleTitle: "Susunan Inna dan khabarnya",
    exampleExplanation: "الْعِلْمَ adalah isim Inna yang manshub, sedangkan نُورٌ adalah khabar Inna yang marfu'. Perubahan ini merupakan ciri penting إِنَّ.",
    takeaways: [
      "Inna berfungsi memberi penegasan pada jumlah ismiyyah.",
      "Isim Inna berstatus manshub.",
      "Khabar Inna berstatus marfu'."
    ]
  },
  {
    id: 5,
    intro: "Ikuti rutinitas siswa dari pagi hingga berada di kelas. Temukan keterangan waktu dan tempat dalam bacaan.",
    focus: "Zharaf zaman dan zharaf makan",
    passage: "يَسْتَيْقِظُ الطَّالِبُ صَبَاحًا. وَيَجْلِسُ أَمَامَ الْمُعَلِّمِ. وَيَقْرَأُ الْكِتَابَ بَعْدَ الظُّهْرِ.",
    translation: "Siswa itu bangun pada pagi hari. Ia duduk di depan guru. Ia membaca buku setelah waktu zuhur.",
    analysis: [
      {title:"Zharaf zaman menjawab kapan",detail:"Zharaf zaman menerangkan waktu berlangsungnya suatu perbuatan. صَبَاحًا dan بَعْدَ الظُّهْرِ menunjukkan waktu terjadinya kegiatan."},
      {title:"Zharaf makan menjawab di mana",detail:"Zharaf makan menerangkan tempat berlangsungnya suatu perbuatan. أَمَامَ الْمُعَلِّمِ menunjukkan posisi duduk, yaitu di depan guru."},
      {title:"Perhatikan kedudukan i'rab",detail:"Zharaf pada contoh tersebut berfungsi sebagai maf'ul fih dan berstatus manshub. Tanda manshub pada isim mufrad umumnya fathah."},
      {title:"Cermati susunan idhafah",detail:"Pada بَعْدَ الظُّهْرِ, kata بَعْدَ merupakan zharaf sekaligus mudhaf, sedangkan الظُّهْرِ menjadi mudhaf ilaih yang majrur."}
    ],
    example: "يَجْلِسُ الطَّالِبُ أَمَامَ الْمُعَلِّمِ",
    exampleTitle: "Keterangan tempat",
    exampleExplanation: "أَمَامَ menunjukkan tempat duduk siswa, yaitu di depan guru. Kata tersebut berfungsi sebagai zharaf makan dan berstatus manshub.",
    takeaways: [
      "Zharaf zaman menjelaskan kapan kegiatan berlangsung.",
      "Zharaf makan menjelaskan di mana kegiatan berlangsung.",
      "Zharaf pada fungsi maf'ul fih umumnya berstatus manshub."
    ]
  },
  {
    id: 6,
    intro: "Perhatikan kata sifat yang menerangkan buku, gambar, dan sekolah. Temukan kesesuaian antara na't dan man'ut.",
    focus: "Kesesuaian na't dan man'ut",
    passage: "قَرَأَتِ الطَّالِبَةُ كِتَابًا مُفِيدًا. وَشَاهَدَتْ صُورَةً جَمِيلَةً. وَزَارَتِ الْمَدْرَسَةَ الْكَبِيرَةَ.",
    translation: "Siswi itu membaca sebuah buku yang bermanfaat. Ia melihat sebuah gambar yang indah. Ia mengunjungi sekolah yang besar.",
    analysis: [
      {title:"Bedakan man'ut dan na't",detail:"Man'ut adalah isim yang diterangkan, sedangkan na't adalah kata sifat yang menerangkannya. Pada كِتَابًا مُفِيدًا, كِتَابًا adalah man'ut dan مُفِيدًا adalah na't."},
      {title:"Cocokkan i'rab",detail:"Na't mengikuti man'ut dalam i'rab. Karena كِتَابًا berstatus manshub, مُفِيدًا juga manshub."},
      {title:"Cocokkan jenis dan jumlah",detail:"Na't mengikuti man'ut dalam jenis (mudzakkar atau muannats) dan jumlah (mufrad, mutsanna, atau jamak). صُورَةً جَمِيلَةً sama-sama muannats mufrad."},
      {title:"Cocokkan ma'rifah dan nakirah",detail:"Na't mengikuti status ma'rifah atau nakirah man'ut. الْمَدْرَسَةَ الْكَبِيرَةَ sama-sama ma'rifah karena keduanya menggunakan ال."}
    ],
    example: "كِتَابًا مُفِيدًا",
    exampleTitle: "Na't mengikuti man'ut",
    exampleExplanation: "كِتَابًا adalah man'ut dan مُفِيدًا adalah na't. Keduanya mudzakkar, mufrad, nakirah, serta manshub sehingga sesuai dalam empat aspek.",
    takeaways: [
      "Man'ut adalah isim yang disifati; na't adalah sifatnya.",
      "Na't mengikuti man'ut dalam i'rab, jenis, dan jumlah.",
      "Na't juga mengikuti status ma'rifah atau nakirah man'ut."
    ]
  },
  {
    id: 7,
    intro: "Bacalah beberapa benda yang berkaitan dengan pemilik atau bagiannya. Amati hubungan dua isim dalam susunan idhafah.",
    focus: "Mudhaf dan mudhaf ilaih",
    passage: "كِتَابُ الطَّالِبِ جَدِيدٌ. حَقِيبَةُ الْمُعَلِّمَةِ عَلَى الْمَكْتَبِ. بَابُ الْفَصْلِ مَفْتُوحٌ.",
    translation: "Buku siswa itu baru. Tas guru perempuan berada di atas meja. Pintu kelas itu terbuka.",
    analysis: [
      {title:"Pahami hubungan idhafah",detail:"Idhafah adalah susunan dua isim atau lebih yang menunjukkan penyandaran, kekhususan, atau kepemilikan. Pada كِتَابُ الطَّالِبِ, susunan tersebut menunjukkan hubungan buku dengan siswa."},
      {title:"Isim pertama adalah mudhaf",detail:"كِتَابُ merupakan mudhaf. Mudhaf berada di awal susunan dan tidak menerima tanwin ketika menjadi bagian idhafah."},
      {title:"Isim kedua adalah mudhaf ilaih",detail:"الطَّالِبِ merupakan mudhaf ilaih dan berstatus majrur. Tanda kasrah tampak pada akhir kata الطَّالِبِ."},
      {title:"Perhatikan ال dan tanwin",detail:"Mudhaf pada susunan idhafah tidak memakai ال dan tidak menerima tanwin. Mudhaf ilaih dapat berupa isim ma'rifah atau nakirah sesuai konteks."}
    ],
    example: "كِتَابُ الطَّالِبِ",
    exampleTitle: "Susunan kepemilikan",
    exampleExplanation: "كِتَابُ adalah mudhaf, sedangkan الطَّالِبِ adalah mudhaf ilaih yang majrur. Maknanya adalah buku milik siswa atau buku siswa.",
    takeaways: [
      "Idhafah menghubungkan dua isim dalam hubungan penyandaran.",
      "Isim pertama disebut mudhaf dan tidak bertanwin.",
      "Isim kedua disebut mudhaf ilaih dan berstatus majrur."
    ]
  },
  {
    id: 8,
    intro: "Temukan empat bentuk unsur pengikut dalam kalimat: sifat, penghubung, penegasan, dan pengganti.",
    focus: "Na't, athaf, taukid, dan badal",
    passage: "جَاءَ الطَّالِبُ الْمُجْتَهِدُ. حَضَرَ مُحَمَّدٌ وَعَلِيٌّ. حَضَرَ الْمُدِيرُ نَفْسُهُ. جَاءَ أَخُوكَ مُحَمَّدٌ.",
    translation: "Siswa yang rajin itu datang. Muhammad dan Ali hadir. Kepala sekolah itu sendiri hadir. Saudaramu, Muhammad, datang.",
    analysis: [
      {title:"Na't menerangkan isim",detail:"Pada الطَّالِبُ الْمُجْتَهِدُ, kata الْمُجْتَهِدُ menjadi na't yang menerangkan الطَّالِبُ dan mengikuti i'rabnya."},
      {title:"Athaf menghubungkan unsur",detail:"Pada مُحَمَّدٌ وَعَلِيٌّ, kata عَلِيٌّ dihubungkan dengan مُحَمَّدٌ melalui huruf athaf وَ dan mengikuti kedudukan i'rabnya."},
      {title:"Taukid memberi penegasan",detail:"Pada الْمُدِيرُ نَفْسُهُ, kata نَفْسُهُ menegaskan الْمُدِيرُ. Taukid mengikuti i'rab kata yang ditegaskan."},
      {title:"Badal menjelaskan pengganti",detail:"Pada أَخُوكَ مُحَمَّدٌ, kata مُحَمَّدٌ menjelaskan siapa yang dimaksud dengan أَخُوكَ. Badal mengikuti i'rab mubdal minhu."}
    ],
    example: "جَاءَ الطَّالِبُ الْمُجْتَهِدُ",
    exampleTitle: "Contoh na't dalam tawaabi",
    exampleExplanation: "الْمُجْتَهِدُ merupakan na't yang mengikuti الطَّالِبُ dalam kedudukan rafa'. Keduanya menjadi bagian dari jumlah fi'liyyah yang diawali جَاءَ.",
    takeaways: [
      "Tawaabi mencakup na't, athaf, taukid, dan badal.",
      "Unsur tabi' mengikuti i'rab unsur yang diikutinya.",
      "Kenali fungsi setiap unsur agar tidak tertukar antara sifat, penghubung, penegasan, dan pengganti."
    ]
  }
]
