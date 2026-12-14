# Anadoluyum VR

**Türkiye'nin 81 ilindeki doğa, kültür ve şehir rotalarını fotoğraflar, haritalar ve sanal keşif araçlarıyla sunan gezi rehberi.**

## Canlı site

[Anadoluyum VR'yi aç](https://kayaabdulkadirofficial-pixel.github.io/Anadoluyum-VR/)

## İçerik

- 453 rota, 54 millî park ve 279 tabiat parkı
- Türkçe, English ve Deutsch arayüz seçenekleri
- Fotoğraf galerisi, rota ayrıntıları ve Google Maps konumları
- Masaüstünde `index.html` dosyasını tarayıcıda açarak kullanabilirsiniz.

## Proje deposu

Bu GitHub deposu Anadoluyum VR projesinin kaynak dosyalarını içerir.

## Gezi planlama ve ayrı rota sayfaları (15.12.2026)

Ana sayfadaki **Bugün nereye gitmeliyim?** bölümü il, ziyaret süresi, bütçe tercihi, ulaşım tercihi ve kategoriye göre rota adaylarını filtreler. Bütçe ve ulaşım seçenekleri kategori tabanlı bir ön elemedir; ücret, toplu taşıma hizmeti, açılış durumu ve hava bilgisi canlı olarak doğrulanmaz. 320 rotada ziyaret süresi belirtilmemiştir; süre filtresinde bunlar isteğe bağlı dahil edilir. Yarım gün 4, tam gün 8 saat olarak yorumlanır. Ulaşım ve konaklama giderleri hesaplanmaz.

**Gezi planım:** Favoriler, 1–14 gün ve en çok 40 durak; sıra değiştirme ve günler arası taşıma. Plan yerel tarayıcı depolamasında saklanır. GitHub Pages ve Vercel farklı origin olduğundan depoları ayrı olabilir. Paylaşım bağlantısı yalnızca rota kimlikleri ve gün/sıra bilgisi içerir. Karşı taraf bağlantıyı açıp planı önizler; açıkça içe aktardığında günlük planı değişir, favorileri korunur. Fiziksel yolculuk süresi hesaplanmaz; çok illi planlarda uyarı gösterilir. Depolama engellenirse değişiklikler mevcut sayfayla sınırlıdır.

**SEO:** `rota/index.html` 453 statik rota sayfasına bağlantı verir. Örnek: `rota/nemrut-dagi/index.html` (web adresi `rota/nemrut-dagi/`). Her sayfada Türkçe içerik, özgün başlık/açıklama, canonical URL, Open Graph, WebPage ve konum yapılandırılmış verisi bulunur. Ana sayfadaki yeni planlayıcı Türkçe/İngilizce/Almanca çalışır; bağımsız rota sayfaları şu anda Türkçedir. Görsel kaynağı/izin durumu belirsiz fotoğraflar yeni SEO sayfalarında yeniden gösterilmez; önceki site dosyaları korunmuştur.

Veri güncellenince proje kökünde `python tools/generate-routes.py` çalıştırılır. Araç Python 3.9+ ve standart kütüphane ile çalışır, yeni bağımlılık gerektirmez. Var olan rota kimliği–slug eşleşmelerini korur. Canonical adres varsayılan olarak GitHub Pages'tir; tek bir ana alan adı kullanılması tercih edilmiştir. İstenirse `ANADOLUYUM_CANONICAL` ortam değişkeni ile değiştirilebilir. Vercel ayarı, göreli varlık bağlantılarının bozulmaması için sonda `/` kullanılmasını ister. `sitemap.xml` 455 adresi kapsar; arama motoruna kayıt/indeksleme garantisi değildir.

Windows'ta Python yüklüyse kök dizinde `python -m http.server 8000` komutuyla yerel web sunucusu başlatıp `http://localhost:8000/` adresinde açabilirsin. Telefon için ZIP önizlemesi yerine GitHub Pages veya Vercel'de yayımlanmış HTTPS sürümünü kullan. Bu paket yayımlanmamış geliştirme adayıdır; canlı siteyi değiştirmez. Eski proje arşivini ve yerel değişiklikleri koruyarak önce ayrı dal/önizlemede test et. 184 görselin yeniden kullanım izni doğrulanmamıştır; gerçek Android, fiziksel kumanda/VR ve çevrimiçi harita hizmetleri ayrıca kontrol edilmelidir.

## Anadoluyum AI — ücretsiz yerel rehber

Ana sayfada **Anadoluyum AI** ile Türkçe, İngilizce veya Almanca arayüzden rota verilerine dayalı arama ve öneriler alınır. Yerel sıralama, kelime eşleşmeleri, TF-IDF ağırlıkları, il ve kategori tercihleri ile bilinen ziyaret süresini kullanır. Üretken model değildir. Sorular sunucuya gönderilmez veya kalıcı olarak saklanmaz. Ücret, yolculuk, hava ve açılış saatleri canlı doğrulanmaz. Öneriler favorilere ve gezi planına eklenebilir. Sesli anlatım, yalnız cihazda uygun yerel konuşma sesi varsa çalışır. Desteklenen masaüstü tarayıcılarında isteğe bağlı yerleşik LanguageModel ile İngilizce/Almanca özet üretilebilir; bu destek cihaz ve tarayıcıya bağlıdır, model indirme gerekebilir. Türkçe ve Android için veri tabanlı rehber kullanılır. Ücretli API, üyelik, anahtar, sunucu fonksiyonu veya yeni abonelik yoktur.
