# Aýlanma jisimler: Math 3D-iň altynjy guraly (dizaýn)

Sene: 2026-12-23. Ýagdaýy: ulanyjynyň tassyklamagyna garaşýar.

## 1. Näme we näme üçin

Silindr, konus we şar tekizlik bilen kesilýär. Okuwçy kesigiň haýsy egri boljagyny çaklaýar, soň görýär we sebäbini okaýar. Esasy pikir: **konusy kesýän tekizligiň diňe ýapgytlygy egriniň görnüşini kesgitleýär** (tegelek, ellips, parabola, giperbola), beýikligi bolsa diňe ölçegini. Bu "koniki kesikler" iki müň ýyl mundan ozal grekleriň tapan zady [1, sah. 86], 3D surat ony kitapdan has aýdyň görkezýär.

Kesik guralyna degilmeýär: ol gapyrgalardaky P, Q, R nokatlaryna daýanýar, tegelek jisimleriň bolsa gapyrgasy ýok. Ulanyjy aýratyn gural saýlady (2026-12-23).

**Şowsuzlyk näme?** Nädogry egri ady ýa-da nädogry meýdan. Gural owadan bolup, hasaby ýalňyş bolsa, mugallym oňa ynanmaz (Kesik dizaýnyndaky ýaly).

## 2. Maksatlar we çäkler

Maksatlar:
1. Okuwçy ilki çaklaýar, soň kesýär, soň çözülişi okaýar (beýleki bäş gural ýaly).
2. Mugallym ýumuş kagyzyny çap edýär we ýumşuň salgysyny synpa iberýär.
3. Telefonda we kompýuterde, üç dilde işleýär. AI mugallym bu guralda hem bar.

1-nji wersiýada ýok: ýapgyt silindr we konus (kitap hem diňe göni jisimlere seredýär [1, sah. 125–126]); iki boşlukly (goşa) konus; göwrümler; tekizligi nokatlar bilen bermek.

## 3. Jisimler we adalgalar

| Jisim | Ölçegleri | Çeşme |
|---|---|---|
| Silindr | radius r, beýiklik h | [1, sah. 124–125] |
| Konus | radius r, beýiklik h | [1, sah. 125–126] |
| Şar | radius R | [1, sah. 126–127] |

Ölçegler 2-den 20 sm çenli bitin san (Kesik ýaly).

| Türkmen | Rus | Iňlis | Çeşme |
|---|---|---|---|
| aýlanma jisimler | тела вращения | solids of revolution | [1, sah. 124] |
| emele getiriji | образующая | generator | [1, sah. 125] |
| ok | ось | axis | [1, sah. 125] |
| konusyň depesi, esasy | вершина, основание | apex, base | [1, sah. 125] |
| sfera (şar üsti) | сфера | sphere | [1, sah. 126] |
| ellips, giperbola, parabola | эллипс, гипербола, парабола | ellipse, hyperbola, parabola | [1, sah. 83–86] |
| koniki kesikler | конические сечения | conic sections | [1, sah. 86] |
| ýarym oklar a, b | полуоси | semi-axes | [1, sah. 84] |

Menýudaky ady: **Aýlanma**; salgysy `#aylanma`.

## 4. Okuwçy näme edýär

```
┌ Math 3D   Kesik Matrisa … Aýlanma            TK RU EN ┐
│                                                        │
│   [3D: konus, ýaşyl;      │  Jisim: (Silindr)(Konus)(Şar)
│    tekizlik ýarym-dury;   │  r [ 4 ] sm   h [ 8 ] sm
│    kesik gyzyl]           │  Ýapgytlyk  ●────── 30°
│                           │  Beýiklik   ───●─── 3 sm
│   [Gapdaldan görnüş:      │
│    üçburçluk, kesýän      │  Kesik haýsy egri?
│    çyzyk, iki burç]       │  (tegelek)(ellips)(parabola)(giperbola)
│                           │  … çözülişi, AI mugallym, kesgitlemeler
```

1. Jisimi saýlaýar we ölçeglerini ýazýar.
2. Tekizligi iki süýşüriji bilen dolandyrýar: **ýapgytlygy** (esas bilen burçy, 0°–90°, 1° ädim) we **beýikligi** (tekizligiň oky kesýän ýeri). Şarda diňe merkezden uzaklyk d bar: tegelek simmetriýa sebäpli ýapgytlyk hiç zady üýtgetmeýär. Süýşürijiler klawiatura bilen hem işleýär.
3. Çaklama düwmesine basýar; kesik açylýar: jisim kesilýär, kesik gyzyl görünýär.
4. Kesigiň hakyky şekilini (tekizlige perpendikulýar seredilende) görýär: ady, ölçegleri, meýdany.
5. **Gapdaldan görnüş** (SVG) hemişe görünýär: konus üçburçluk, tekizlik çyzyk bolup görünýär, iki burç bellenýär: tekizligiň ýapgytlygy θ we emele getirijiniň ýapgytlygy γ. Egriniň görnüşini şu iki burçy deňeşdirip bilýäris, şonuň üçin bu surat düşündirişiň merkezi.
6. 3D ýüklenýänçä gapdaldan görnüş we hakyky şekil derrew işleýär (Kesik ýaly).

## 5. Matematika

Göni konus, esas bilen emele getirijiniň burçy γ = arctg(h / r). Tekizligiň esas bilen burçy θ. Gapdal üst bilen kesişme:

| Şert | Egri |
|---|---|
| θ = 0 | tegelek |
| 0 < θ < γ | ellips |
| θ = γ | parabola |
| θ > γ | giperbola (bir şahasy) |

Çeşme: ekssentrisitet e = cos ψ / cos φ, ψ tekizligiň ok bilen burçy, φ emele getirijiniň ok bilen burçy [2, «Эксцентриситет»]; ψ = 90° − θ, φ = 90° − γ, onda e < 1 ⇔ θ < γ, e = 1 ⇔ θ = γ (meniň getirip çykarmam; testler san usuly bilen barlar).

Bilmeli jikme-jiklikler:
- Mekdep konusynyň esasy bar we bir boşlukly. Parabola we giperbola hemişe esas bilen ýapylýar: kesik "parabolanyň bölegi + esasdaky kesim" bolýar. Ellips hem esasa degse şeýle bolýar. Soragda **gapdal üstüň egrisi** soralýar; hakyky şekil doly kesigi (egri + kesim) görkezýär.
- Tekizlik depeden geçse kesik nokat, bir emele getiriji ýa-da üçburçluk bolýar [2]. Erkin tertipde görkezilýär we atlandyrylýar; ýumuşlarda bolmaýar.
- Silindr: θ = 0 tegelek; esaslara degmese ellips, ýarym oklary r we r / cos θ, meýdany πr² / cos θ [1, sah. 84: S = πab]; esasa degse ellipsiň bölegi; θ = 90° gönüburçluk (ini 2√(r² − x²)).
- Şar: kesik hemişe tegelek, r = √(R² − d²) [1, sah. 137–138], meýdany π(R² − d²).
- Meýdanlar π-niň köpeldijisi hökmünde anyk saklanýar (mysal: 12π sm²), diňe ekranda san görnüşi hem goşulýar. Kesik-däki "bitin takyklyk" düzgüni ýaly.

## 6. Ýumuşlar (dört görnüş, aralaşdyrylyp)

1. **Konusyň egrisi:** r, h we θ berilýär → tegelek / ellips / parabola / giperbola. γ-ny θ-dan tapawutly saýlamak (iň az 5°), parabola ýumşunda bolsa h / r we θ takyk gabat gelýän san jübütleri (mysal: r = h, θ = 45°).
2. **Şaryň kesiginiň radiusy:** R we d → r. Pifagor üçlükleri bilen bitin jogap (5-3-4, 10-6-8, 13-5-12, 17-8-15).
3. **Kesigiň meýdany:** şar (π(R² − d²)) ýa-da silindriň ellipsi (θ = 60° → 2πr²). Ýalňyş wariantlar ýygy ýalňyşlardan: π-siz, r² ýerine r, cos ýerine sin.
4. **Silindriň kesigi:** θ we beýiklik → tegelek / ellips / ellipsiň bölegi / gönüburçluk.

Hemme ýumuş tohumdan (seed) döredilýär, salgysy paýlaşylýar (`#aylanma?task=…`), işlenen çözülişi ädimme-ädim bar.

## 7. Gurluş (Kesik-iň we beýleki guralyň bölekleri)

- `domain/roundSolids.ts`: jisimler, tekizlik, kesişme egrisi (görnüşi, parametrleri, çyzmak üçin nokatlar), meýdan π-niň köpeldijisi bilen. Arassa funksiýalar, üç.js-siz.
- `application/roundTask.ts`, `roundSolution`: ýumuşlar we ädimler.
- Sahna: täze `RoundScene` (react-three-fiber, Kesik-iň SolidScene ýaly gijä galyp ýüklenýär), kesişme egrisini domain-den alyp, gyzyl meýdan edip çyzýar; jisim kesiş tekizligi bilen kesilýär.
- Gapdaldan görnüş we hakyky şekil: SVG, derrew.
- Gaýtadan ulanylýar: GuessPanel, Tutor, Theory, ShareTask, ýumuş kagyzy, SiteHeader, baş sahypa (altynjy setir, nyşan).
- AI mugallym: serwerdäki `TOOLS` sanawyna we düzgünlere `aylanma` goşulýar, serwer täzeden goýulýar.
- Testler: her egri üçin gapdal üstden 1000 nokat alyp, tekizlikdäki koordinatalarynda egriniň deňlemesine laýyk gelýändigini barlamak (garaşsyz barlag); ýumuş jogaplaryny 2000 tohumda garaşsyz hasaplamak (barlagdaky ýaly).

## 8. Ädimler (her ädimden soň netije görkezilýär)

1. Domain matematikasy + gapdaldan görnüş + hakyky şekil, erkin tertip (3D-siz).
2. 3D sahna.
3. Ýumuşlar, çözülişler, ýumuş salgysy.
4. Kesgitlemeler, ýumuş kagyzy, AI mugallym, baş sahypa.

## 9. Gurmagyň ýollary (saýlanan: B)

| Ýol | Artykmajy | Kemçiligi |
|---|---|---|
| A. Kesik-iň içinde | Ähli jisim bir ýerde | Köpburçluk paneli we egri dolandyryşy garyşýar; Kesik-iň barlanan kody üýtgeýär |
| **B. Aýratyn gural (saýlandy)** | Her guralyň öz düşnükli dolandyryşy; Kesik-e degilmeýär | Menýuda alty gural |
| C. Nokatlary egri üste goýmak | Kesik-e iň ýakyn | Şarda kesik hemişe tegelek; konusda isleýän egrini almak kyn |

## 10. Builder-e galdyrylanlar (meniň kararlarym)

- θ = 90° bolanda tekizlik oka parallel bolýar we oky kesmeýär: şonda ikinji süýşüriji "okdan uzaklyk" bolýar (0-dan r-e çenli).
- Süýşürijileriň ädimi 1° we 0,5 sm; parabola diňe takyk θ = γ bolanda (süýşüriji γ-a "ýapyşýar", ±0,5° içinde).
- Reňkler Kesik-iňki: daşy ýaşyl, kesik gyzyl.
- 3D-de tekizlik ýarym-dury; azaldylan hereket sazlamasynda animasiýa ýok.

## Çeşmeler

1. Şadurdyýew G. Geometriýa boýunça başlangyç okuw. Aşgabat, Ylym, 2011: <https://kitaphana.net/book/577> (sahypalar PDF faýlyň sahypa belgisi).
2. Коническое сечение, Wikipedia (ru), «Эксцентриситет» we giriş bölümi: <https://ru.wikipedia.org/wiki/Коническое_сечение> (okalan: 2026-12-23).

Anyk däl: Türkmenistanyň häzirki okuw maksatnamasynda koniki kesikleriň haýsy synpda geçilýändigi.
