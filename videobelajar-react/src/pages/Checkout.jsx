import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import useAuth from '../hooks/useAuth';
import { getKursusById } from '../services/api/kursus';
import { createPesanan } from '../services/api/pesanan';
import { addKelasSaya } from '../services/api/kelasSaya';
import { formatRupiah } from '../utils/helpers';

const Checkout = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [kursus, setKursus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [metode, setMetode] = useState('bca');
  const [nomorVA, setNomorVA] = useState('');
  const [waktu, setWaktu] = useState(50 * 60 + 65); // 50 menit 65 detik

  useEffect(() => {
    const fetchKursus = async () => {
      try {
        setLoading(true);
        const data = await getKursusById(id);
        setKursus(data);
        generateVA('bca');
      } catch (err) {
        console.error('Gagal mengambil kursus:', err);
        setError('Gagal memuat data kursus. Silakan coba lagi.');
      } finally {
        setLoading(false);
      }
    };
    fetchKursus();
  }, [id]);

  useEffect(() => {
    const timer = setInterval(() => {
      setWaktu(prev => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const generateVA = (met) => {
    let va = '';
    switch (met) {
      case 'bca': va = '11739 08' + Math.floor(Math.random() * 10000000000).toString().padStart(10, '0'); break;
      case 'mandiri': va = '88608 08' + Math.floor(Math.random() * 10000000000).toString().padStart(10, '0'); break;
      case 'bri': va = '12888 08' + Math.floor(Math.random() * 10000000000).toString().padStart(10, '0'); break;
      default: va = 'Virtual Account';
    }
    setNomorVA(va);
  };

  const handleMetodeChange = (met) => {
    setMetode(met);
    generateVA(met);
  };

  const formatWaktu = () => {
    const menit = Math.floor(waktu / 60);
    const detik = waktu % 60;
    return `${menit.toString().padStart(2, '0')}:${detik.toString().padStart(2, '0')}`;
  };

  const handleBayar = async () => {
    if (!kursus) {
      alert('Data kursus belum tersedia');
      return;
    }
    if (!user) {
      alert('Silakan login terlebih dahulu');
      navigate('/login');
      return;
    }

    try {
      setLoading(true);
      // Simulasi random success
      const success = Math.random() > 0.3;
      const total = kursus.harga + 7000;
      const invoice = `INV/${Date.now()}`;

      if (success) {
        // Simpan pesanan
        const pesanan = {
          user_id: user.id,
          kursus_id: kursus.id,
          invoice,
          tanggal: new Date().toISOString(),
          status: 'berhasil',
          total_harga: total
        };
        await createPesanan(pesanan);

        // Tambahkan ke kelas_saya
        const kelasSaya = {
          user_id: user.id,
          kursus_id: kursus.id,
          progress: 0,
          modul_selesai: 0,
          modul_total: 16, // dummy
          status: 'berjalan'
        };
        await addKelasSaya(kelasSaya);

        navigate('/pembayaran-berhasil', { state: { invoice, total, metode } });
      } else {
        alert('Pembayaran gagal, silakan coba lagi.');
      }
    } catch (err) {
      console.error('Error saat memproses pembayaran:', err);
      alert('Terjadi kesalahan: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div className="loading">Memuat data...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!kursus) return <div className="error">Kursus tidak ditemukan</div>;

  return (
    <>
      <Header />
      <section className="halaman-checkout">
        <div className="kontainer">
          {/* progress dan timer, dll */}
          <div className="progress-checkout">
            <div className="step-checkout aktif">
              <span className="step-number">1</span>
              <span className="step-label">Pilih Metode</span>
            </div>
            <div className="step-checkout">
              <span className="step-number">2</span>
              <span className="step-label">Bayar</span>
            </div>
            <div className="step-checkout">
              <span className="step-number">3</span>
              <span className="step-label">Selesai</span>
            </div>
          </div>
          <div className="timer-checkout">
            <i className="fas fa-clock"></i> Selesaikan pemesanan dalam <span>{formatWaktu()}</span>
          </div>
          <div className="grid-checkout">
            <div className="kolom-kiri-checkout">
              <h2>Metode Pembayaran</h2>
              <div className="metode-pembayaran-item aktif">
                <div className="header-metode">
                  <i className={`fas ${metode === 'bca' || metode === 'mandiri' || metode === 'bri' ? 'fa-university' : 'fa-wallet'}`}></i>
                  <div>
                    <h4>Bayar Melalui {metode.toUpperCase()}</h4>
                    <div className="nomor-va">
                      <span>{nomorVA}</span>
                      <button className="tombol-salin" onClick={() => navigator.clipboard.writeText(nomorVA.replace(/\s/g, ''))}>
                        <i className="fas fa-copy"></i> Salin
                      </button>
                    </div>
                  </div>
                </div>
                <div className="tata-cara-pembayaran">
                  <p>Transfer ke nomor Virtual Account di atas.</p>
                </div>
              </div>
              <div className="pilihan-metode-lain">
                <h4>Ganti Metode Pembayaran</h4>
                <div className="grid-metode-lain">
                  <div className={`metode-lain-item ${metode === 'bca' ? 'aktif' : ''}`} onClick={() => handleMetodeChange('bca')}>
                    <i className="fas fa-university"></i> <span>BCA VA</span>
                  </div>
                  <div className={`metode-lain-item ${metode === 'mandiri' ? 'aktif' : ''}`} onClick={() => handleMetodeChange('mandiri')}>
                    <i className="fas fa-university"></i> <span>Mandiri VA</span>
                  </div>
                  <div className={`metode-lain-item ${metode === 'bri' ? 'aktif' : ''}`} onClick={() => handleMetodeChange('bri')}>
                    <i className="fas fa-university"></i> <span>BRI VA</span>
                  </div>
                  <div className={`metode-lain-item ${metode === 'gopay' ? 'aktif' : ''}`} onClick={() => handleMetodeChange('gopay')}>
                    <i className="fas fa-wallet"></i> <span>GoPay</span>
                  </div>
                  <div className={`metode-lain-item ${metode === 'ovo' ? 'aktif' : ''}`} onClick={() => handleMetodeChange('ovo')}>
                    <i className="fas fa-wallet"></i> <span>OVO</span>
                  </div>
                  <div className={`metode-lain-item ${metode === 'dana' ? 'aktif' : ''}`} onClick={() => handleMetodeChange('dana')}>
                    <i className="fas fa-wallet"></i> <span>DANA</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="kolom-kanan-checkout">
              <h2>Ringkasan Pesanan</h2>
              <div className="ringkasan-checkout">
                <div className="item-ringkasan">
                  <span>{kursus.judul}</span>
                  <span>{formatRupiah(kursus.harga)}</span>
                </div>
                <div className="item-ringkasan">
                  <span>Biaya Admin</span>
                  <span>Rp 7.000</span>
                </div>
                <div className="total-ringkasan">
                  <span>Total Pembayaran</span>
                  <span>{formatRupiah(kursus.harga + 7000)}</span>
                </div>
              </div>
              <div className="kartu-kelas-checkout">
                <h4>{kursus.judul}</h4>
                <div className="harga-kelas-checkout">
                  <span className="harga-promo-checkout">{formatRupiah(kursus.harga)}</span>
                  <span className="harga-asli-checkout">{formatRupiah(kursus.harga * 2)}</span>
                  <span className="diskon-checkout">50%</span>
                </div>
                <div className="fitur-termasuk-checkout">
                  <h5>Kelas ini Sudah Termasuk</h5>
                  <ul>
                    <li><i className="fas fa-check"></i> Ujian Akhir</li>
                    <li><i className="fas fa-check"></i> 49 Video</li>
                    <li><i className="fas fa-check"></i> Sertifikat</li>
                  </ul>
                </div>
                <div className="bahasa-checkout">
                  <h5>Bahasa Pengantar</h5>
                  <div className="bahasa-item-checkout"><i className="fas fa-language"></i> Bahasa Indonesia</div>
                </div>
              </div>
              <button className="tombol-bayar-checkout" onClick={handleBayar} disabled={loading}>
                {loading ? 'Memproses...' : 'Bayar Sekarang'}
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
};

export default Checkout;