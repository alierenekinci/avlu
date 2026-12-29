# Telefon ve dokunmatik kuralları

Aynı sayfa, aynı içerik. Telefonda farklı olan yerleşim, dokunma alanı ve klavyedir.

## Dokunma

- Dokunulan alan en az 44 × 44 px. Görünen boy küçük kalabilir: `avlu-hit` sınıfı alanı büyütür. Yan yana iki öğe arasında en az 8 px bırak, alanlar çakışmasın. Cümlenin içindeki bağlantıya koyma: orada satırın kendisi yeter.
- Üzerine gelince (hover) çıkan hiçbir şey tek yol olmaz. Satırın "⋯" menüsü dokunmatikte hep görünür.
- Yana kaydırma, basılı tutma, çekme her zaman ek yoldur; aynı işi yapan bir düğme de vardır.

## Yerleşim

- 344 px'ten başla. Katlanır telefonun kapağı bu genişliktedir.
- Ekran başlığında yalnız asıl düğme kalır, ikinciler "⋯" içine girer (`PageHeader secondary`).
- Süzgeçler tek düğmenin arkasındadır ve kaç tane seçili olduğunu yazar (`Toolbar filterCount`). Liste ilk ekranda görünür.
- Listede sağdaki bilgi adın altına iner; ad en son kısalır (`RecordList`).
- Satır satır okunan tablo karta döner (`narrow="cards"`). Sütunları karşılaştırılan tablo kendi içinde kayar.
- Ayar ekranı önce bölüm listesi, sonra bölüm olarak açılır; geri düğmesi listeye döner.
- Yatay tutulan telefon geniştir ama kısadır: kalıcı menü açılmaz, sabit üst ve alt çubuk ekranı yemez.

## Klavye açılınca

- Giriş alanının yazısı en az 16 px'tir; küçükse iPhone sayfayı büyütür. Kit bunu yapar, `text-small` ile ezme.
- Sayfa açılırken alana kendiliğinden odaklanma: klavye açılır, düğme altında kalır. Yalnız fareli cihazda odaklan (`(pointer: fine)`).
- Doğru klavyeyi aç: `type="email"`, `inputMode="numeric"`, `enterKeyHint="send"`.
- Yazışma kutusunda Enter telefonda satır açar, gönderme düğmesi gönderir (`Composer`).

## Çentik ve alt çizgi

- `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">`. Yakınlaştırmayı kapatma.
- Kenara yapışan her parça güvenli alan payı bırakır: `pb-[max(1rem,var(--avlu-safe-bottom))]`. Kitin parçaları bırakır.
- Alta yapışan kendi çubuğun varsa `useDock` ile bildir; bildirimler üstünde durur.
- Tam yükseklik `svh` ya da `dvh`; `vh` adres çubuğunun altında kalır.

## Açılan parçalar

- Pencere alttan gelir, tutamacından çekilince kapanır. Kapat düğmesi yine vardır.
- Alt menü yana açılmaz, aynı listede başlığıyla durur (`Menu` bunu yapar).
- Menü ekrandan uzunsa kendi içinde kayar, arkadaki sayfa kaymaz.
