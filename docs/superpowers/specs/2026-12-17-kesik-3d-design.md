# Kesik 3D: 1-nji wersiýanyň dizaýny

Sene: 2026-12-17. Ýagdaýy: **tassyklandy** (2026-12-17, KaTeX-siz).

Görüp bolýan nusga: <https://claude.ai/artifact/JuTTHSwwL9fZgJWH6HoTGk> (diňe eýesine açyk; pikiri görkezýär, önümiň kody däl).

## 1. Näme we näme üçin

Okuwçy jisimi tekizlik bilen kesýär we kesigiň nähili şekil bolýandygyny görýär. Mugallym şol kesigi ýumuş kagyzy edip çap edýär.

Kesigi tekiz suratda göz öňüne getirmek kyn. Tema mekdepde bar:

- 10-njy synp "Geometriýa" kitabynda aýratyn bölüm: "Köpgranlyklaryň ýönekeý kesiklerini gurmak" [1].
- 11-nji synpyň jemleýji attestasiýasynyň talaby: "prizmanyň dürli kesiklerini gurup, olaryň meýdanlaryny tapyp bilýär" [2].

[2] Özbegistanyň döwlet portalyndan alyndy; [1] hem awtorlaryna görä şol ýurduň kitabyna meňzeýär, ýöne muny tassyklamadym. Türkmenistanyň okuw maksatnamasynda bu tema haýsy synpda geçilýär: **anyk däl**.

"Kesik 3D" uly Math 3D proýektiniň birinji ädimi. Soňky ädimler (Matrisa 3D, Funksiýa 3D) aýratyn dizaýn alar.

## 2. Maksatlar

1. Okuwçy ilki çaklaýar, soň kesýär, soň sebäbini okaýar.
2. Mugallym öz ölçegleri bilen ýumuş taýýarlap, çap edýär.
3. Telefonda we kompýuterde işleýär.
4. Üç dil: türkmen, rus, iňlis.

**1-nji wersiýada ýok:** hasap açmak, serwer, AI, reýting, silindr, konus, şar, AR, internetsiz iş tertibi.

**Şowsuzlyk diýip näme hasaplaýarys?** Nädogry meýdan ýa-da şekil görkezmek. Gural owadan bolup, hasaby ýalňyş bolsa, mugallym oňa ynanmaz.

## 3. Ulanyjy näme edýär?

1. Jisimi saýlaýar we ölçeglerini ýazýar.
2. P, Q, R nokatlary gapyrgalarda süýşürýär, jisimi aýlaýar.
3. "Kesik näçeburçluk bolar?" soragyna jogap saýlaýar.
4. Jisim kesilýär, iki bölek aýrylýar, kesik gyzyl görünýär.
5. Kesigiň hakyky şekilini, taraplaryny, meýdanyny we sebäbini görýär.
6. Nokady ýene süýşürse, hemme zat şobada täzelenýär.
7. "Täze ýumuş" başga kesik döredýär.
8. Ýumuş kagyzyny çap edýär ýa-da surat edip alýar.

## 4. Jisimler we ölçegler

| Jisim | Ölçegleri | Kesigiň iň köp tarapy |
|---|---|---|
| Kub | a | 6 |
| Gönüburçly parallelepiped | a, b, c | 6 |
| Dogry üçburçly prizma | a, h | 5 |
| Dogry dörtburçly piramida | a, h | 5 |
| Dogry tetraedr | a | 4 |

- Ölçeg 2-den 20 sm çenli bitin san. Nokat 0,5 sm ädim bilen süýşýär.
- Jogap wariantlary üçburçlukdan başlap, tablisadaky iň köp tarapa çenli.

## 5. Hasaplama düzgünleri

- Üç nokat bir granda, iki nokat bir gapyrgada ýa-da nokat gapyrganyň ujunda bolsa, ol ýagdaýa geçirilmeýär: nokat soňky dogry ýerinde galýar.
- Kesigiň her tarapy jisimiň bir granynda ýatýar. "Taraplaryň sany kesilen granlaryň sanyna deň" diýmeli däl: tekizlik tutuş bir gapyrgadan geçse, ol gapyrga hem tarap bolýar, ýöne gran kesilmeýär (kubda, 0,5 sm ädimde, ýagdaýlaryň 1,11 %-i).
- Kesigiň depeleri: tekizligiň gapyrgalar bilen kesişýän nokatlary. Gapyrganyň ujundan geçse, şol depe bir gezek alynýar.
- Meýdan bitin takyklykda hasaplanýar, diňe ekranda 0,1-e tegeleklenýär.
- "Täze ýumuş" örän kiçi, örän insiz ýa-da burçy göni ýaly görünýän (160°-dan uly) kesik bermeýär. Laýyk kesik tapylmasa (mysal üçin, esasy 2 sm, beýikligi 20 sm piramida), tapylanlaryň iň düşnüklisini berýär, hiç haçan doňup galmaýar.
- Jogap düwmeleri diňe çaklama: kesigiň şeklini P, Q, R nokatlar kesgitleýär. Ekrandaky sözler muny aýdyň görkezmeli.

## 6. Diller we adalgalar

Her dil özbaşdak doly sözlemlerden durýar. Sözlemi böleklerden ýygnamaýarys, sebäbi türkmen we rus dillerinde goşulmalar üýtgeýär. Saýlanan dil brauzerde ýatda saklanýar. Başlangyç dil türkmençe.

| Türkmen | Rus | Iňlis | Türkmen çeşmesi |
|---|---|---|---|
| gran | грань | face | [3], sah. 115 |
| gapyrga | ребро | edge | [3], sah. 115 |
| depe | вершина | vertex | [3], sah. 117 |
| kesik | сечение | cross-section | [3], sah. 133 |
| köpgranlyk | многогранник | polyhedron | [3], sah. 115 |
| gönüburçly parallelepiped | прямоугольный параллелепипед | cuboid | [3], sah. 117, 120 |
| prizma | призма | prism | [3], sah. 119 |
| piramida | пирамида | pyramid | [3], sah. 122 |
| tetraedr | тетраэдр | tetrahedron | [3], sah. 117 |
| esasynyň tarapy | сторона основания | base side | [3], sah. 122 |
| beýiklik | высота | height | [3], sah. 16 |
| meýdan | площадь | area | [3], sah. 24 |

"Kesim" sözüni kesik manysynda ulanmaýarys: [3] kitapda kesim iki nokadyň arasyndaky çyzyk bölegi. [2] resminamada ol käte kesik manysynda hem gelýär.

Sahypalar PDF faýlyň sahypa belgisi. Rus we iňlis sözlemlerini, türkmen sözlemlerini hem dili gowy bilýän adam okap barlamaly.

## 7. Görnüşi

Garpyz pikiri: daşy ýaşyl, içi gyzyl. Gyzyl reňk diňe kesik üçin. Fon açyk gülgüne, garaňky tertipde goýy ýaşyl. Şrift Geologica.

- Görünmeýän gapyrgalar nokatlanç çyzyk bilen.
- Ölçegleriň harplary jisimiň üstünde hem görünmeli. Nusgada bu entek ýok.
- Ýumuş kagyzy ak fonda gara çyzyk, harplar biri-birini ýapmaly däl.
- 360 px ekranda gapdala süýşmek bolmaly däl.
- 3D ýüklenýänçä şol bir surat SVG bolup derrew görünýär we işleýär. WebGL ýok kompýuterde şol SVG galýar.
- Nokatlar klawiatura bilen hem süýşýär. Hereketi azaltmak sazlamasy açyk bolsa, animasiýa ýok.

## 8. Gurmagyň ýollary

| Ýol | Artykmajy | Kemçiligi |
|---|---|---|
| **A. Täze kod + react-three-fiber (saýlanan)** | Şol bir 3D sahna soňra matrisa, funksiýa we tegelek jisimler üçin gerek bolar | Sahypa agyrrak |
| B. Diňe SVG, 3D kitaphanasyz | Örän ýeňil. Nusga şeýle ýazyldy we bu 5 jisime ýetýär | Egri üstlere we soňky ädimlere amatsyz |
| C. polyhedra-viewer-i üýtgetmek | Taýýar jisimler | React 16, soňky push 2023 |
| D. GeoGebra goýmak | Iň az kod | Programmasy diňe täjirçilik däl ulanyş üçin mugt [4], görnüşi elimizde däl |

**Karar:** KaTeX 1-nji wersiýada ýok. Bu ekranlarda diňe sm², A₁ ýaly ýazgylar bar, olara ýönekeý tekst ýetýär. KaTeX Funksiýa 3D ädiminde gerek bolar.

## 9. Koduň gurluşy

TypeScript, React 19, Vite, three.js, @react-three/fiber. Goýulýan her paket eýesiniň tassyklamasyny talap edýär.

```
src/
  domain/        jisimler, kesik, bölmek, meýdan (React-siz, three-siz)
  application/   ýumuş döretmek, çaklamany barlamak, ýagdaý
  presentation/
    atoms/ molecules/ organisms/
    scene/       react-three-fiber sahnasy
    worksheet/   SVG çyzgy, çap we PNG
  i18n/          tk, ru, en
```

- `domain` hiç zada bagly däl. Beýlekiler oňa bagly.
- Ýumuş kagyzy we tekiz şekil SVG: çapda arassa çykýar.
- Dil faýllary bir görnüşe (type) bagly: terjime ýetmese, kod ýygnalmaýar.
- Onluk belgisini özümiz goýýarys. Öňki proýektde Chromium-da türkmen san formatynyň ýokdugy görüldi.

## 10. Barlag

- Belli jogap: gapyrgasy 6 sm kubuň orta nokatlaryndan geçýän altyburçlugy, meýdany 27√3 sm².
- Tötänleýin barlag: taraplaryň sany = kesilen granlar + tekizlikde ýatan gapyrgalar; iki bölegiň göwrüminiň jemi jisimiň göwrümine deň.
- Ekran barlagy: 360, 720, 1280 px; üç dil; açyk we garaňky tertip.
- Synag: 2–3 mugallym ýa-da okuwçy düşündirişsiz ulanyp görýär.

## 11. Işiň tertibi

Her ädim bir issue we bir PR. Her ädimiň soňunda ekran suraty ýa-da açyp görüp bolýan görnüş görkezilýär.

1. Proýektiň esasy, barlag (CI) we dil gurluşy
2. Geometriýa hasaplamasy we testleri
3. 3D sahna: 5 jisim, aýlamak, nokat süýşürmek
4. Çaklamak, kesmek, netije
5. Ölçegler we "Täze ýumuş"
6. Ýumuş kagyzy: çap we PNG
7. Telefon, klawiatura we dil barlagy

## 12. Açyk sorag

Nirede ýerleşdirmeli? Repo açyk (public). Türkmenistandan haýsy hosting açylýar: **anyk däl**, barlamaly. Bu 1–6 ädimleri saklamaýar.

## Çeşmeler

1. Haýdarow B., Taştemirowa N., Asrorow I. Geometriýa, 10 synp, 2022. Mazmuny: <https://obuchalka.org/20241109166477/geometriya-10-synp-haydarow-b-tatemirowa-n-asrorow-i-2022.html>. Kitabyň özi okalmady, diňe mazmuny.
2. 11-nji synp, matematika, jemleýji attestasiýa, 2025–2026: <https://api-portal.gov.uz/uploads/9/2026/04/16/0060a29a-9c89-17b0-5b72-0bee24038bc0_media_.pdf>, sah. 4.
3. Şadurdyýew G. Geometriýa boýunça başlangyç okuw. Aşgabat, Ylym, 2011: <https://kitaphana.net/book/577>
4. GeoGebra ygtyýarnamasy: <https://www.geogebra.org/license>
