# Više lovačkih društava

Bilješke iz razgovora 20. 12. 2026. Ovo još nije napravljeno u kodu. Služi da se kasnije zna što treba složiti.

## Cilj

Aplikacija trenutno radi za jedno društvo, LD Patka. Kasnije je trebaju koristiti i druga društva, na primjer još pet. Svako društvo treba svoju kartu, svoje čeke i svoja hranilišta.

Ne treba raditi šest odvojenih kopija aplikacije. Jedna aplikacija treba poslužiti više društava, a podaci svakog društva trebaju ostati odvojeni.

## Što je danas vezano samo uz Patku

- Baza je zakucana na `clubs/patka`.
- Katalog mjesta dolazi iz `stands.json`.
- Karta dolazi iz `map_loviste.webp` i `map_loviste_view.webp`.
- Stranica karte ima fiksnu datoteku pregleda i fiksne dimenzije.
- Prijava pretvara broj iskaznice u email na domeni `members.ld-patka.hr`.
- Admin kod je jedna zajednička konstanta, `LDADMIN`.
- Pravila baze dopuštaju samo putanju `clubs/patka`.
- Naziv, logo, lov na patke i reset u 12:00 po Zagrebu vrijede za cijelu aplikaciju.
- U razvoju se stanje sprema u preglednik, u jedan ključ `ld-patka-club-state`.

Zbog toga drugo društvo danas ne može dobiti svoju kartu ni svoja mjesta. Ista iskaznica u dva društva bi se sudarila.

## Kako složiti više društava

Jedan Firebase projekt i jedna Angular aplikacija dovoljni su za šest društava. Svako društvo dobije svoj zapis:

```text
clubs/{clubId}
  name, slug, ground, timezone, resetHour
  map: { file, viewFile, width, height }
  features: { duckHunt: true/false }
  stands/{standId}
  members/{uid}
  occupancies/{huntingDay_standId}
  sightings/{id}
  claimEvents/{id}
  duckSignups/{id}
```

Karta i katalog više ne idu u zajednički `public/` folder. Učitavaju se tek kad se zna koje je društvo odabrano: karta iz Firebase Storagea, mjesta iz `clubs/{clubId}/stands`.

Putanja kluba tada postaje `clubs/{clubId}`. Pravila baze moraju koristiti taj isti `clubId` i provjeriti da je korisnik član baš tog društva. Član Patke ne smije čitati ni mijenjati podatke drugog društva.

Koordinate čeka i hranilišta moraju biti u odnosu na kartu tog društva, kao što su sada `x` i `y` u `stands.json` u odnosu na kartu Patke. Administrator može točke postaviti na karti, ili se mjesta mogu uvesti iz JSON/CSV datoteke s kodom, vrstom mjesta i koordinatama.

Za novo društvo treba:

- naziv
- logo
- lovište i poveznicu
- kartu lovišta
- popis čeka i hranilišta s koordinatama
- članove, kad se uvedu u bazu

Svako društvo ima svoj naziv i svoj logo. Boje unutar aplikacije ostaju iste kao sada, zelene, za sva društva.

Lov na patke i popis divljači mogu biti postavke društva. Patka ih može zadržati, a drugo društvo ih može isključiti.

## Prijava i izbor društva

Dogovoreno je ovo:

- Korisnik koji je član više društava prvo bira u koje društvo želi ući.
- Ako je član samo jednog društva, ulazi odmah u to društvo.
- U aplikaciji vidi samo kartu, čeke i hranilišta odabranog društva.
- Kasnije može promijeniti društvo, bez nove registracije.
- Aplikacija na uređaju može zapamtiti zadnje odabrano društvo.

Prijava i članstvo trebaju biti na razini osobe, a ne samo na razini jednog društva. Inače aplikacija ne može znati da je isti lovac član dva društva.

Identitet ne smije biti samo broj iskaznice. Dva društva mogu imati istu iskaznicu. Račun zato treba biti vezan uz osobu, a članstvo uz društvo.

Registracija treba pozivni kod tog društva. Zajednički `LDADMIN` ne smije vrijediti za sva društva. Članovi društva vide aplikaciju tek kad se uvedu u bazu.

## Jedna čeka, samo u jednom društvu

Dogovoreno je ovo:

- Za jedan lovni dan lovac smije imati samo jednu svoju čeku.
- Ta čeka je u jednom društvu ili u drugom, ne u oba istovremeno.
- Ako zauzme čeku u drugom društvu, prva se oslobađa.
- Samo otvaranje drugog društva ne oslobađa čeku. Čeka se mijenja tek kad lovac stvarno zauzme drugu.

To se nastavlja na pravilo koje aplikacija već ima unutar Patke: kad lovac zauzme drugu čeku, prethodna se oslobađa. Za više društava isto pravilo treba vrijediti preko svih društava u kojima je ta osoba član.

Primjer: član ujutro zauzme čeku 17 u Patki. Poslijepodne uđe u drugo društvo i zauzme njihovu čeku 4. Čeka 17 u Patki tada postaje slobodna, a zauzeta ostaje samo čeka 4.

Provjera mora biti u bazi, ne samo na ekranu. Ako se gleda samo trenutno otvoreno društvo, lovac bi mogao zauzeti čeku u Patki, promijeniti društvo i zauzeti još jednu.

## Lov na patke

Prijava na lov na patke ne ulazi u pravilo jedne čeke. To je posebna prijava.

Za jedan lovni dan lovac se može prijaviti na lov na patke samo u jednom društvu. Ne može biti prijavljen i u Patki i u drugom društvu.

Ako se prijavi u drugom društvu, prijava u prvom se skida. Samo otvaranje drugog društva ne skida prijavu.

Lovac istog dana može imati svoju čeku u jednom društvu i prijavu na lov na patke u drugom društvu.

## Zauzeće za turista

Zauzeće čeke za turista ostaje odvojeno od vlastite čeke. Predsjednik, skriveni administrator ili lovnik može zauzeti čeku za gosta i pritom zadržati svoju čeku.

Gosta smije rezervirati samo u društvu u kojem ima tu ulogu. Lovnik u Patki ne može rezervirati čeku za gosta u drugom društvu, osim ako i tamo ima ulogu lovnika ili predsjednika. Skriveni administrator može to u svakom društvu.

Još treba istražiti smije li lovnik rezervirati gosta u jednom društvu, a svoju čeku držati u drugom društvu.

## Izgled

Svako društvo ima svoj naziv i svoj logo. Oni se prikazuju kad je to društvo odabrano.

Boje unutar aplikacije ostaju iste kao sada, zelene, za sva društva.

## Uloge

Za sada trebaju samo ove uloge:

- Administrator
- Predsjednik
- Lovnik
- Član

U aplikaciji danas postoje administrator, lovnik i član. Lovnik je uloga koja danas može prijavljivati čeke za turiste. U ranijim bilješkama ta je uloga bila nazvana čuvar.

Administrator i predsjednik imaju iste ovlasti upravljanja. Razlika je u dosegu i vidljivosti:

- Administrator je vlasnik aplikacije. Upravlja svim društvima i ne vidi se na popisu članova društva.
- Predsjednik upravlja samo onim jednim društvom u kojem je predsjednik. Vidi se na popisu članova tog društva.

Uloga lovnika i člana vrijedi po društvu. Ista osoba može biti lovnik u jednom društvu, a običan član u drugom.

Za sada ne treba još koja uloga.

## Vlasnik aplikacije

Vlasnik aplikacije je jedan jedinstveni administrator iznad svih društava. Može ući u svako društvo, testirati i provjeriti probleme.

Taj račun se ne prikazuje na popisima članova društva.

## Osnivanje društva

Novo društvo za sada i ubuduće može dodati samo vlasnik aplikacije. Predsjednik pojedinog društva ne može osnovati ni dodati novo društvo.

Kad se doda novo društvo, administrator nije vidljiv jer upravlja svim društvima. Prvi vidljivi član nije bitan u trenutku dodavanja. Članovi društva vide aplikaciju tek kad se svi uvedu u bazu.

## Optimizacija

Najveći teret su karte. Service worker sada unaprijed sprema sve slike. Ako se u aplikaciju stave karte šest društava, svaki mobitel bi ih sve skidao.

Zato:

- u aplikaciji ostaje samo mala pregledna karta odabranog društva
- puna karta se učitava samo pri preuzimanju označene karte
- karte ostalih društava se ne spremaju unaprijed
- za jako velike karte kasnije ima smisla rezati kartu na pločice

U bazi treba slušati samo podatke trenutnog društva i trenutnog lovnog dana. Cijela povijest zauzeća ne treba stizati na svaki mobitel pri svakom otvaranju.

I lokalni ključ spremanja treba uključiti društvo, inače bi se podaci klubova miješali.

## Redoslijed kad se bude radilo

1. Uvesti `clubId` i maknuti fiksni `clubs/patka`, `stands.json` i fiksne datoteke karte.
2. Prijava: izbor društva ako je korisnik član više društava, zatim rad samo unutar odabranog društva.
3. Pravila baze po članstvu u društvu.
4. Pravilo jedne vlastite čeke po lovnom danu, preko svih društava.
5. Prijava na lov na patke samo u jednom društvu, odvojeno od pravila čeke.
6. Zauzeće za turista samo u društvu gdje osoba ima ulogu lovnika ili predsjednika, ili ako je skriveni administrator.
7. Naziv i logo po društvu, uz postojeće zelene boje aplikacije.
8. Karte i katalozi po društvu, bez učitavanja tuđih karata.
9. Novo društvo dodaje samo vlasnik aplikacije.
10. Dodati ulogu predsjednika i odvojiti skrivenog vlasnika aplikacije od popisa članova.
11. Tek onda dodati ostala društva.

## Odgovoreno 20. 12. 2026.

- Prijava na lov na patke ne ulazi u pravilo jedne čeke. Lovac se za jedan lovni dan može prijaviti samo u jednom društvu.
- Zauzeće za turista ostaje odvojeno od vlastite čeke. Gosta se može rezervirati samo u društvu gdje osoba ima ulogu lovnika ili administratora.
- Svako društvo ima svoj naziv i logo. Boje aplikacije ostaju zelene kao sada.
- Lovac istog dana može imati svoju čeku u jednom društvu i prijavu na lov na patke u drugom društvu.
- Ista osoba može biti lovnik u jednom društvu, a običan član u drugom.
- Novo društvo može dodati samo vlasnik aplikacije. To vrijedi za sada i ubuduće.
- Vlasnik aplikacije je jedan skriveni administrator. Može testirati sva društva i provjeriti probleme, a ne vidi se na popisima članova.
- Uz postojeće uloge treba dodati predsjednika. U aplikaciji danas postoje administrator, lovnik i član.
- Administrator i predsjednik imaju iste ovlasti. Administrator upravlja svim društvima i nije vidljiv na popisu članova. Predsjednik upravlja samo svojim društvom i vidi se na popisu.
- Kad se doda novo društvo, prvi vidljivi član nije bitan. Članovi vide aplikaciju tek kad se uvedu u bazu.
- Za sada ne treba još koja uloga osim administratora, predsjednika, lovnika i člana.

## Otvorena pitanja

Ova dva pitanja treba još raspitati:

- Može li lovnik rezervirati gosta u jednom društvu, a svoju čeku držati u drugom društvu?
- Može li ista osoba biti predsjednik u više društava, ili samo u jednom?
