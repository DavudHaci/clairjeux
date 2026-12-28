# Clair Jeux: Fransa üçün ANJ lisenziyalı idman mərcləri və poker müqayisəsi

## Əmrlər
- `npm run build`: qaralama (noindex, çatışmayan yerlər qırmızı görünür)
- `npm run serve`: http://localhost:4173
- `npm run check`: məlumatları ANJ ilə tutuşdurur və bütün linkləri yoxlayır
- `npm run build:prod`: əvvəl yoxlayır, sonra yayım versiyasını `dist/` qovluğuna qurur. Boş sahə varsa, dayanır.

## Doldurulmalı fayllar
`site.config.json`
- `siteName`, `siteUrl` (`https://clairjeux.com`, domen alınandan sonra yazılır, sonda `/` olmadan)
- `editor`: ad-soyad, ünvan, telefon, e-mail, qeydiyyat nömrəsi. Saytda açıq görünür. Dəyərləri `site.config.private.json` faylına yaz: `{"editor": {"fullName": "...", "address": "...", "email": "...", "phone": "...", "registration": "..."}}`. Bu fayl git-ə düşmür, ona görə saytı quran hər kompüterdə ayrıca yaradılmalıdır.
- `host`: hostinqin adı, ünvanı, telefonu, `logRetention` (fransızca, məsələn `30 jours`)
- `mail`: `provider` və `transfers` (AB-dən kənara ötürmə haqqında fransızca cümlə)
- `contracts`: müqaviləli operatorların `id`-ləri. **Saytda yalnız bu brendlər görünür.** Hazırda `["betsson", "bwin", "circusbet"]`. Qalan operatorlar `data/operators.json`-da qalmalıdır: "Vérifier un site" aləti onlardan istifadə edir.
- `trackingHosts`: affiliate şəbəkələrinin domenləri, məsələn `["track.example.com"]`. Operatorun öz domeni olmayan link yalnız bu siyahıdadırsa yayımlanır.
- `euRepresentative`: GDPR 27 üzrə Aİ nümayəndəsinin adı, ünvanı, e-maili. Hüquqşünas lazım olmadığını təsdiqləsə `""`.
- `mail.safeguard`: poçt xidmətinin Aİ-dən kənara ötürmə zəmanəti haqqında fransızca cümlə
- `capitalLinks`: operatorlarda pay yoxdursa `""`, varsa fransızca izah
- `updateFrequency`: `au moins une fois par mois`. Yalnız həqiqətən edəcəksənsə yaz.
- `govLogo`: `static/assets/` içindəki loqo faylının adı
- `robotoBold`: doldurulub (Roboto Bold 3.015, Google Fonts, lisenziya OFL: https://openfontlicense.org)

`data/operators.json`
- `affiliateUrl`: tracking linki, ya da kateqoriyaya görə `{"sport": "...", "cercle": "..."}`. Poker linki yoxdursa `"cercle": null`: düymə operatorun adi poker səhifəsini açır, "Annonce" yazılmır.
  - `catAlert`: kateqoriya səhifəsində düymədən əvvəl çıxan xəbərdarlıq (məsələn Betsson pokeri). Masalar açılanda sil.
  - Hər brendin ayrıca səhifəsi var: `/operateurs/<id>/`. Mətni, tarixləri, lisenziya nömrələri, əlaqələri və mənbələri `src/brands.mjs` faylındadır. Yeni operator əlavə edəndə orada da bölmə yaz, yoxsa sayt qurulmur. Lisenziyanın 5 ili bitəndə yayım dayanır: ANJ-dəki yeni qərarla yenilə. Yalnız mənbəsi olan fakt yaz, bonus və qiymət yazma.
  - `catNote`: fəaliyyət başqa ünvanda təklif olunursa, qeyd (məsələn Unibet-in at yarışı mərcləri zeturf.fr-dədir). `src/brands.mjs`-də `alert` olan brendin səhifəsi xəbərdarlıqla açılır və "Vérifier un site" aləti də xəbərdarlıq göstərir.
  - `brand`: kartın fon və mətn rəngi, məsələn `["#d2161e", "#ffffff"]` (kontrast ən azı 4.5).
  - `logo`: operatorun verdiyi rəsmi loqonun fayl adı (`static/assets/logos/`), yoxdursa `null` və ad böyük şriftlə yazılır. Yayım üçün ya bütün göstərilən operatorların loqosu olmalıdır, ya da heç birinin: yalnız bir qisminin loqosu onları fərqləndirərdi.
  - Link doldurulanda "Annonce" qeydi və açıqlamalar özü yenilənir.

## Hər ay
`npm run check` işlət. Xəta yoxdursa, `anjCheckedAt` və `updatedAt` tarixlərini dəyiş (`policiesUpdatedAt` yalnız məxfilik və ya istifadə şərtlərinin mətni dəyişəndə), yenidən qur və yüklə.
