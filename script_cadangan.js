const KONFIGURASI = {
    kecepatanMobil: 2,
    jarakAman: 80,
    waktuLampuHijau: 5000,
    waktuLampuKuning: 2000,
    waktuMunculMobil: 2500
};

const DATA_ARAH = {
    'utara': {
        nama: 'utara',
        gerakX: 0,
        gerakY: -1,            
        posisiAwalX: 430,
        posisiAwalY: 650,
        garisStop: 360, 
        gambar: 'assets/car-north.svg',
        lebar: 30,
        tinggi: 50
    },
    'selatan': {
        nama: 'selatan',
        gerakX: 0,
        gerakY: 1,  
        posisiAwalX: 370,
        posisiAwalY: -50,
        garisStop: 240,
        gambar: 'assets/car-south.svg',
        lebar: 30,
        tinggi: 50
    },
    'timur': {
        nama: 'timur',
        gerakX: 1,              
        gerakY: 0,
        posisiAwalX: -50,
        posisiAwalY: 330,
        garisStop: 340,
        gambar: 'assets/car-east.svg',
        lebar: 50,
        tinggi: 30
    },
    'barat': {
        nama: 'barat',
        gerakX: -1,             
        gerakY: 0,
        posisiAwalX: 850,
        posisiAwalY: 270,
        garisStop: 460,
        gambar: 'assets/car-west.svg',
        lebar: 50,
        tinggi: 30
    }
};
// bikin lampu lalu lintas
class LampuLaluLintas {
    constructor(idElemen) {
        this.wadah = document.getElementById(idElemen);

        // Kalo di HTML kosong, pakai kode buat lampunya
        if (this.wadah.children.length === 0) {
            this.buatLampuOtomatis();
        }

        // Simpan elemen lampu merah, kuning, hijau ke variabel dibawah
        this.lampuMerah = this.wadah.querySelector('.light.red');
        this.lampuKuning = this.wadah.querySelector('.light.yellow');
        this.lampuHijau = this.wadah.querySelector('.light.green');

        // Buat warna awal jadi merah dulu
        this.statusSekarang = 'red';
        this.nyalakan('red');
    }

    // Fungsi bantu buat bikin elemen HTML div lampu
    buatLampuOtomatis() {
        // ada 3 warna (jelas lah)
        const warnaWarna = ['red', 'yellow', 'green'];

        // Ulangi untuk setiap warna
        warnaWarna.forEach(function (warna) {
            const elemenBaru = document.createElement('div');
            elemenBaru.className = 'light ' + warna;
            this.wadah.appendChild(elemenBaru);
        }.bind(this));
    }

    nyalakan(warna) {
        this.statusSekarang = warna;

        this.lampuMerah.classList.remove('active');
        this.lampuKuning.classList.remove('active');
        this.lampuHijau.classList.remove('active');

        // Nyalakan yang dipilih sistem
        if (warna === 'red') {
            this.lampuMerah.classList.add('active');
        } else if (warna === 'yellow') {
            this.lampuKuning.classList.add('active');
        } else if (warna === 'green') {
            this.lampuHijau.classList.add('active');
        }
    }
}
 // class mobil nya, mulai sulit...
class Mobil {
    constructor(id, dataArah) {
        this.id = id;
        this.dataArah = dataArah;

        // Atur posisi awal mobilnya
        this.x = this.dataArah.posisiAwalX;
        this.y = this.dataArah.posisiAwalY;

        this.sedangBerhenti = false;

        // Bikin elemen HTML mobil
        this.elemen = document.createElement('div');
        this.elemen.className = 'car';

        // Atur ukuran dan gambarnya
        this.elemen.style.width = this.dataArah.lebar + 'px';
        this.elemen.style.height = this.dataArah.tinggi + 'px';
        this.elemen.style.backgroundImage = 'url(' + this.dataArah.gambar + ')';

        // Masukkan mobil ke layar (ke dalam div id="simulation-container")
        const areaSimulasi = document.getElementById('simulation-container');
        areaSimulasi.appendChild(this.elemen);

        // Update posisi gambar di layar
        this.updatePosisiLayar();
    }

    // Fungsi untuk jalan
    jalan() {
        // Kalau disuruh berhenti, jangan jalan
        if (this.sedangBerhenti === true) {
            return;
        }

        // Hitung posisi baru
        this.x = this.x + (this.dataArah.gerakX * KONFIGURASI.kecepatanMobil);
        this.y = this.y + (this.dataArah.gerakY * KONFIGURASI.kecepatanMobil);

        // Pindahkan gambar di layar
        this.updatePosisiLayar();
    }

    // Fungsi update CSS biar gambar bergerak
    updatePosisiLayar() {
        this.elemen.style.transform = 'translate(' + this.x + 'px, ' + this.y + 'px)';
    }

    // Fungsi hapus mobil (kalau sudah lewat layar)
    hapus() {
        this.elemen.remove();
    }

    // Cek apa mobil sudah keluar jauh dari layar?
    sudahKeluar() {
        if (this.x < -100 || this.x > 900 || this.y < -100 || this.y > 700) {
            return true; // Ya, sudah keluar
        } else {
            return false; // Belum
        }
    }
}

class Simulasi {
    constructor() {
        this.daftarMobil = []; // Tempat simpan semua mobil aktif
        this.skor = 0;
        this.totalMobilLewat = 0;

        // Siapkan 4 lampu lalu lintas
        this.lampuLampu = {
            'utara': new LampuLaluLintas('light-north'),
            'selatan': new LampuLaluLintas('light-south'),
            'timur': new LampuLaluLintas('light-east'),
            'barat': new LampuLaluLintas('light-west')
        };

        this.waktuBerjalan = 0;
        this.waktuSpawnTerakhir = 0;
        this.simulasiAktif = false;

        // Siapkan tombol-tombol
        this.aturTombol();
    }

    aturTombol() {
        // Tombol Start
        const tombolStart = document.getElementById('start-btn');
        tombolStart.onclick = () => {
            if (this.simulasiAktif === false) {
                this.mulai();
            }
        };

        // Tombol Reset
        const tombolReset = document.getElementById('reset-btn');
        tombolReset.onclick = () => {
            this.reset();
        };
    }

    mulai() {
        if (this.simulasiAktif) return;

        this.simulasiAktif = true;
        this.waktuUpdateTerakhir = performance.now();
        this.loop();
    }   


    reset() {
        this.simulasiAktif = false;

        // Hapus semua mobil satu per satu
        this.daftarMobil.forEach(mobil => {
            mobil.hapus();
        });
        this.daftarMobil = []; // Kosongkan daftar

        // Reset tulisan jumlah mobil
        document.getElementById('car-count').textContent = '0';

        this.waktuBerjalan = 0;
        this.updateWarnaLampu(0);
    }
    // bug pause gabisa dipake
    pause() {
        this.simulasiAktif = false;

        if (this.simulasiAktif) {
            cancelAnimationFrame(this.simulasiAktif);
            this.simulasiAktif = null;
        }
    }


    loop(timestamp) {
        if (this.simulasiAktif === false) {
            return; // Berhenti kalau tidak aktif
        }

        // Hitung selisih waktu biar animasi halus, fungtion bikin pusing but somehow I can make it
        if (!timestamp) timestamp = performance.now();
        const selisihWaktu = timestamp - this.waktuUpdateTerakhir;
        this.waktuUpdateTerakhir = timestamp;

        // 1. Update Warna Lampu
        this.updateWarnaLampu(selisihWaktu);

        // 2. Munculkan Mobil Baru (Spawn)
        this.waktuSpawnTerakhir = this.waktuSpawnTerakhir + selisihWaktu;
        if (this.waktuSpawnTerakhir > KONFIGURASI.waktuMunculMobil) {
            this.munculkanMobil();
            this.waktuSpawnTerakhir = 0; // Reset timer spawn
        }

        // 3. Update Semua Mobil
        for (let i = this.daftarMobil.length - 1; i >= 0; i--) {
            const mobil = this.daftarMobil[i];

            // Cek Tabrakan & Lampu
            this.cekLogikaMobil(mobil);

            // Gerakkan Mobil
            mobil.jalan();

            // Kalau keluar layar, hapus
            if (mobil.sudahKeluar()) {
                mobil.hapus();
                this.daftarMobil.splice(i, 1); // Hapus dari daftar

                // Update teks jumlah
                document.getElementById('car-count').textContent = this.daftarMobil.length;
            }
        }

        // Minta browser jalankan loop lagi frame berikutnya
        this.rafId = requestAnimationFrame((t) => this.loop(t));

    }

    updateWarnaLampu(dt) {
        // Hitung total waktu satu siklus (Hijau + Kuning) x 2 fase, same here, bikin pusing
        const totalSiklus = (KONFIGURASI.waktuLampuHijau + KONFIGURASI.waktuLampuKuning) * 2;

        this.waktuBerjalan = this.waktuBerjalan + dt;
        const waktuSekarang = this.waktuBerjalan % totalSiklus;

        // Variabel penampung warna
        let warnaUtaraSelatan = 'red';
        let warnaTimurBarat = 'red';

        // Fase 1: Utara-Selatan Hijau
        if (waktuSekarang < KONFIGURASI.waktuLampuHijau) {
            warnaUtaraSelatan = 'green';
            warnaTimurBarat = 'red';
        }
        // Fase 2: Utara-Selatan Kuning
        else if (waktuSekarang < (KONFIGURASI.waktuLampuHijau + KONFIGURASI.waktuLampuKuning)) {
            warnaUtaraSelatan = 'yellow';
            warnaTimurBarat = 'red';
        }
        // Fase 3: Timur-Barat Hijau
        else if (waktuSekarang < (KONFIGURASI.waktuLampuHijau * 2 + KONFIGURASI.waktuLampuKuning)) {
            warnaUtaraSelatan = 'red';
            warnaTimurBarat = 'green';
        }
        // Fase 4: Timur-Barat Kuning
        else {
            warnaUtaraSelatan = 'red';
            warnaTimurBarat = 'yellow';
        }

        // Terapkan ke lampu
        this.lampuLampu['utara'].nyalakan(warnaUtaraSelatan);
        this.lampuLampu['selatan'].nyalakan(warnaUtaraSelatan);
        this.lampuLampu['timur'].nyalakan(warnaTimurBarat);
        this.lampuLampu['barat'].nyalakan(warnaTimurBarat);
    }

    // pusing 7 turunan
    munculkanMobil() {
        const daftarNamaArah = ['utara', 'selatan', 'timur', 'barat'];
        // Pilih acak 0 sampai 3
        const acak = Math.floor(Math.random() * daftarNamaArah.length);
        const namaArah = daftarNamaArah[acak];
        const infoArah = DATA_ARAH[namaArah];

        // Cek apakah ada mobil lain yang menghalangi di titik start? make rumus woila
        const adaYangHalangi = this.daftarMobil.find(mobil => {
            const jarakX = mobil.x - infoArah.posisiAwalX;
            const jarakY = mobil.y - infoArah.posisiAwalY;
            const jarak = Math.sqrt((jarakX * jarakX) + (jarakY * jarakY));

            // Kalau jaraknya kurang dari jarak aman, berarti menghalangi
            return jarak < KONFIGURASI.jarakAman;
        });

        if (!adaYangHalangi) {
            const mobilBaru = new Mobil(Date.now(), infoArah);
            this.daftarMobil.push(mobilBaru);
            document.getElementById('car-count').textContent = this.daftarMobil.length;
        }
    }

    cekLogikaMobil(mobil) {
        mobil.sedangBerhenti = false; // Anggap boleh jalan dulu

        const infoArah = mobil.dataArah;
        // Ambil warna lampu di jalur mobil ini
        const warnaLampu = this.lampuLampu[infoArah.nama].statusSekarang;

        let jarakKeGaris = 0;

        // Hitung jarak tergantung arah gerak, yap, down otakku (kind of blank)
        if (infoArah.nama === 'utara') {
            jarakKeGaris = mobil.y - infoArah.garisStop;
        } else if (infoArah.nama === 'selatan') {
            jarakKeGaris = infoArah.garisStop - mobil.y;
        } else if (infoArah.nama === 'timur') {
            jarakKeGaris = infoArah.garisStop - mobil.x;
        } else if (infoArah.nama === 'barat') {
            jarakKeGaris = mobil.x - infoArah.garisStop;
        }

        if (warnaLampu !== 'green' && jarakKeGaris > 0 && jarakKeGaris < 100) {
            if (jarakKeGaris < 20) {
                mobil.sedangBerhenti = true;
                return;
            }
        }

        for (let i = 0; i < this.daftarMobil.length; i++) {
            const mobilLain = this.daftarMobil[i];

            // Jangan cek diri sendiri
            if (mobil === mobilLain) continue;

            // Jangan cek mobil beda jalur
            if (mobil.dataArah.nama !== mobilLain.dataArah.nama) continue;

            let jarakDenganDepan = 0;

            // Hitung jarak (Horizontal atau Vertikal)
            if (infoArah.gerakX !== 0) {
                // Gerak Kanan/Kiri
                jarakDenganDepan = (mobilLain.x - mobil.x) * infoArah.gerakX;
            } else {
                // Gerak Atas/Bawah
                jarakDenganDepan = (mobilLain.y - mobil.y) * infoArah.gerakY;
            }

            // Kalau jarak positif (artinya di depan) DAN kurang dari jarak aman
            if (jarakDenganDepan > 0 && jarakDenganDepan < KONFIGURASI.jarakAman) {
                mobil.sedangBerhenti = true;
                return;
            }
        }
    }
}

new Simulasi();
