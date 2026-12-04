(() => {
  // Kapak fotoğraflarıdır; 360° panorama değildir.
  const covers = {
    "inceburun-feneri": {
        "image": "images/route-covers/inceburun-feneri.webp",
        "imageAlt": "İnceburun Feneri · Sinop",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Fener_%C4%B0nceburun_122121.jpg",
        "imageArtist": "kerim arli",
        "imageLicense": "CC BY 2.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by/2.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "rumeli-feneri": {
        "image": "images/route-covers/rumeli-feneri.webp",
        "imageAlt": "Rumeli Feneri ve Karadeniz kıyısı",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Rumeli_Feneri..._-_panoramio.jpg",
        "imageArtist": "Sinan Şahin",
        "imageLicense": "CC BY 3.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by/3.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "anadolu-feneri": {
        "image": "images/route-covers/anadolu-feneri.webp",
        "imageAlt": "Anadolu Feneri · İstanbul",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Anadolu_Deniz_Feneri_5-12-23.jpg",
        "imageArtist": "Dr.Suskun",
        "imageLicense": "CC0",
        "imageLicenseURL": "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "gelidonya-feneri": {
        "image": "images/route-covers/gelidonya-feneri.webp",
        "imageAlt": "Kıyıdan görülen Gelidonya Feneri",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Gelidonya_lighthouse.jpg",
        "imageArtist": "MyName (Knut Thieme)",
        "imageLicense": "CC BY-SA 2.0 de",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/2.0/de/deed.en",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "polente-feneri": {
        "image": "images/route-covers/polente-feneri.webp",
        "imageAlt": "Polente Feneri · Çanakkale",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Polente_lighthouse_in_Bozcaada,_under_a_wind_turbine.jpg",
        "imageArtist": "Raicem",
        "imageLicense": "CC0",
        "imageLicenseURL": "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "hidirlik-koprusu": {
        "image": "images/route-covers/hidirlik-koprusu.webp",
        "imageAlt": "Hıdırlık Köprüsü · Tokat",
        "imageSource": "https://commons.wikimedia.org/wiki/File:H%C4%B1d%C4%B1rl%C4%B1k_K%C3%B6pr%C3%BCs%C3%BC.JPG",
        "imageArtist": "Cobija",
        "imageLicense": "CC BY-SA 3.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/3.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "meric-koprusu": {
        "image": "images/route-covers/meric-koprusu.webp",
        "imageAlt": "Meriç Köprüsü · Edirne",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Meri%C3%A7_K%C3%B6pr%C3%BCs%C3%BC_-_Meri%C3%A7_Bridge.jpg",
        "imageArtist": "Ahmet Usal from Edirne, Turkey",
        "imageLicense": "CC BY-SA 2.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/2.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "malabadi-koprusu": {
        "image": "images/route-covers/malabadi-koprusu.webp",
        "imageAlt": "Malabadi Köprüsü · Diyarbakır",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Malabadi_Bridge.jpg",
        "imageArtist": "T Lenfosit",
        "imageLicense": "CC BY-SA 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "irgandi-koprusu": {
        "image": "images/route-covers/irgandi-koprusu.webp",
        "imageAlt": "Irgandı Köprüsü · Bursa",
        "imageSource": "https://commons.wikimedia.org/wiki/File:The_Irgand%C4%B1_Bridge.jpg",
        "imageArtist": "Umuryurekli",
        "imageLicense": "CC BY-SA 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "senyuva-koprusu": {
        "image": "images/route-covers/senyuva-koprusu.webp",
        "imageAlt": "Şenyuva Köprüsü · Rize",
        "imageSource": "https://commons.wikimedia.org/wiki/File:%C5%9Eenyuva_K%C3%B6pr%C3%BCs%C3%BC.jpg",
        "imageArtist": "Onur capıt",
        "imageLicense": "CC BY-SA 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "izmir-saat-kulesi": {
        "image": "images/route-covers/izmir-saat-kulesi.webp",
        "imageAlt": "İzmir Saat Kulesi · İzmir",
        "imageSource": "https://commons.wikimedia.org/wiki/File:%C4%B0zmir%E2%80%99de_saat_kulesi.jpg",
        "imageArtist": "Sümkale",
        "imageLicense": "CC BY 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "corum-saat-kulesi": {
        "image": "images/route-covers/corum-saat-kulesi.webp",
        "imageAlt": "Çorum Saat Kulesi · Çorum",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Clock_Tower_of_%C3%87orum.jpg",
        "imageArtist": "Alienatedplus",
        "imageLicense": "CC BY-SA 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "yozgat-saat-kulesi": {
        "image": "images/route-covers/yozgat-saat-kulesi.webp",
        "imageAlt": "Yozgat Saat Kulesi · Yozgat",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Yozgat_Clock_Tower_3997.jpg",
        "imageArtist": "KediÇobanı",
        "imageLicense": "CC BY-SA 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "bilecik-saat-kulesi": {
        "image": "images/route-covers/bilecik-saat-kulesi.webp",
        "imageAlt": "Bilecik Saat Kulesi · Bilecik",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Bilecik_merkez_tarihi_saat_kulesi.jpg",
        "imageArtist": "Samet Berber",
        "imageLicense": "CC BY 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "kastamonu-saat-kulesi": {
        "image": "images/route-covers/kastamonu-saat-kulesi.webp",
        "imageAlt": "Kastamonu Saat Kulesi · Kastamonu",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Kastamonu_Saat_Kulesi.jpg",
        "imageArtist": "Acar54",
        "imageLicense": "CC BY-SA 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "karaagac-tren-gari": {
        "image": "images/route-covers/karaagac-tren-gari.webp",
        "imageAlt": "Karaağaç Tren Garı · Edirne",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Karaa%C4%9Fa%C3%A7_Tren_%C4%B0stasyonu.jpg",
        "imageArtist": "Ali Osman Dilekoğlu",
        "imageLicense": "CC BY-SA 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "sirkeci-gari": {
        "image": "images/route-covers/sirkeci-gari.webp",
        "imageAlt": "İstanbul Sirkeci Garı’nın tarihî peronu",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Sirkeci_railway_station.jpg",
        "imageArtist": "JuliaDB",
        "imageLicense": "CC BY-SA 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "haydarpasa-gari": {
        "image": "images/route-covers/haydarpasa-gari.webp",
        "imageAlt": "Haydarpaşa Garı · İstanbul",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Haydarpa%C5%9Fa_Train_Station,_24_November_2024.jpg",
        "imageArtist": "Dr.Suskun",
        "imageLicense": "CC BY 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "alsancak-gari": {
        "image": "images/route-covers/alsancak-gari.webp",
        "imageAlt": "İzmir Alsancak Garı’nın dış cephesi",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Alsancak_Gar.jpg",
        "imageArtist": "User:Quintucket",
        "imageLicense": "CC BY-SA 3.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/3.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "malikoy-tren-istasyonu-muzesi": {
        "image": "images/route-covers/malikoy-tren-istasyonu-muzesi.webp",
        "imageAlt": "Malıköy Tren İstasyonu Müzesi’nin giriş binası",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Battle_of_Sakarya_National_Historic_Park,_Polatl%C4%B1-Haymana,_Ankara,_Turkey_-_Murat_%C3%96zsoy_37.jpg",
        "imageArtist": "Murat Özsoy 1958",
        "imageLicense": "CC BY-SA 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "misir-carsisi": {
        "image": "images/route-covers/misir-carsisi.webp",
        "imageAlt": "Mısır Çarşısı · İstanbul",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Spice_Bazaar_in_Istanbul.jpg",
        "imageArtist": "Deckkohl",
        "imageLicense": "CC0",
        "imageLicenseURL": "https://creativecommons.org/publicdomain/zero/1.0/deed.en",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "bakircilar-carsisi": {
        "image": "images/route-covers/bakircilar-carsisi.webp",
        "imageAlt": "Gaziantep Bakırcılar Çarşısı’nda bakır işleyen usta",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Gaziantep_bakircilar_carsisi_usta.jpg",
        "imageArtist": "Erhanaydin6428",
        "imageLicense": "CC BY-SA 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "kemeralti-carsisi": {
        "image": "images/route-covers/kemeralti-carsisi.webp",
        "imageAlt": "Kemeraltı Çarşısı · İzmir",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Iz%C4%B0zmirKemeralt%C4%B1Bazaar01.jpg",
        "imageArtist": "Ziegler175",
        "imageLicense": "CC BY-SA 3.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/3.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "ali-pasa-carsisi": {
        "image": "images/route-covers/ali-pasa-carsisi.webp",
        "imageAlt": "Ali Paşa Çarşısı · Edirne",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Edirne_Ali_Pa%C5%9Fa_%C3%87ar%C5%9F%C4%B1s%C4%B1_in_2017_3306.jpg",
        "imageArtist": "Dosseman",
        "imageLicense": "CC BY-SA 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "gumruk-hani": {
        "image": "images/route-covers/gumruk-hani.webp",
        "imageAlt": "Şanlıurfa Gümrük Hanı içinden geçen su yolu",
        "imageSource": "https://commons.wikimedia.org/wiki/File:%C5%9Eanl%C4%B1urfa_G%C3%BCmr%C3%BCk_Han%C4%B1_8977.jpg",
        "imageArtist": "Dosseman",
        "imageLicense": "CC BY-SA 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "sait-faik-abasiyanik-muzesi": {
        "image": "images/route-covers/sait-faik-abasiyanik-muzesi.webp",
        "imageAlt": "Sait Faik Abasıyanık Müzesi · İstanbul",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Burgazada_Sait_Faik_M%C3%BCzesi.jpg",
        "imageArtist": "Justinianus",
        "imageLicense": "CC BY-SA 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "orhan-kemal-muzesi": {
        "image": "images/route-covers/orhan-kemal-muzesi.webp",
        "imageAlt": "Orhan Kemal Müzesi · İstanbul",
        "imageSource": "https://commons.wikimedia.org/wiki/File:OrhanKemalMuseum_(3).JPG",
        "imageArtist": "CeeGee",
        "imageLicense": "CC BY-SA 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "cahit-sitki-taranci-muzesi": {
        "image": "images/route-covers/cahit-sitki-taranci-muzesi.webp",
        "imageAlt": "Cahit Sıtkı Tarancı Müzesi · Diyarbakır",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Cahit_S%C4%B1tk%C4%B1_Taranc%C4%B1_M%C3%BCzesi.jpg",
        "imageArtist": "Kaya Elifnur 72",
        "imageLicense": "CC BY-SA 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "necati-cumali-ani-ve-kultur-evi": {
        "image": "images/route-covers/necati-cumali-ani-ve-kultur-evi.webp",
        "imageAlt": "Necati Cumalı Anı ve Kültür Evi · İzmir",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Necati_Cumal%C4%B1_An%C4%B1_ve_K%C3%BClt%C3%BCr_Evi_20220325.jpg",
        "imageArtist": "Kadı",
        "imageLicense": "CC BY-SA 4.0",
        "imageLicenseURL": "https://creativecommons.org/licenses/by-sa/4.0",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü."
    },
    "namik-kemal-evi": {
        "image": "images/route-covers/namik-kemal-evi.webp",
        "imageAlt": "Namık Kemal’in tarihî portresi (müze binası değil)",
        "imageSource": "https://commons.wikimedia.org/wiki/File:Namik_kemal2.jpg",
        "imageArtist": "Fotoğrafçı bilinmiyor",
        "imageLicense": "Public domain",
        "imageLicenseURL": "https://creativecommons.org/publicdomain/mark/1.0/",
        "imageEdit": "Web için yeniden boyutlandırıldı ve WebP biçimine dönüştürüldü.",
        "imageCaption": "Namık Kemal’in tarihî portresi (müze binası değil)"
    }
};
  for (const route of window.ACTIVITIES || []) {
    const cover = covers[route.id];
    if (cover && !route.image) Object.assign(route, cover);
  }
  window.NEW_ROUTE_COVERS = covers;
})();
