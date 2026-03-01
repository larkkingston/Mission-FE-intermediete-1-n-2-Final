import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Header from '../components/Header';
import Footer from '../components/Footer';
import useAuth from '../hooks/useAuth';
import { getKursusById, getKursus } from '../services/api/kursus';
import { formatRupiah, generateBintang } from '../utils/helpers';

// Komponen Bintang
const Bintang = ({ rating }) => (
  <span dangerouslySetInnerHTML={{ __html: generateBintang(rating) }} />
);

// Data dummy review (diperluas untuk semua id yang mungkin)
const dataReviewKursus = {
  1: [
    { 
      nama: 'Gregorius Edrik Lawanto', 
      alumni: 'Alumni Batch 2', 
      review: 'Kursus ini sangat membantu dalam memahami dasar-dasar UX Design. Materi disampaikan dengan jelas dan instruktur sangat berpengalaman. Saya sekarang lebih percaya diri untuk memulai karir di bidang UI/UX.', 
      rating: 4.5, 
      tanggal: '15 Januari 2024',
      avatar: 'https://ui-avatars.com/api/?name=Gregorius+Edrik&background=4CAF50&color=fff'
    },
    { 
      nama: 'Anita Wijaya', 
      alumni: 'Alumni Batch 3', 
      review: 'Materi lengkap dan mudah dipahami. Sangat recommended untuk pemula. Instruktur memberikan banyak contoh nyata yang memudahkan pemahaman.', 
      rating: 5, 
      tanggal: '20 Februari 2024',
      avatar: 'https://ui-avatars.com/api/?name=Anita+Wijaya&background=2196F3&color=fff'
    },
    { 
      nama: 'Rizki Kurniawan', 
      alumni: 'Alumni Batch 4', 
      review: 'Kursusnya bagus, tapi mungkin perlu ditambahkan studi kasus yang lebih kompleks. Secara keseluruhan sangat memuaskan.', 
      rating: 4, 
      tanggal: '5 Maret 2024',
      avatar: 'https://ui-avatars.com/api/?name=Rizki+Kurniawan&background=FF5722&color=fff'
    }
  ],
  2: [
    {
      nama: 'Bambang Sutejo',
      alumni: 'Alumni Batch 3',
      review: 'Kursus ini sangat membantu dalam memahami React dan Next.js. Materi disampaikan step by step sehingga mudah diikuti.',
      rating: 4.8,
      tanggal: '12 April 2024',
      avatar: 'https://ui-avatars.com/api/?name=Bambang+Sutejo&background=FF9800&color=fff'
    }
  ],
  3: [
    {
      nama: 'Dewi Sartika',
      alumni: 'Alumni Batch 5',
      review: 'Desain untuk mobile dijelaskan dengan detail. Sangat cocok bagi yang ingin fokus ke UI/UX mobile.',
      rating: 4.5,
      tanggal: '3 Mei 2024',
      avatar: 'https://ui-avatars.com/api/?name=Dewi+Sartika&background=9C27B0&color=fff'
    }
  ],
  4: [
    { 
      nama: 'Andi Saputra', 
      alumni: 'Alumni Batch 7', 
      review: 'Kursus ini sangat membantu saya memahami digital marketing. Materi disampaikan dengan bahasa yang mudah dimengerti. Saya langsung bisa menerapkan di bisnis saya.', 
      rating: 4.5, 
      tanggal: '1 Mei 2024',
      avatar: 'https://ui-avatars.com/api/?name=Andi+Saputra&background=FF5722&color=fff'
    }
  ],
  5: [
    { 
      nama: 'Dewi Lestari', 
      alumni: 'Alumni Batch 8', 
      review: 'Saya sangat puas dengan kursus ini. Instrukturnya berpengalaman dan memberikan banyak tips praktis yang langsung bisa dipraktekkan.', 
      rating: 5, 
      tanggal: '10 Mei 2024',
      avatar: 'https://ui-avatars.com/api/?name=Dewi+Lestari&background=9C27B0&color=fff'
    }
  ],
  6: [
    { 
      nama: 'Budi Santoso', 
      alumni: 'Alumni Batch 5', 
      review: 'Materi pemasaran digital sangat lengkap, banyak studi kasus nyata. Sangat direkomendasikan! Sekarang saya bisa menerapkan strategi digital marketing di bisnis saya.', 
      rating: 4.8, 
      tanggal: '20 Februari 2024',
      avatar: 'https://ui-avatars.com/api/?name=Budi+Santoso&background=9C27B0&color=fff'
    },
    { 
      nama: 'Siti Aisyah', 
      alumni: 'Alumni Batch 4', 
      review: 'Pembawaan instruktur asik, materinya mudah dipahami. Cocok untuk pemula yang ingin belajar digital marketing dari nol.', 
      rating: 4.5, 
      tanggal: '10 Maret 2024',
      avatar: 'https://ui-avatars.com/api/?name=Siti+Aisyah&background=FF9800&color=fff'
    },
    { 
      nama: 'Joko Widodo', 
      alumni: 'Alumni Batch 6', 
      review: 'Materi up-to-date dan relevan dengan industri. Terima kasih videobelajar! Saya langsung praktek dan hasilnya memuaskan.', 
      rating: 5, 
      tanggal: '5 April 2024',
      avatar: 'https://ui-avatars.com/api/?name=Joko+Widodo&background=795548&color=fff'
    }
  ]
};

// Data dummy materi yang dipelajari
const materiKursus = {
  1: [
    'Introduction to Course 1: Foundations of User Experience Design',
    'The basics of user experience design',
    'Jobs in the field of user experience',
    'The product development life cycle',
    'Universal design, inclusive design, and equity-focused design',
    'Introduction to design sprints',
    'Introduction to UX research',
    'Wireframing and prototyping basics',
    'Usability testing methods'
  ],
  2: [
    'React Hooks dan State Management',
    'Next.js Fundamentals',
    'Routing dan Dynamic Pages',
    'API Routes',
    'Deployment dengan Vercel',
    'Optimasi Performa',
    'Server Side Rendering',
    'Static Site Generation'
  ],
  3: [
    'Mobile Design Principles',
    'UI Design untuk iOS dan Android',
    'Prototyping dengan Figma',
    'Design Systems',
    'Animasi dan Interaksi',
    'User Testing untuk Mobile'
  ],
  4: [
    'Introduction to Digital Marketing',
    'SEO (Search Engine Optimization) fundamentals',
    'Social Media Marketing strategy',
    'Email marketing automation',
    'Google Ads and paid advertising',
    'Content marketing and blogging',
    'Analytics and performance tracking',
    'Marketing funnel optimization',
    'Case studies: real-world campaigns'
  ],
  5: [
    'UI/UX Design Fundamentals',
    'Wireframing dan Prototyping',
    'User Research Methods',
    'Design Thinking',
    'Usability Testing',
    'Portfolio Preparation',
    'Career Tips'
  ],
  6: [
    'Introduction to Digital Marketing',
    'SEO (Search Engine Optimization) fundamentals',
    'Social Media Marketing strategy',
    'Email marketing automation',
    'Google Ads and paid advertising',
    'Content marketing and blogging',
    'Analytics and performance tracking',
    'Marketing funnel optimization',
    'Case studies: real-world campaigns'
  ]
};

const DetailKelas = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [kursus, setKursus] = useState(null);
  const [rekomendasi, setRekomendasi] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [materi, setMateri] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const data = await getKursusById(parseInt(id));
        setKursus(data);

        // Ambil rekomendasi berdasarkan kategori yang sama
        const all = await getKursus();
        const rek = all.filter(k => k.kategori === data.kategori && k.id !== data.id).slice(0, 3);
        setRekomendasi(rek);

        // Ambil materi berdasarkan id kursus (dummy)
        setMateri(materiKursus[data.id] || materiKursus[1]);

        // Ambil review (dummy) dengan fallback ke review id 1 jika tidak ada
        setReviews(dataReviewKursus[data.id] || dataReviewKursus[1]);
      } catch (err) {
        console.error('Gagal memuat detail kursus:', err);
        setError('Gagal memuat data kursus. Silakan coba lagi.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const handleBeli = () => {
    if (!user) {
      navigate('/login');
    } else {
      navigate(`/checkout/${kursus.id}`);
    }
  };

  if (loading) return <div className="loading">Memuat data...</div>;
  if (error) return <div className="error">{error}</div>;
  if (!kursus) return <div className="error">Kursus tidak ditemukan</div>;

  const avgRating = kursus.rating;
  const totalReviews = kursus.jumlah_rating;

  // Perkaya deskripsi jika perlu
  const deskripsiPanjang = kursus.deskripsi + ' ' + 
    'Kursus ini dirancang untuk membantu Anda menguasai keterampilan yang dibutuhkan di industri saat ini. ' +
    'Dengan pendekatan praktis dan studi kasus nyata, Anda akan belajar langsung dari para ahli. ' +
    'Setelah menyelesaikan kursus, Anda akan siap untuk mengambil langkah berikutnya dalam karir Anda.';

  return (
    <>
      <Header />
      <section className="halaman-detail-kelas">
        <div className="kontainer">
          {/* Breadcrumb */}
          <div className="breadcrumb">
            <Link to="/">Beranda</Link> / <Link to="/kelas">Kelas</Link> / <span>{kursus.judul}</span>
          </div>

          {/* Header */}
          <div className="header-detail-kelas">
            <h1>{kursus.judul}</h1>
            <div className="meta-detail-kelas">
              <div className="rating-detail-kelas">
                <Bintang rating={avgRating} />
                <span> {avgRating} ({totalReviews} ulasan)</span>
              </div>
              <div className="durasi-detail-kelas">
                <i className="fas fa-clock"></i> <span>{kursus.durasi} jam</span>
              </div>
              <div className="peserta-detail-kelas">
                <i className="fas fa-users"></i> <span>{totalReviews * 10} peserta</span>
              </div>
            </div>
          </div>

          {/* Grid utama */}
          <div className="grid-detail-kelas">
            {/* Kolom kiri */}
            <div className="kolom-kiri-detail">
              {/* Video preview */}
              <div className="video-preview-detail">
                <div className="video-wrapper">
                  <div className="thumbnail-video">
                    <img src={kursus.gambar} alt="Preview" />
                    <button className="tombol-play-video" onClick={() => alert('Fitur video coming soon')}>
                      <i className="fas fa-play"></i>
                    </button>
                  </div>
                </div>
              </div>

              {/* Deskripsi lengkap */}
              <div className="deskripsi-lengkap-detail">
                <h3>Deskripsi</h3>
                <div>{deskripsiPanjang}</div>
              </div>

              {/* Yang dipelajari */}
              <div className="yang-dipelajari-detail">
                <h3>Kamu akan Mempelajari</h3>
                <ul id="list-yang-dipelajari">
                  {materi.map((item, idx) => (
                    <li key={idx}>{item}</li>
                  ))}
                </ul>
              </div>

              {/* Rating dan Review */}
              <div className="rating-review-detail">
                <h3>Rating dan Review</h3>
                <div className="rating-rata-detail">
                  <div className="nilai-rata-rata">
                    <span className="angka-rata">{avgRating}</span>
                    <div className="bintang-rata">
                      <Bintang rating={avgRating} />
                    </div>
                    <span className="total-rating">{totalReviews} ulasan</span>
                  </div>
                </div>
                <div id="daftar-review-detail">
                  {reviews.map((rev, idx) => (
                    <div key={idx} className="kartu-review-detail">
                      <div className="header-review">
                        <img src={rev.avatar} alt={rev.nama} className="avatar-review" />
                        <div className="info-reviewer">
                          <h5>{rev.nama}</h5>
                          <span className="alumni-review">{rev.alumni}</span>
                        </div>
                        <div className="rating-review">
                          <Bintang rating={rev.rating} />
                          <span className="tanggal-review">{rev.tanggal}</span>
                        </div>
                      </div>
                      <div className="konten-review">
                        <p>{rev.review}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Kolom kanan */}
            <div className="kolom-kanan-detail">
              {/* Kartu pembelian */}
              <div className="kartu-pembelian-detail">
                <div className="harga-detail-kelas">
                  <div className="harga-promo">{formatRupiah(kursus.harga)}</div>
                  <div className="harga-asli">{formatRupiah(kursus.harga * 2)}</div>
                  <div className="diskon-badge">50%</div>
                </div>
                <div className="waktu-promo">
                  <i className="fas fa-clock"></i> Penawaran khusus tersisa 2 hari lagi!
                </div>
                <div className="fitur-termasuk-detail">
                  <h4>Kelas ini Sudah Termasuk</h4>
                  <ul>
                    <li><i className="fas fa-check"></i> Ujian Akhir</li>
                    <li><i className="fas fa-check"></i> 49 Video</li>
                    <li><i className="fas fa-check"></i> Sertifikat</li>
                    <li><i className="fas fa-check"></i> Pretest</li>
                  </ul>
                </div>
                <div className="bahasa-pengantar-detail">
                  <h4>Bahasa Pengantar</h4>
                  <div className="bahasa-item"><i className="fas fa-language"></i> Bahasa Indonesia</div>
                </div>
                <button className="tombol-beli-detail" onClick={handleBeli}>Beli Sekarang</button>
                <button className="tombol-keranjang-detail" onClick={() => alert('Fitur keranjang coming soon')}>
                  <i className="fas fa-shopping-cart"></i> Tambah ke Keranjang
                </button>
                <div className="jaminan-detail">
                  <i className="fas fa-shield-alt"></i> Garansi 30 hari uang kembali
                </div>
              </div>

              {/* Instruktur */}
              <div className="instruktur-detail">
                <h4>Belajar bersama Tutor Professional</h4>
                <div className="kartu-instruktur-detail">
                  <div className="foto-instruktur-detail">
                    <img
                      src={`https://ui-avatars.com/api/?name=${encodeURIComponent(kursus.instruktur)}&background=556B2F&color=fff`}
                      alt="Instructor"
                    />
                  </div>
                  <div className="info-instruktur-detail">
                    <h5>{kursus.instruktur}</h5>
                    <p className="pekerjaan-instruktur-detail">{kursus.pekerjaan || 'Instruktur Profesional'}</p>
                    <p className="deskripsi-instruktur-detail">
                      Instruktur berpengalaman di bidangnya dengan lebih dari 5 tahun pengalaman industri. 
                      Telah melatih ribuan siswa dan aktif sebagai praktisi di perusahaan terkemuka.
                    </p>
                  </div>
                </div>
              </div>

              {/* Rekomendasi */}
              <div className="rekomendasi-detail">
                <h4>Video Pembelajaran Terkait lainnya</h4>
                <p className="subjudul-rekomendasi">Ekspansi Pengetahuan Anda dengan Rekomendasi Spesial Kami!</p>
                <div id="daftar-rekomendasi-detail">
                  {rekomendasi.map((rek) => (
                    <div
                      key={rek.id}
                      className="kartu-rekomendasi-detail"
                      onClick={() => navigate(`/kelas/${rek.id}`)}
                    >
                      <h5>{rek.judul}</h5>
                      <div className="instruktur-rekomendasi">
                        <i className="fas fa-user"></i> {rek.instruktur}
                      </div>
                      <div className="rating-rekomendasi">
                        <Bintang rating={rek.rating} /> ({rek.jumlah_rating})
                      </div>
                      <div className="harga-rekomendasi">{formatRupiah(rek.harga)}</div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <Footer />
    </>
  );
};

export default DetailKelas;