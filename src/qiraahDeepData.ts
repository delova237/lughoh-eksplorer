export type QiraahRule = { title: string; detail: string }
export type QiraahRuleRow = { term: string; function: string; irab: string }
export type QiraahExample = {
  arabic: string
  translation: string
  focus: string
  analysis: string
  parts: QiraahRuleRow[]
}
export type QiraahDeepContent = {
  id: number
  definition: string
  theory: QiraahRule[]
  ruleTable: QiraahRuleRow[]
  examples: QiraahExample[]
  fawaid: string[]
}

export const qiraahDeepContent: QiraahDeepContent[] = [
  {
    id: 1,
    definition: "Jumlah ismiyyah (الْجُمْلَةُ الِاسْمِيَّةُ) adalah susunan kalimat yang pokok pembicaraannya berupa isim. Dalam pola dasar, jumlah ismiyyah terdiri atas mubtada (الْمُبْتَدَأُ), yaitu unsur yang dibicarakan, dan khabar (الْخَبَرُ), yaitu informasi yang menjelaskan mubtada. Keduanya membentuk makna yang utuh dan pada pola dasar sama-sama berstatus marfu'.",
    theory: [
      {title:"1. Mubtada: pokok pembicaraan",detail:"Mubtada adalah isim yang menjadi pokok pembicaraan. Pada الْفَصْلُ نَظِيفٌ, yang sedang dibicarakan adalah الْفَصْلُ (kelas), sehingga kata itu menjadi mubtada. Mubtada sering berupa isim ma'rifah, misalnya isim yang memakai ال atau nama orang. Namun, dalam susunan tertentu mubtada dapat berupa isim nakirah."},
      {title:"2. Khabar: informasi yang menyempurnakan makna",detail:"Khabar memberi informasi tentang mubtada. Pada الْفَصْلُ نَظِيفٌ, نَظِيفٌ menjelaskan keadaan kelas. Khabar membuat makna kalimat menjadi lengkap; tanpa khabar, pendengar belum mengetahui informasi apa yang ingin disampaikan tentang mubtada."},
      {title:"3. I'rab mubtada dan khabar",detail:"Pada pola dasar, mubtada dan khabar berstatus marfu'. Tanda rafa' tidak selalu dhammah: isim mutsanna menggunakan alif, jamak mudzakkar salim menggunakan waw, sedangkan isim mufrad dan jamak muannats salim umumnya menggunakan dhammah."},
      {title:"4. Tiga bentuk khabar",detail:"Khabar dapat berupa khabar mufrad (bukan kalimat atau syibhul-jumlah), jumlah ismiyyah/fi'liyyah, atau syibhul-jumlah berupa jar-majrur dan zharaf. Istilah khabar mufrad dalam Nahwu tidak berarti harus bermakna satu orang atau satu benda; khabar mutsanna dan jamak juga termasuk khabar mufrad selama bukan berupa kalimat."},
      {title:"5. Khabar muqaddam dan mubtada mu'akhkhar",detail:"Khabar dapat didahulukan, misalnya فِي الْفَصْلِ طُلَّابٌ. Frasa فِي الْفَصْلِ menjadi khabar muqaddam, sedangkan طُلَّابٌ menjadi mubtada mu'akhkhar. Pola ini lazim ketika khabar berupa jar-majrur atau zharaf."}
    ],
    ruleTable: [
      {term:"Mubtada",function:"Pokok yang dibicarakan",irab:"Marfu'"},
      {term:"Khabar mufrad",function:"Informasi berupa isim, bukan kalimat/frasa",irab:"Marfu'"},
      {term:"Khabar jumlah",function:"Informasi berupa jumlah ismiyyah/fi'liyyah",irab:"Jumlah berada pada محل رفع خبر"},
      {term:"Khabar syibhul-jumlah",function:"Informasi berupa jar-majrur atau zharaf",irab:"Syibhul-jumlah berada pada محل رفع خبر"}
    ],
    examples: [
      {arabic:"الْعِلْمُ نَافِعٌ.",translation:"Ilmu itu bermanfaat.",focus:"Mubtada dan khabar mufrad",analysis:"الْعِلْمُ menjadi mubtada karena merupakan pokok pembicaraan. نَافِعٌ menjadi khabar yang menjelaskan manfaat ilmu. Keduanya marfu' dengan tanda dhammah.",parts:[{term:"الْعِلْمُ",function:"Mubtada",irab:"Marfu' dengan dhammah"},{term:"نَافِعٌ",function:"Khabar",irab:"Marfu' dengan dhammah"}]},
      {arabic:"الطَّالِبَانِ مُجْتَهِدَانِ.",translation:"Dua siswa itu rajin.",focus:"Mubtada dan khabar mutsanna",analysis:"الطَّالِبَانِ adalah mubtada berbentuk mutsanna. مُجْتَهِدَانِ adalah khabar yang juga berbentuk mutsanna. Tanda rafa' pada keduanya adalah alif, bukan dhammah.",parts:[{term:"الطَّالِبَانِ",function:"Mubtada mutsanna",irab:"Marfu' dengan alif"},{term:"مُجْتَهِدَانِ",function:"Khabar mutsanna",irab:"Marfu' dengan alif"}]},
      {arabic:"الْمُعَلِّمَاتُ مُخْلِصَاتٌ.",translation:"Para guru perempuan itu tulus.",focus:"Jamak muannats salim",analysis:"الْمُعَلِّمَاتُ menjadi mubtada berbentuk jamak muannats salim. مُخْلِصَاتٌ menjadi khabar. Keduanya marfu' dengan dhammah.",parts:[{term:"الْمُعَلِّمَاتُ",function:"Mubtada",irab:"Marfu' dengan dhammah"},{term:"مُخْلِصَاتٌ",function:"Khabar",irab:"Marfu' dengan dhammah"}]},
      {arabic:"الْكِتَابُ عَلَى الْمَكْتَبِ.",translation:"Buku itu berada di atas meja.",focus:"Khabar berbentuk jar-majrur",analysis:"الْكِتَابُ adalah mubtada. عَلَى الْمَكْتَبِ merupakan jar-majrur yang menjadi syibhul-jumlah dan berfungsi sebagai khabar pada محل رفع خبر. الْمَكْتَبِ majrur karena didahului huruf jar عَلَى.",parts:[{term:"الْكِتَابُ",function:"Mubtada",irab:"Marfu' dengan dhammah"},{term:"عَلَى الْمَكْتَبِ",function:"Khabar syibhul-jumlah",irab:"في محل رفع خبر; الْمَكْتَبِ majrur"}]},
      {arabic:"فِي الْفَصْلِ طُلَّابٌ.",translation:"Di dalam kelas terdapat beberapa siswa.",focus:"Khabar muqaddam",analysis:"فِي الْفَصْلِ diletakkan lebih dahulu sebagai khabar muqaddam. طُلَّابٌ menjadi mubtada mu'akhkhar yang marfu'. Contoh ini menunjukkan bahwa jumlah ismiyyah tidak selalu diawali mubtada.",parts:[{term:"فِي الْفَصْلِ",function:"Khabar muqaddam",irab:"Syibhul-jumlah في محل رفع خبر"},{term:"طُلَّابٌ",function:"Mubtada mu'akhkhar",irab:"Marfu' dengan dhammah"}]}
    ],
    fawaid: [
      "Mubtada sering berupa isim ma'rifah dan khabar sering berupa isim nakirah, tetapi pola ini bukan aturan mutlak.",
      "Khabar mufrad dalam istilah Nahwu berarti bukan berupa jumlah atau syibhul-jumlah; bukan berarti harus berbentuk tunggal secara jumlah.",
      "Jangan menentukan fungsi kata hanya dari urutannya. Pada فِي الْفَصْلِ طُلَّابٌ, khabar muncul sebelum mubtada.",
      "Jika khabar berupa jumlah, biasanya terdapat dhamir penghubung yang kembali kepada mubtada, misalnya الطَّالِبُ يَقْرَأُ دَرْسَهُ."
    ]
  },
  {
    id: 2,
    definition: "Jumlah fi'liyyah (الْجُمْلَةُ الْفِعْلِيَّةُ) adalah kalimat yang diawali fi'il atau kata kerja. Fi'il menyatakan tindakan, kejadian, atau keadaan. Dalam susunan aktif yang umum, fi'il diikuti fa'il (الْفَاعِلُ) sebagai pelaku. Jika fi'il bersifat muta'addi atau membutuhkan objek, kalimat dapat dilengkapi maf'ul bih (الْمَفْعُولُ بِهِ), yaitu unsur yang dikenai pekerjaan.",
    theory: [
      {title:"1. Tiga jenis fi'il",detail:"Fi'il madhi menunjukkan perbuatan yang telah terjadi, misalnya كَتَبَ (telah menulis). Fi'il mudhari' menunjukkan perbuatan yang sedang atau akan terjadi, misalnya يَكْتُبُ (sedang/akan menulis). Fi'il amr menyatakan perintah, misalnya اُكْتُبْ (tulislah!)."},
      {title:"2. Fa'il sebagai pelaku",detail:"Fa'il adalah isim atau dhamir yang melakukan pekerjaan. Pada كَتَبَ الطَّالِبُ الدَّرْسَ, الطَّالِبُ menjadi fa'il karena siswa itulah yang menulis. Fa'il pada kalimat aktif berstatus marfu'; tanda rafa'-nya mengikuti jenis isim."},
      {title:"3. Fa'il dapat berupa dhamir tersembunyi",detail:"Pelaku tidak selalu ditulis sebagai kata terpisah. Dalam اُكْتُبِ الدَّرْسَ, fa'il berupa dhamir mustatir yang diperkirakan أَنْتَ (kamu). Karena itu, tidak semua kalimat harus menampilkan nama pelaku secara eksplisit."},
      {title:"4. Maf'ul bih sebagai objek",detail:"Maf'ul bih adalah isim yang dikenai pekerjaan dari fi'il muta'addi. Pada فَتَحَ الطَّالِبُ الْبَابَ, الْبَابَ adalah objek yang dibuka. Maf'ul bih pada bentuk dasar berstatus manshub; tanda yang umum untuk isim mufrad adalah fathah."},
      {title:"5. Fi'il lazim dan muta'addi",detail:"Fi'il lazim sudah cukup maknanya dengan fa'il dan tidak membutuhkan objek langsung, misalnya ذَهَبَ الطَّالِبُ (siswa pergi). Fi'il muta'addi dapat mengalihkan pekerjaan kepada objek, misalnya قَرَأَ الطَّالِبُ الْكِتَابَ (siswa membaca buku)."}
    ],
    ruleTable: [
      {term:"Fi'il madhi",function:"Perbuatan yang telah terjadi",irab:"Mabni"},
      {term:"Fi'il mudhari'",function:"Perbuatan sedang/akan terjadi",irab:"Mu'rab: marfu', manshub, atau majzum"},
      {term:"Fi'il amr",function:"Menyatakan perintah",irab:"Mabni"},
      {term:"Fa'il",function:"Pelaku perbuatan dalam kalimat aktif",irab:"Marfu'"},
      {term:"Maf'ul bih",function:"Objek yang dikenai perbuatan",irab:"Manshub"}
    ],
    examples: [
      {arabic:"كَتَبَ الطَّالِبُ الدَّرْسَ.",translation:"Siswa itu telah menulis pelajaran.",focus:"Fi'il madhi, fa'il, maf'ul bih",analysis:"كَتَبَ adalah fi'il madhi. الطَّالِبُ menjadi fa'il karena melakukan pekerjaan menulis. الدَّرْسَ menjadi maf'ul bih karena menjadi objek yang ditulis.",parts:[{term:"كَتَبَ",function:"Fi'il madhi",irab:"Mabni 'alal-fath"},{term:"الطَّالِبُ",function:"Fa'il",irab:"Marfu' dengan dhammah"},{term:"الدَّرْسَ",function:"Maf'ul bih",irab:"Manshub dengan fathah"}]},
      {arabic:"يَقْرَأُ مُحَمَّدٌ الْقُرْآنَ.",translation:"Muhammad sedang membaca Al-Qur'an.",focus:"Fi'il mudhari'",analysis:"يَقْرَأُ adalah fi'il mudhari'. مُحَمَّدٌ merupakan fa'il yang marfu'. الْقُرْآنَ merupakan maf'ul bih yang manshub.",parts:[{term:"يَقْرَأُ",function:"Fi'il mudhari'",irab:"Marfu' dengan dhammah"},{term:"مُحَمَّدٌ",function:"Fa'il",irab:"Marfu' dengan dhammah"},{term:"الْقُرْآنَ",function:"Maf'ul bih",irab:"Manshub dengan fathah"}]},
      {arabic:"ذَهَبَتِ فَاطِمَةُ إِلَى الْمَدْرَسَةِ.",translation:"Fatimah telah pergi ke sekolah.",focus:"Fa'il muannats dan jar-majrur",analysis:"ذَهَبَتْ adalah fi'il madhi yang disertai تاء التأنيث karena fa'il-nya perempuan. فَاطِمَةُ adalah fa'il marfu'. إِلَى الْمَدْرَسَةِ merupakan jar-majrur yang menerangkan tujuan, bukan maf'ul bih.",parts:[{term:"ذَهَبَتْ",function:"Fi'il madhi + ta ta'nits",irab:"Mabni 'alal-fath; ta ta'nits bukan fa'il"},{term:"فَاطِمَةُ",function:"Fa'il",irab:"Marfu' dengan dhammah"},{term:"إِلَى الْمَدْرَسَةِ",function:"Jar-majrur",irab:"الْمَدْرَسَةِ majrur dengan kasrah"}]},
      {arabic:"اِفْتَحِ الْبَابَ.",translation:"Bukalah pintu itu!",focus:"Fi'il amr dan fa'il tersembunyi",analysis:"اِفْتَحْ adalah fi'il amr. Pelakunya tidak ditulis terpisah, tetapi berupa dhamir mustatir yang diperkirakan أَنْتَ. الْبَابَ adalah maf'ul bih. Kasrah pada bacaan اِفْتَحِ saat disambung membantu pelafalan ketika dua huruf sukun bertemu.",parts:[{term:"اِفْتَحْ",function:"Fi'il amr",irab:"Mabni 'alal-sukun; fa'il dhamir mustatir أَنْتَ"},{term:"الْبَابَ",function:"Maf'ul bih",irab:"Manshub dengan fathah"}]},
      {arabic:"يَشْرَحُ الْمُعَلِّمُ الْقَاعِدَةَ لِلطُّلَّابِ.",translation:"Guru itu menjelaskan kaidah kepada para siswa.",focus:"Objek dan keterangan penerima",analysis:"يَشْرَحُ adalah fi'il mudhari'. الْمُعَلِّمُ menjadi fa'il, الْقَاعِدَةَ menjadi maf'ul bih, sedangkan لِلطُّلَّابِ adalah jar-majrur yang menjelaskan kepada siapa penjelasan diberikan.",parts:[{term:"يَشْرَحُ",function:"Fi'il mudhari'",irab:"Marfu' dengan dhammah"},{term:"الْمُعَلِّمُ",function:"Fa'il",irab:"Marfu' dengan dhammah"},{term:"الْقَاعِدَةَ",function:"Maf'ul bih",irab:"Manshub dengan fathah"},{term:"لِلطُّلَّابِ",function:"Jar-majrur",irab:"الطُّلَّابِ majrur dengan kasrah"}]}
    ],
    fawaid: [
      "Ta' ta'nits pada ذَهَبَتْ menunjukkan bahwa pelaku berjenis perempuan, tetapi bukan fa'il itu sendiri. Fa'il pada contoh tersebut adalah فَاطِمَةُ.",
      "Tidak semua fi'il harus memiliki maf'ul bih. Fi'il lazim seperti جَلَسَ (duduk) dapat membentuk kalimat tanpa objek langsung.",
      "Huruf jar seperti إِلَى dan لِ membuat isim sesudahnya majrur; isim tersebut tidak otomatis menjadi maf'ul bih.",
      "Fi'il mudhari' dapat berubah i'rab ketika didahului amil tertentu, misalnya لَنْ يَكْتُبَ dan لَمْ يَكْتُبْ."
    ]
  },
  {
    id: 3,
    definition: "كَانَ وَأَخَوَاتُهَا (Kana wa akhawatuha) adalah kelompok fi'il nāqiṣ nāsikh yang masuk ke jumlah ismiyyah. Disebut nāsikh karena mengubah hukum i'rab mubtada dan khabar, serta nāqiṣ karena maknanya belum sempurna tanpa khabar. Mubtada berubah nama menjadi isim Kana dan tetap marfu', sedangkan khabar menjadi khabar Kana dan manshub.",
    theory: [
      {title:"1. Makna Kana",detail:"كَانَ umumnya menunjukkan keadaan pada masa lampau. Saudara-saudaranya memberi nuansa makna lain: أَصْبَحَ (menjadi/berada pada pagi hari), أَمْسَى (memasuki petang), صَارَ (berubah menjadi), ظَلَّ (terus berada dalam keadaan), بَاتَ (berada pada malam hari), dan لَيْسَ (menafikan keadaan)."},
      {title:"2. Isim Kana tetap marfu'",detail:"Mubtada yang dimasuki Kana disebut isim Kana. Pada كَانَ الْجَوُّ جَمِيلًا, الْجَوُّ adalah isim Kana dan tetap marfu' dengan dhammah. Isim Kana dapat berupa isim zhahir atau dhamir."},
      {title:"3. Khabar Kana menjadi manshub",detail:"Khabar yang semula menerangkan mubtada berubah menjadi manshub setelah dimasuki Kana. Pada contoh tadi, جَمِيلًا adalah khabar Kana dengan tanda fathah. Jika khabar berbentuk mutsanna atau jamak mudzakkar salim, tanda nashab mengikuti kaidah bentuknya."},
      {title:"4. Bandingkan sebelum dan sesudah Kana",detail:"Bandingkan الْجَوُّ جَمِيلٌ (cuaca itu indah) dengan كَانَ الْجَوُّ جَمِيلًا (cuaca itu dahulu indah). Selain memperoleh nuansa waktu, harakat khabar berubah dari dhammah menjadi fathah."},
      {title:"5. Saudara Kana yang sering dipelajari",detail:"Kelompok ini mencakup كَانَ، أَصْبَحَ، أَمْسَى، أَضْحَى، ظَلَّ، بَاتَ، صَارَ، لَيْسَ، مَا زَالَ، مَا بَرِحَ، مَا فَتِئَ، مَا انْفَكَّ، dan مَا دَامَ. Sebagian bentuk seperti مَا زَالَ lazim didahului مَا dan memiliki ketentuan penggunaan khusus."}
    ],
    ruleTable: [
      {term:"Isim Kana",function:"Mubtada setelah dimasuki Kana",irab:"Marfu'"},
      {term:"Khabar Kana",function:"Informasi tentang isim Kana",irab:"Manshub"},
      {term:"كَانَ",function:"Keadaan lampau",irab:"Fi'il madhi nāqiṣ"},
      {term:"صَارَ",function:"Perubahan keadaan",irab:"Fi'il madhi nāqiṣ"},
      {term:"لَيْسَ",function:"Penafian keadaan",irab:"Fi'il madhi nāqiṣ"}
    ],
    examples: [
      {arabic:"كَانَ الطَّالِبُ مُجْتَهِدًا.",translation:"Siswa itu dahulu rajin.",focus:"Pola dasar Kana",analysis:"كَانَ adalah fi'il nāqiṣ. الطَّالِبُ menjadi isim Kana yang marfu', sedangkan مُجْتَهِدًا menjadi khabar Kana yang manshub.",parts:[{term:"كَانَ",function:"Fi'il nāqiṣ",irab:"Fi'il madhi mabni 'alal-fath"},{term:"الطَّالِبُ",function:"Isim Kana",irab:"Marfu' dengan dhammah"},{term:"مُجْتَهِدًا",function:"Khabar Kana",irab:"Manshub dengan fathah"}]},
      {arabic:"أَصْبَحَ الْجَوُّ مُعْتَدِلًا.",translation:"Cuaca menjadi sejuk pada pagi hari.",focus:"أَصْبَحَ dan perubahan keadaan",analysis:"أَصْبَحَ memberi makna perubahan atau keadaan pada pagi hari. الْجَوُّ menjadi isim-nya, sementara مُعْتَدِلًا menjadi khabar yang manshub.",parts:[{term:"أَصْبَحَ",function:"Fi'il nāqiṣ",irab:"Fi'il madhi mabni 'alal-fath"},{term:"الْجَوُّ",function:"Isim Ashbaha",irab:"Marfu' dengan dhammah"},{term:"مُعْتَدِلًا",function:"Khabar Ashbaha",irab:"Manshub dengan fathah"}]},
      {arabic:"صَارَ الْمَاءُ بَارِدًا.",translation:"Air itu berubah menjadi dingin.",focus:"صَارَ untuk perubahan",analysis:"صَارَ menunjukkan perubahan keadaan. الْمَاءُ merupakan isim Ṣāra yang marfu', sedangkan بَارِدًا merupakan khabarnya yang manshub.",parts:[{term:"صَارَ",function:"Fi'il nāqiṣ",irab:"Fi'il madhi mabni 'alal-fath"},{term:"الْمَاءُ",function:"Isim Ṣāra",irab:"Marfu' dengan dhammah"},{term:"بَارِدًا",function:"Khabar Ṣāra",irab:"Manshub dengan fathah"}]},
      {arabic:"لَيْسَ الْكَسَلُ مَحْمُودًا.",translation:"Malas bukanlah sesuatu yang terpuji.",focus:"لَيْسَ untuk penafian",analysis:"لَيْسَ meniadakan sifat terpuji dari الْكَسَلُ. الْكَسَلُ menjadi isim Laisa yang marfu', sedangkan مَحْمُودًا menjadi khabar Laisa yang manshub.",parts:[{term:"لَيْسَ",function:"Fi'il nāqiṣ",irab:"Mabni 'alal-fath"},{term:"الْكَسَلُ",function:"Isim Laisa",irab:"Marfu' dengan dhammah"},{term:"مَحْمُودًا",function:"Khabar Laisa",irab:"Manshub dengan fathah"}]},
      {arabic:"كَانَتِ الْمُعَلِّمَةُ حَاضِرَةً.",translation:"Guru perempuan itu dahulu hadir.",focus:"Kana dengan isim muannats",analysis:"كَانَتْ memakai تاء التأنيث karena isimnya الْمُعَلِّمَةُ berjenis muannats. الْمُعَلِّمَةُ tetap marfu' sebagai isim Kana, sedangkan حَاضِرَةً manshub sebagai khabar Kana.",parts:[{term:"كَانَتْ",function:"Fi'il nāqiṣ + ta ta'nits",irab:"Fi'il madhi mabni 'alal-fath"},{term:"الْمُعَلِّمَةُ",function:"Isim Kana",irab:"Marfu' dengan dhammah"},{term:"حَاضِرَةً",function:"Khabar Kana",irab:"Manshub dengan fathah"}]}
    ],
    fawaid: [
      "Jangan membalik kaidah Kana dengan Inna. Kana menjadikan isimnya marfu' dan khabarnya manshub; Inna menjadikan isimnya manshub dan khabarnya marfu'.",
      "لَيْسَ termasuk kelompok Kana, tetapi fungsi utamanya adalah menafikan hubungan sifat dengan isim.",
      "Pada كَانَتِ الْمُعَلِّمَةُ, kasrah pada تِ muncul ketika dibaca sambung untuk memudahkan pelafalan; hal itu tidak mengubah hukum isim dan khabar.",
      "Tidak semua saudara Kana memiliki makna waktu lampau yang sama dengan كَانَ. Perhatikan makna khusus setiap fi'il."
    ]
  },
  {
    id: 4,
    definition: "إِنَّ وَأَخَوَاتُهَا (Inna wa akhawatuha) adalah kelompok huruf nāsikhah yang masuk ke jumlah ismiyyah. Mubtada berubah nama menjadi isim Inna dan berstatus manshub, sedangkan khabar tetap marfu' dan disebut khabar Inna. Huruf-huruf ini juga memberi makna penegasan, perumpamaan, koreksi, harapan, atau angan-angan.",
    theory: [
      {title:"1. Pengaruh Inna terhadap jumlah ismiyyah",detail:"Pada الْعِلْمُ نُورٌ, mubtada الْعِلْمُ marfu' dan khabar نُورٌ marfu'. Setelah dimasuki إِنَّ menjadi إِنَّ الْعِلْمَ نُورٌ: الْعِلْمَ berubah menjadi isim Inna yang manshub, sedangkan نُورٌ tetap khabar Inna yang marfu'."},
      {title:"2. Enam huruf utama",detail:"إِنَّ dan أَنَّ bermakna sesungguhnya/bahwa; كَأَنَّ bermakna seakan-akan; لَكِنَّ bermakna tetapi; لَيْتَ bermakna andaikan; dan لَعَلَّ bermakna semoga atau barangkali. Terjemahan tetap perlu disesuaikan dengan konteks."},
      {title:"3. Isim Inna berstatus manshub",detail:"Isim setelah huruf Inna menjadi manshub. Tanda nashab dapat berupa fathah pada isim mufrad, ya' pada mutsanna dan jamak mudzakkar salim, atau kasrah pada jamak muannats salim."},
      {title:"4. Khabar Inna tetap marfu'",detail:"Khabar Inna menyampaikan informasi tentang isim Inna dan tetap berstatus marfu'. Khabar dapat berupa isim, jumlah, atau syibhul-jumlah sebagaimana khabar pada jumlah ismiyyah biasa."},
      {title:"5. Penggunaan أَنَّ dalam klausa",detail:"أَنَّ sering hadir setelah kata kerja atau ungkapan tertentu, misalnya عَلِمْتُ أَنَّ الصِّدْقَ فَضِيلَةٌ (aku mengetahui bahwa kejujuran adalah keutamaan). Klausa أَنَّ beserta isim dan khabarnya dapat menempati fungsi tertentu dalam kalimat yang lebih besar."}
    ],
    ruleTable: [
      {term:"Isim Inna",function:"Mubtada setelah dimasuki huruf Inna",irab:"Manshub"},
      {term:"Khabar Inna",function:"Informasi tentang isim Inna",irab:"Marfu'"},
      {term:"إِنَّ / أَنَّ",function:"Penegasan atau 'sesungguhnya/bahwa'",irab:"Huruf nāsikh"},
      {term:"كَأَنَّ",function:"Perumpamaan",irab:"Isim manshub; khabar marfu'"},
      {term:"لَيْتَ / لَعَلَّ",function:"Angan-angan / harapan",irab:"Isim manshub; khabar marfu'"}
    ],
    examples: [
      {arabic:"إِنَّ الْعِلْمَ نُورٌ.",translation:"Sesungguhnya ilmu adalah cahaya.",focus:"إِنَّ untuk penegasan",analysis:"إِنَّ adalah huruf nāsikh. الْعِلْمَ menjadi isim Inna yang manshub dengan fathah, sedangkan نُورٌ menjadi khabar Inna yang marfu' dengan dhammah.",parts:[{term:"إِنَّ",function:"Huruf nāsikh",irab:"Huruf mabni"},{term:"الْعِلْمَ",function:"Isim Inna",irab:"Manshub dengan fathah"},{term:"نُورٌ",function:"Khabar Inna",irab:"Marfu' dengan dhammah"}]},
      {arabic:"عَلِمْتُ أَنَّ الصِّدْقَ فَضِيلَةٌ.",translation:"Aku mengetahui bahwa kejujuran adalah keutamaan.",focus:"أَنَّ sebagai penghubung klausa",analysis:"أَنَّ memasukkan hukum Inna pada klausa sesudahnya. الصِّدْقَ menjadi isim Anna yang manshub, sedangkan فَضِيلَةٌ menjadi khabarnya yang marfu'. عَلِمْتُ adalah klausa utama: aku telah mengetahui.",parts:[{term:"عَلِمْتُ",function:"Fi'il + fa'il",irab:"عَلِمَ fi'il madhi; تُ dhamir sebagai fa'il"},{term:"الصِّدْقَ",function:"Isim Anna",irab:"Manshub dengan fathah"},{term:"فَضِيلَةٌ",function:"Khabar Anna",irab:"Marfu' dengan dhammah"}]},
      {arabic:"كَأَنَّ الْقَمَرَ مِصْبَاحٌ.",translation:"Seakan-akan bulan itu sebuah lampu.",focus:"كَأَنَّ untuk perumpamaan",analysis:"كَأَنَّ memberi makna penyerupaan. الْقَمَرَ adalah isim Ka'anna yang manshub, sedangkan مِصْبَاحٌ adalah khabarnya yang marfu'.",parts:[{term:"كَأَنَّ",function:"Huruf nāsikh untuk perumpamaan",irab:"Huruf mabni"},{term:"الْقَمَرَ",function:"Isim Ka'anna",irab:"Manshub dengan fathah"},{term:"مِصْبَاحٌ",function:"Khabar Ka'anna",irab:"Marfu' dengan dhammah"}]},
      {arabic:"لَكِنَّ الطَّرِيقَ طَوِيلٌ.",translation:"Akan tetapi, jalan itu panjang.",focus:"لَكِنَّ untuk koreksi/pertentangan",analysis:"لَكِنَّ menghubungkan pernyataan dengan makna koreksi atau pertentangan. الطَّرِيقَ menjadi isim Lakinna yang manshub, sedangkan طَوِيلٌ menjadi khabarnya yang marfu'.",parts:[{term:"لَكِنَّ",function:"Huruf nāsikh untuk istidrak",irab:"Huruf mabni"},{term:"الطَّرِيقَ",function:"Isim Lakinna",irab:"Manshub dengan fathah"},{term:"طَوِيلٌ",function:"Khabar Lakinna",irab:"Marfu' dengan dhammah"}]},
      {arabic:"لَعَلَّ الْغَائِبَ عَائِدٌ.",translation:"Semoga orang yang tidak hadir itu kembali.",focus:"لَعَلَّ untuk harapan",analysis:"لَعَلَّ menyatakan harapan atau kemungkinan. الْغَائِبَ adalah isim La'alla yang manshub, sedangkan عَائِدٌ adalah khabarnya yang marfu'.",parts:[{term:"لَعَلَّ",function:"Huruf nāsikh untuk harapan",irab:"Huruf mabni"},{term:"الْغَائِبَ",function:"Isim La'alla",irab:"Manshub dengan fathah"},{term:"عَائِدٌ",function:"Khabar La'alla",irab:"Marfu' dengan dhammah"}]},
    ],
    fawaid: [
      "Ingat pasangan yang berlawanan: Kana = isim marfu' dan khabar manshub; Inna = isim manshub dan khabar marfu'.",
      "إِنَّ dan أَنَّ memiliki makna berdekatan, tetapi posisi dan penggunaannya dalam kalimat tidak selalu dapat saling menggantikan.",
      "لَعَلَّ dapat menunjukkan harapan atau kemungkinan, sedangkan لَيْتَ lebih khusus menyatakan angan-angan (tamanni).",
      "Pada jamak muannats salim, tanda nashab isim Inna adalah kasrah, bukan fathah."
    ]
  },
  {
    id: 5,
    definition: "Zharaf (الظَّرْفُ), yang juga disebut maf'ul fih (الْمَفْعُولُ فِيهِ), adalah isim yang menerangkan waktu atau tempat terjadinya suatu perbuatan. Zharaf zaman menjawab مَتَى؟ (kapan?), sedangkan zharaf makan menjawab أَيْنَ؟ (di mana?). Banyak zharaf berstatus manshub, tetapi ada pula bentuk yang mabni atau digunakan setelah huruf jar.",
    theory: [
      {title:"1. Zharaf zaman: keterangan waktu",detail:"Zharaf zaman menunjukkan waktu berlangsungnya perbuatan. Contohnya صَبَاحًا (pada pagi hari), مَسَاءً (pada sore/malam hari), لَيْلًا (pada malam hari), يَوْمَ الْجُمُعَةِ (pada hari Jumat), dan بَعْدَ الظُّهْرِ (setelah zuhur)."},
      {title:"2. Zharaf makan: keterangan tempat",detail:"Zharaf makan menunjukkan lokasi atau posisi suatu perbuatan. Contohnya أَمَامَ (di depan), خَلْفَ (di belakang), فَوْقَ (di atas), تَحْتَ (di bawah), بَيْنَ (di antara), dan عِنْدَ (di sisi/dekat)."},
      {title:"3. I'rab zharaf",detail:"Zharaf yang berfungsi sebagai maf'ul fih pada umumnya manshub. Tanda nashab isim mufrad biasanya fathah, seperti صَبَاحًا dan أَمَامَ. Jika zharaf berupa kata mabni, kedudukannya dapat disebut في محل نصب ظرف زمان atau في محل نصب ظرف مكان."},
      {title:"4. Zharaf dan susunan idhafah",detail:"Banyak zharaf diikuti isim yang menjelaskan acuannya. Pada أَمَامَ الْمُعَلِّمِ, أَمَامَ adalah zharaf sekaligus mudhaf, sedangkan الْمُعَلِّمِ menjadi mudhaf ilaih yang majrur. Pola serupa terdapat pada تَحْتَ الْمَكْتَبِ dan بَعْدَ الظُّهْرِ."},
      {title:"5. Bedakan zharaf dan jar-majrur",detail:"أَمَامَ الْبَيْتِ dapat menjadi zharaf makan, sedangkan فِي الْبَيْتِ adalah jar-majrur karena didahului huruf jar فِي. Keduanya memberi informasi tempat, tetapi analisis i'rabnya berbeda."}
    ],
    ruleTable: [
      {term:"Zharaf zaman",function:"Menjelaskan kapan perbuatan terjadi",irab:"Umumnya manshub"},
      {term:"Zharaf makan",function:"Menjelaskan di mana perbuatan terjadi",irab:"Umumnya manshub"},
      {term:"Mudhaf setelah zharaf",function:"Isim yang menjadi acuan waktu/tempat",irab:"Mudhaf ilaih: majrur"},
      {term:"Jar-majrur",function:"Keterangan yang diawali huruf jar",irab:"Isim setelah huruf jar: majrur"}
    ],
    examples: [
      {arabic:"أَسْتَيْقِظُ صَبَاحًا.",translation:"Aku bangun pada pagi hari.",focus:"Zharaf zaman",analysis:"أَسْتَيْقِظُ adalah fi'il mudhari' dengan fa'il berupa dhamir tersembunyi أَنَا. صَبَاحًا menjawab kapan aku bangun, sehingga menjadi zharaf zaman yang manshub.",parts:[{term:"أَسْتَيْقِظُ",function:"Fi'il mudhari'",irab:"Marfu'; fa'il dhamir mustatir أَنَا"},{term:"صَبَاحًا",function:"Zharaf zaman",irab:"Manshub dengan fathah"}]},
      {arabic:"سَافَرْنَا لَيْلًا.",translation:"Kami bepergian pada malam hari.",focus:"Zharaf zaman dan dhamir fa'il",analysis:"سَافَرْنَا adalah fi'il madhi yang diikuti نَا sebagai fa'il (kami). لَيْلًا menerangkan waktu perjalanan dan menjadi zharaf zaman manshub.",parts:[{term:"سَافَرْنَا",function:"Fi'il madhi + fa'il",irab:"نَا dhamir muttashil في محل رفع فاعل"},{term:"لَيْلًا",function:"Zharaf zaman",irab:"Manshub dengan fathah"}]},
      {arabic:"جَلَسَ الطِّفْلُ أَمَامَ الْمُعَلِّمِ.",translation:"Anak itu duduk di depan guru.",focus:"Zharaf makan dan idhafah",analysis:"الطِّفْلُ adalah fa'il dari جَلَسَ. أَمَامَ menjelaskan tempat duduk anak, sehingga menjadi zharaf makan manshub sekaligus mudhaf. الْمُعَلِّمِ adalah mudhaf ilaih yang majrur.",parts:[{term:"الطِّفْلُ",function:"Fa'il",irab:"Marfu' dengan dhammah"},{term:"أَمَامَ",function:"Zharaf makan + mudhaf",irab:"Manshub dengan fathah"},{term:"الْمُعَلِّمِ",function:"Mudhaf ilaih",irab:"Majrur dengan kasrah"}]},
      {arabic:"وَضَعْتُ الْحَقِيبَةَ تَحْتَ الْمَكْتَبِ.",translation:"Aku meletakkan tas di bawah meja.",focus:"Zharaf makan setelah maf'ul bih",analysis:"تُ pada وَضَعْتُ adalah fa'il (aku), الْحَقِيبَةَ menjadi maf'ul bih, dan تَحْتَ menerangkan tempat tas diletakkan. الْمَكْتَبِ menjadi mudhaf ilaih.",parts:[{term:"الْحَقِيبَةَ",function:"Maf'ul bih",irab:"Manshub dengan fathah"},{term:"تَحْتَ",function:"Zharaf makan + mudhaf",irab:"Manshub dengan fathah"},{term:"الْمَكْتَبِ",function:"Mudhaf ilaih",irab:"Majrur dengan kasrah"}]},
      {arabic:"يَقِفُ الْحَارِسُ خَلْفَ الْبَابِ.",translation:"Penjaga itu berdiri di belakang pintu.",focus:"Zharaf makan",analysis:"الْحَارِسُ adalah fa'il dari يَقِفُ. خَلْفَ menunjukkan tempat berdiri penjaga dan berstatus manshub sebagai zharaf makan. الْبَابِ menjadi mudhaf ilaih yang majrur.",parts:[{term:"الْحَارِسُ",function:"Fa'il",irab:"Marfu' dengan dhammah"},{term:"خَلْفَ",function:"Zharaf makan + mudhaf",irab:"Manshub dengan fathah"},{term:"الْبَابِ",function:"Mudhaf ilaih",irab:"Majrur dengan kasrah"}]}
    ],
    fawaid: [
      "Pertanyaan مَتَى؟ membantu menemukan zharaf zaman; pertanyaan أَيْنَ؟ membantu menemukan zharaf makan.",
      "Kata أَمَامَ، خَلْفَ، فَوْقَ، dan تَحْتَ sering menjadi mudhaf sehingga isim setelahnya majrur sebagai mudhaf ilaih.",
      "فِي الْفَصْلِ adalah jar-majrur, bukan zharaf manshub, karena didahului huruf jar فِي.",
      "Zharaf dapat memiliki tanda nashab yang berbeda sesuai bentuk katanya; jangan hanya menghafal fathah."
    ]
  },
  {
    id: 6,
    definition: "Na't (النَّعْتُ) adalah kata atau unsur yang menerangkan sifat isim sebelumnya. Isim yang diterangkan disebut man'ut (الْمَنْعُوتُ). Dalam pola na't hakiki tingkat dasar, na't mengikuti man'ut dalam empat aspek: i'rab, jenis (mudzakkar/muannats), jumlah (mufrad/mutsanna/jamak), dan status ma'rifah atau nakirah.",
    theory: [
      {title:"1. Menentukan man'ut dan na't",detail:"Man'ut adalah isim yang diterangkan, sedangkan na't adalah sifat yang menerangkannya. Pada كِتَابٌ مُفِيدٌ, كِتَابٌ merupakan man'ut dan مُفِيدٌ adalah na't. Biasanya na't terletak setelah man'ut."},
      {title:"2. Kesesuaian i'rab",detail:"Na't mengikuti i'rab man'ut. Jika man'ut marfu', na't juga marfu'; jika manshub, na't manshub; dan jika majrur, na't juga majrur. Karena itu, harakat akhir kata sifat berubah mengikuti fungsi kata yang diterangkan."},
      {title:"3. Kesesuaian jenis dan jumlah",detail:"Na't hakiki mengikuti jenis man'ut, yakni mudzakkar atau muannats, serta jumlahnya: mufrad, mutsanna, atau jamak. Contoh mutsanna ialah الطَّالِبَانِ الْمُجْتَهِدَانِ. Perhatikan pengecualian bentuk jamak benda nonmanusia."},
      {title:"4. Kesesuaian ma'rifah dan nakirah",detail:"Jika man'ut ma'rifah, na't-nya juga ma'rifah; jika man'ut nakirah, na't-nya juga nakirah. Bandingkan الطَّالِبُ الْمُجْتَهِدُ (siswa yang rajin itu) dengan طَالِبٌ مُجْتَهِدٌ (seorang siswa yang rajin)."},
      {title:"5. Jamak benda nonmanusia",detail:"Jamak benda nonmanusia (jamak ghair 'aqil) sering diperlakukan seperti muannats mufrad dalam kesesuaian sifat. Karena itu الْكُتُبُ الْمُفِيدَةُ berarti buku-buku yang bermanfaat; sifat الْمُفِيدَةُ berbentuk muannats mufrad."}
    ],
    ruleTable: [
      {term:"I'rab",function:"Na't mengikuti kedudukan man'ut",irab:"Rafa', nashab, atau jar"},
      {term:"Jenis",function:"Na't mengikuti mudzakkar/muannats",irab:"Sesuai man'ut"},
      {term:"Jumlah",function:"Na't mengikuti mufrad/mutsanna/jamak",irab:"Perhatikan jamak ghair 'aqil"},
      {term:"Ma'rifah/nakirah",function:"Status definiteness na't sama dengan man'ut",irab:"Sama-sama ma'rifah atau nakirah"}
    ],
    examples: [
      {arabic:"جَاءَ الطَّالِبُ الْمُجْتَهِدُ.",translation:"Siswa yang rajin itu telah datang.",focus:"Na't dan man'ut marfu'",analysis:"الطَّالِبُ adalah fa'il dari جَاءَ dan berstatus marfu'. الْمُجْتَهِدُ menjadi na't yang menerangkan الطَّالِبُ. Keduanya mudzakkar, mufrad, ma'rifah, dan marfu'.",parts:[{term:"الطَّالِبُ",function:"Man'ut / fa'il",irab:"Marfu' dengan dhammah"},{term:"الْمُجْتَهِدُ",function:"Na't",irab:"Marfu' dengan dhammah"}]},
      {arabic:"رَأَيْتُ طَالِبًا مُجْتَهِدًا.",translation:"Aku melihat seorang siswa yang rajin.",focus:"Na't dan man'ut manshub nakirah",analysis:"طَالِبًا adalah maf'ul bih yang manshub dan nakirah. مُجْتَهِدًا menjadi na't sehingga ikut manshub dan tetap nakirah. Keduanya juga mudzakkar mufrad.",parts:[{term:"طَالِبًا",function:"Man'ut / maf'ul bih",irab:"Manshub dengan fathah; nakirah"},{term:"مُجْتَهِدًا",function:"Na't",irab:"Manshub dengan fathah; nakirah"}]},
      {arabic:"مَرَرْتُ بِطَالِبَةٍ مُجْتَهِدَةٍ.",translation:"Aku melewati seorang siswi yang rajin.",focus:"Na't dan man'ut majrur muannats",analysis:"طَالِبَةٍ menjadi isim majrur karena didahului بِ. مُجْتَهِدَةٍ adalah na't yang mengikutinya dalam jar, jenis muannats, jumlah mufrad, dan nakirah.",parts:[{term:"طَالِبَةٍ",function:"Man'ut",irab:"Majrur dengan kasrah; muannats nakirah"},{term:"مُجْتَهِدَةٍ",function:"Na't",irab:"Majrur dengan kasrah; mengikuti man'ut"}]},
      {arabic:"الطَّالِبَانِ الْمُجْتَهِدَانِ حَاضِرَانِ.",translation:"Dua siswa yang rajin itu hadir.",focus:"Kesesuaian bentuk mutsanna",analysis:"الطَّالِبَانِ adalah mubtada mutsanna yang marfu'. الْمُجْتَهِدَانِ merupakan na't mutsanna yang mengikuti man'ut dalam rafa', jenis, jumlah, dan ma'rifah. حَاضِرَانِ adalah khabar mutsanna.",parts:[{term:"الطَّالِبَانِ",function:"Mubtada / man'ut",irab:"Marfu' dengan alif"},{term:"الْمُجْتَهِدَانِ",function:"Na't",irab:"Marfu' dengan alif"},{term:"حَاضِرَانِ",function:"Khabar",irab:"Marfu' dengan alif"}]},
      {arabic:"قَرَأْتُ الْكُتُبَ الْمُفِيدَةَ.",translation:"Aku membaca buku-buku yang bermanfaat itu.",focus:"Sifat jamak benda nonmanusia",analysis:"الْكُتُبَ adalah maf'ul bih berbentuk jamak benda nonmanusia. الْمُفِيدَةَ menjadi na't yang mengikuti i'rab nashab dan ma'rifah, tetapi bentuknya muannats mufrad.",parts:[{term:"الْكُتُبَ",function:"Man'ut / maf'ul bih",irab:"Manshub dengan fathah; jamak ghair 'aqil"},{term:"الْمُفِيدَةَ",function:"Na't",irab:"Manshub dengan fathah; muannats mufrad"}]}
    ],
    fawaid: [
      "Kesesuaian empat aspek di atas berlaku untuk na't hakiki pada pola dasar. Na't sababi memiliki rincian tambahan karena menerangkan sesuatu yang berkaitan dengan man'ut.",
      "Jamak ghair 'aqil biasanya disifati dengan bentuk muannats mufrad, misalnya الْكُتُبُ الْجَدِيدَةُ.",
      "Jangan menentukan na't hanya dari arti 'yang'. Periksa hubungan sifat dengan isim sebelumnya dan kesesuaian bentuknya.",
      "Na't dapat berupa isim turunan seperti مُجْتَهِدٌ، جَمِيلٌ، كَبِيرٌ، dan مُفِيدٌ."
    ]
  },
  {
    id: 7,
    definition: "Idhafah (الْإِضَافَةُ) adalah susunan dua isim atau lebih yang menghubungkan satu isim dengan isim sesudahnya. Isim pertama disebut mudhaf (الْمُضَافُ), sedangkan isim kedua disebut mudhaf ilaih (الْمُضَافُ إِلَيْهِ). Hubungan ini dapat menunjukkan kepemilikan, bagian, bahan, atau kekhususan. Mudhaf ilaih selalu majrur, sedangkan i'rab mudhaf mengikuti fungsi susunannya dalam kalimat.",
    theory: [
      {title:"1. Menentukan mudhaf",detail:"Mudhaf adalah isim pertama dalam susunan idhafah. Pada كِتَابُ الطَّالِبِ, كِتَابُ menjadi mudhaf karena disandarkan kepada الطَّالِبِ. Mudhaf tidak menerima tanwin dan dalam idhafah biasa tidak memakai ال."},
      {title:"2. Menentukan mudhaf ilaih",detail:"Mudhaf ilaih adalah isim setelah mudhaf yang menjelaskan sandaran tersebut. Pada contoh tadi, الطَّالِبِ adalah mudhaf ilaih. Hukum dasarnya selalu majrur, dengan kasrah pada isim mufrad."},
      {title:"3. Makna hubungan idhafah",detail:"Idhafah tidak hanya menunjukkan kepemilikan. كِتَابُ الطَّالِبِ berarti buku milik siswa; بَابُ الْفَصْلِ berarti pintu kelas; dan خَاتَمُ ذَهَبٍ berarti cincin dari emas. Terjemahan mengikuti hubungan makna kedua isim."},
      {title:"4. Ma'rifah dan nakirah",detail:"Jika mudhaf ilaih ma'rifah, seluruh susunan idhafah menjadi ma'rifah, misalnya كِتَابُ الطَّالِبِ. Jika mudhaf ilaih nakirah, susunan itu tetap nakirah, misalnya كِتَابُ طَالِبٍ (sebuah buku milik seorang siswa)."},
      {title:"5. I'rab mudhaf mengikuti kedudukannya",detail:"Mudhaf tidak selalu marfu'. Pada كِتَابُ الطَّالِبِ جَدِيدٌ, كِتَابُ menjadi mubtada marfu'. Pada قَرَأْتُ كِتَابَ الطَّالِبِ, كِتَابَ menjadi maf'ul bih manshub. Mudhaf ilaih tetap majrur dalam kedua susunan."}
    ],
    ruleTable: [
      {term:"Mudhaf",function:"Isim pertama yang disandarkan",irab:"Mengikuti fungsi kalimat; tanpa tanwin"},
      {term:"Mudhaf ilaih",function:"Isim kedua yang menjadi sandaran",irab:"Selalu majrur"},
      {term:"Idhafah ma'rifah",function:"Mudhaf ilaih berupa isim ma'rifah",irab:"Susunan menjadi ma'rifah"},
      {term:"Idhafah nakirah",function:"Mudhaf ilaih berupa isim nakirah",irab:"Susunan tetap nakirah"}
    ],
    examples: [
      {arabic:"كِتَابُ الطَّالِبِ جَدِيدٌ.",translation:"Buku siswa itu baru.",focus:"Idhafah sebagai mubtada",analysis:"كِتَابُ adalah mudhaf sekaligus mubtada sehingga marfu'. الطَّالِبِ adalah mudhaf ilaih yang majrur. جَدِيدٌ menjadi khabar yang marfu'.",parts:[{term:"كِتَابُ",function:"Mudhaf / mubtada",irab:"Marfu' dengan dhammah; tidak bertanwin"},{term:"الطَّالِبِ",function:"Mudhaf ilaih",irab:"Majrur dengan kasrah"},{term:"جَدِيدٌ",function:"Khabar",irab:"Marfu' dengan dhammah"}]},
      {arabic:"بَابُ الْمَدْرَسَةِ مَفْتُوحٌ.",translation:"Pintu sekolah itu terbuka.",focus:"Idhafah sebagai pokok kalimat",analysis:"بَابُ menjadi mudhaf dan mubtada. الْمَدْرَسَةِ adalah mudhaf ilaih yang majrur. مَفْتُوحٌ menjadi khabar yang menerangkan keadaan pintu.",parts:[{term:"بَابُ",function:"Mudhaf / mubtada",irab:"Marfu' dengan dhammah"},{term:"الْمَدْرَسَةِ",function:"Mudhaf ilaih",irab:"Majrur dengan kasrah"},{term:"مَفْتُوحٌ",function:"Khabar",irab:"Marfu' dengan dhammah"}]},
      {arabic:"قَلَمُ مُعَلِّمٍ عَلَى الْمَكْتَبِ.",translation:"Sebuah pena milik seorang guru berada di atas meja.",focus:"Idhafah nakirah",analysis:"قَلَمُ adalah mudhaf, sedangkan مُعَلِّمٍ adalah mudhaf ilaih nakirah yang majrur. عَلَى الْمَكْتَبِ menjadi khabar syibhul-jumlah. Karena mudhaf ilaih nakirah, susunan قَلَمُ مُعَلِّمٍ juga bermakna nakirah.",parts:[{term:"قَلَمُ",function:"Mudhaf / mubtada",irab:"Marfu' dengan dhammah"},{term:"مُعَلِّمٍ",function:"Mudhaf ilaih",irab:"Majrur dengan kasrah; nakirah"},{term:"عَلَى الْمَكْتَبِ",function:"Khabar syibhul-jumlah",irab:"في محل رفع خبر"}]},
      {arabic:"مِفْتَاحُ الْبَيْتِ فِي الْحَقِيبَةِ.",translation:"Kunci rumah itu berada di dalam tas.",focus:"Idhafah dan khabar jar-majrur",analysis:"مِفْتَاحُ adalah mudhaf sekaligus mubtada marfu'. الْبَيْتِ menjadi mudhaf ilaih majrur. فِي الْحَقِيبَةِ merupakan jar-majrur yang berfungsi sebagai khabar.",parts:[{term:"مِفْتَاحُ",function:"Mudhaf / mubtada",irab:"Marfu' dengan dhammah"},{term:"الْبَيْتِ",function:"Mudhaf ilaih",irab:"Majrur dengan kasrah"},{term:"فِي الْحَقِيبَةِ",function:"Khabar syibhul-jumlah",irab:"في محل رفع خبر"}]},
      {arabic:"سَاحَةُ الْمَدْرَسَةِ وَاسِعَةٌ.",translation:"Halaman sekolah itu luas.",focus:"Idhafah dengan mudhaf muannats",analysis:"سَاحَةُ adalah mudhaf dan mubtada. الْمَدْرَسَةِ menjadi mudhaf ilaih. وَاسِعَةٌ merupakan khabar muannats yang menjelaskan سَاحَةُ.",parts:[{term:"سَاحَةُ",function:"Mudhaf / mubtada",irab:"Marfu' dengan dhammah"},{term:"الْمَدْرَسَةِ",function:"Mudhaf ilaih",irab:"Majrur dengan kasrah"},{term:"وَاسِعَةٌ",function:"Khabar",irab:"Marfu' dengan dhammah"}]}
    ],
    fawaid: [
      "Mudhaf tidak menerima tanwin dan tidak memakai ال dalam idhafah biasa. Jika ada ال pada isim pertama, periksa kembali apakah susunannya benar-benar idhafah.",
      "Mudhaf ilaih selalu majrur, tetapi tanda jarnya tidak selalu kasrah; mutsanna dan jamak mudzakkar salim menggunakan ya'.",
      "Idhafah dapat terdiri atas lebih dari dua isim, misalnya بَابُ فَصْلِ الْمَدْرَسَةِ.",
      "Jangan mengira mudhaf selalu marfu'. Kedudukan mudhaf mengikuti fungsi keseluruhan frasa dalam kalimat."
    ]
  },
  {
    id: 8,
    definition: "Tawaabi (التَّوَابِعُ) adalah unsur-unsur yang mengikuti kata sebelumnya (matbu') dalam hukum i'rab. Unsur yang mengikuti disebut tabi'. Bab ini membahas empat jenis utama: na't (sifat), athaf (unsur yang dihubungkan dengan huruf athaf), taukid (penegasan), dan badal (pengganti atau penjelas). Fungsi tiap jenis berbeda, tetapi semuanya mengikuti i'rab kata yang diikutinya.",
    theory: [
      {title:"1. Na't: menerangkan sifat",detail:"Na't menjelaskan sifat matbu'. Pada جَاءَ الطَّالِبُ الْمُجْتَهِدُ, الْمُجْتَهِدُ menerangkan الطَّالِبُ. Na't mengikuti i'rab dan kesesuaian lain sesuai kaidah na't-man'ut."},
      {title:"2. Athaf: menghubungkan unsur",detail:"Athaf menghubungkan satu kata dengan kata lain melalui huruf athaf. Huruf yang sering digunakan antara lain وَ (dan), فَ (lalu/segera), ثُمَّ (kemudian), أَوْ (atau), بَلْ (bahkan/melainkan), dan لَكِنْ (tetapi). Ma'thuf mengikuti i'rab ma'thuf 'alaih."},
      {title:"3. Taukid: memberi penegasan",detail:"Taukid menguatkan atau menegaskan kata sebelumnya. Taukid lafzhi dilakukan dengan mengulang kata, sedangkan taukid ma'nawi menggunakan kata seperti نَفْسٌ، عَيْنٌ، كُلٌّ، dan جَمِيعٌ. Taukid mengikuti i'rab kata yang ditegaskan."},
      {title:"4. Badal: menjelaskan atau mengganti",detail:"Badal adalah tabi' yang menjelaskan atau dimaksudkan sebagai pengganti matbu'. Pada جَاءَ أَخُوكَ مُحَمَّدٌ, nama مُحَمَّدٌ menjelaskan siapa yang dimaksud dengan أَخُوكَ. Badal mengikuti i'rab mubdal minhu."},
      {title:"5. Kaidah umum i'rab tabi'",detail:"Jika matbu' marfu', tabi' juga marfu'; jika manshub, tabi' manshub; dan jika majrur, tabi' majrur. Identifikasi dahulu fungsi kata utama, baru tentukan i'rab unsur yang mengikutinya."}
    ],
    ruleTable: [
      {term:"Na't",function:"Menerangkan sifat matbu'",irab:"Mengikuti i'rab matbu'"},
      {term:"Athaf",function:"Menghubungkan dengan huruf athaf",irab:"Ma'thuf mengikuti ma'thuf 'alaih"},
      {term:"Taukid",function:"Menguatkan atau menegaskan",irab:"Mengikuti kata yang ditegaskan"},
      {term:"Badal",function:"Menjelaskan/menggantikan matbu'",irab:"Mengikuti mubdal minhu"}
    ],
    examples: [
      {arabic:"جَاءَ الطَّالِبُ الْمُجْتَهِدُ.",translation:"Siswa yang rajin itu telah datang.",focus:"Na't",analysis:"الطَّالِبُ adalah fa'il marfu' dari جَاءَ. الْمُجْتَهِدُ menjadi na't yang menerangkan sifat siswa dan mengikuti i'rab rafa' pada الطَّالِبُ.",parts:[{term:"الطَّالِبُ",function:"Matbu' / man'ut",irab:"Marfu' dengan dhammah"},{term:"الْمُجْتَهِدُ",function:"Na't / tabi'",irab:"Marfu' dengan dhammah"}]},
      {arabic:"حَضَرَ مُحَمَّدٌ وَعَلِيٌّ.",translation:"Muhammad dan Ali telah hadir.",focus:"Athaf",analysis:"مُحَمَّدٌ adalah ma'thuf 'alaih dan berstatus marfu' sebagai fa'il. Huruf وَ adalah huruf athaf. عَلِيٌّ menjadi ma'thuf yang mengikuti i'rab rafa' dari مُحَمَّدٌ.",parts:[{term:"مُحَمَّدٌ",function:"Ma'thuf 'alaih / fa'il",irab:"Marfu' dengan dhammah"},{term:"وَ",function:"Huruf athaf",irab:"Huruf mabni"},{term:"عَلِيٌّ",function:"Ma'thuf",irab:"Marfu' dengan dhammah"}]},
      {arabic:"سَلَّمْتُ عَلَى الْمُدِيرِ نَفْسِهِ.",translation:"Aku memberi salam kepada kepala sekolah itu sendiri.",focus:"Taukid ma'nawi",analysis:"الْمُدِيرِ menjadi isim majrur setelah عَلَى. نَفْسِهِ merupakan taukid ma'nawi yang menegaskan الْمُدِيرِ, sehingga ikut majrur. Dhamir هِ pada نَفْسِهِ kembali kepada الْمُدِيرِ.",parts:[{term:"الْمُدِيرِ",function:"Mu'akkad / kata yang ditegaskan",irab:"Majrur dengan kasrah"},{term:"نَفْسِهِ",function:"Taukid ma'nawi",irab:"Majrur dengan kasrah; mudhaf + dhamir"}]},
      {arabic:"جَاءَ أَخُوكَ مُحَمَّدٌ.",translation:"Saudaramu, Muhammad, telah datang.",focus:"Badal",analysis:"أَخُوكَ menjadi fa'il dari جَاءَ dan marfu' dengan waw karena termasuk al-asma' al-khamsah serta menjadi mudhaf. مُحَمَّدٌ adalah badal yang menjelaskan siapa saudara yang dimaksud dan mengikuti rafa'.",parts:[{term:"أَخُوكَ",function:"Mubdal minhu / fa'il",irab:"Marfu' dengan waw; al-asma' al-khamsah"},{term:"مُحَمَّدٌ",function:"Badal",irab:"Marfu' dengan dhammah"}]},
      {arabic:"قَرَأْتُ الْكِتَابَ كُلَّهُ.",translation:"Aku membaca seluruh buku itu.",focus:"Taukid ma'nawi dengan كُلّ",analysis:"الْكِتَابَ adalah maf'ul bih yang manshub. كُلَّهُ menjadi taukid ma'nawi yang menegaskan keseluruhan objek, sehingga ikut manshub. كُلَّ menjadi mudhaf dan dhamir هُ menjadi mudhaf ilaih.",parts:[{term:"الْكِتَابَ",function:"Mu'akkad / maf'ul bih",irab:"Manshub dengan fathah"},{term:"كُلَّهُ",function:"Taukid ma'nawi",irab:"Manshub dengan fathah; mudhaf + dhamir"}]}
    ],
    fawaid: [
      "Jangan menganggap semua kata setelah isim sebagai na't. Periksa apakah kata itu menjelaskan sifat, menghubungkan, menegaskan, atau menggantikan.",
      "Huruf athaf وَ berarti 'dan', sedangkan ثُمَّ biasanya menunjukkan urutan dengan jeda waktu. Pilih terjemahan sesuai konteks.",
      "Taukid ma'nawi lazim diikuti dhamir yang kembali kepada kata yang ditegaskan, misalnya نَفْسُهُ dan كُلُّهُ.",
      "Badal dan matbu'-nya dapat saling menjelaskan dalam konteks yang sama, tetapi fungsi badal tetap perlu dibedakan dari sifat."
    ]
  }
]
