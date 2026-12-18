# Funksiýa 3D: dizaýn

Senesi: 2026-12-18. Ýagdaýy: eýesi meýilnama boýunça dowam etmegi tabşyrdy ("meýilnama görä dowam et", 2026-12-18). Dizaýn kararlary meniňki (eýesiniň tabşyrygy: frontend kararlaryny çeşmeler bilen özüm berýärin).

## 1. Näme we näme üçin

Funksiýa 3D Math 3D-niň üçünji guraly (eýesiniň tertibi: Kesik, Matrisa, Funksiýa). Talyp iki üýtgeýänli z = f(x, y) funksiýanyň grafigini, ýagny üsti görýär we ony tekizlik bilen kesýär.

**Kim üçin:** ýokary okuw jaýynyň talyplary, Matrisa 3D ýaly. "Köp üýtgeýänli funksiýalar" "Ýokary matematika" dersiniň bir bölümi [1, § 7].

**Näme üçin "kesik":** kitapdaky iki esasy düşünje üsti tekizlik bilen kesmek arkaly düşündirilýär:
- **dereje çyzygy:** f(x, y) = C deňligi kanagatlandyrýan nokatlar [1, sah. 11]. Bu üsti z = C tekizlik bilen kesmekdir.
- **hususy önüm:** f′x(x₀, y₀) = tg α. Bu ýerde α burç Ox oky bilen y = y₀ tekizligiň üsti kesip emele getirýän çyzygyna A nokatda geçirilen galtaşýanyň arasyndaky burç [1, sah. 16]. f′y üçin x = x₀ tekizlik.

Şeýlelikde Funksiýa 3D Kesik 3D-niň dowamy: köpgranlygyň ýerine egri üst.

## 2. Maksatlar

- Talyp dereje çyzyklarynyň üstüň z = C kesigidigini we "karta" ýaly tekizlige geçirilýändigini görýär.
- Hususy önümiň kesik çyzygyna geçirilen galtaşýanyň eňňitligidigini görýär: alamaty we takmyny bahasy.
- Ilki çaklaýar, soň görýär (Predict, Observe, Explain), Kesik we Matrisa ýaly.
- Taýýar mysallar we öz formulasy.
- Mugallym üçin ýumuş kagyzy: çap we PNG.
- Türkmen, rus, iňlis dilleri.

**Maksat däl (1-nji wersiýa):** ekstremum, ikinji tertipli önümler, gradiýent, ikigat integral, parametrik üstler. Bular soňa.

**Bolmaly däl:** formula ýazylanda sahypa doňmaly däl; `eval` ýaly howply usul bilen formula hasaplanmaly däl; kesgitlenmedik nokatlarda (mysal üçin 1/x) ýalňyş surat çyzylmaly däl; Kesik we Matrisa bozulmaly däl.

## 3. Ekran

Kesik we Matrisa bilen birmeňzeş tertip: çepde surat (aýlanýar), sagda panel. Telefonda surat ýokarda berkidilýär (diňe ýer bolanda, Matrisa M7 düzgüni).

- **Surat:** oklar, üst (x, y ∈ [−2; 2]), üstüň ýokarky tarapy esasy reňkde, aşaky tarapy kesik reňkinde (Matrisadaky "içi" ýaly). Kesgitlenmedik ýa-da gaty uly bahalarda öýjük çyzylmaýar (deşik).
- **Kesik saýlamak:** z = C (dereje çyzygy), y = y₀ (f′x), x = x₀ (f′y). Süýşüriji bilen C, y₀ ýa-da x₀; A nokat üçin ikinji süýşüriji.
- **z = C:** tekizligiň gyrasy, üstdäki çyzyk we aşakda xy tekizlikdäki şol çyzyk.
- **y = y₀:** tekizligiň gyrasy, kesik çyzygy, A nokat, galtaşýan we "f′x(x₀; y₀) = tg α ≈ …".

## 4. Ýumuşlar

Dört görnüş, her gezek başga görnüş (Matrisa ýaly):
1. Dereje çyzyklary nähili? töwerekler / ellipsler / giperbolalar / göni çyzyklar.
2. A nokatda f′x-iň alamaty: položitel / otrisatel / nola deň.
3. A nokatda f′y-iň alamaty.
4. f′x(x₀; y₀) näçä deň? dört san.

Jogapdan öň kesik görkezilmeýär, jogapdan soň kesik we düşündiriş.

## 5. Tehniki kararlar

- **Surat SVG-de**, Matrisa ýaly: bir çyzgy usuly ekran we kagyz üçin. Üst 24×24 öýjük, çuňluk boýunça tertiplenýär (painter's algorithm). Kesik çyzyklary hem şol tertibe goşulýar, şonuň üçin üstüň arkasyndaky bölegi ýapylýar.
- **Formula:** öz gysga parserimiz (recursive descent), `eval` ýok. +, −, ·, /, ^, sin, cos, tg, ctg, exp, ln, sqrt, abs, π, e; "2x" ýaly gizlin köpeltmek; onluk belgisi nokat ýa-da otur.
- **Hususy önüm:** merkezi tapawut, h = 10⁻⁴; ekranda "≈" bilen.
- **Dereje çyzygy:** marching squares.

## 6. Adalgalar

[1] kitapdan: köp üýtgeýänli funksiýa, dereje çyzygy, dereje üsti, hususy önüm, galtaşýan, galtaşýan tekizlik, üst, applikata.

## 7. Işiň tertibi

1. Menýu (#funksiya) we formula, hususy önüm, dereje çyzygy hasaplamasy
2. Sahna: üst, oklar, aýlamak, taýýar mysallar, öz formulasy
3. Kesikler: z = C, y = y₀, x = x₀, galtaşýan
4. Ýumuşlar
5. Ýumuş kagyzy
6. Telefon, klawiatura we dil barlagy

## Çeşmeler

1. Aşyrow O. we başg. Ýokary matematika, II kitap. Aşgabat, Türkmen döwlet neşirýat gullugy, 2012: <https://kitaphana.net/book/2225>
