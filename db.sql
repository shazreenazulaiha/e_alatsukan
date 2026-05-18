-- Pangkalan Data: `e_alatsukan`
CREATE DATABASE IF NOT EXISTS `e_alatsukan`;
USE `e_alatsukan`;

-- Struktur jadual untuk `pengguna`
CREATE TABLE IF NOT EXISTS `pengguna` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `password` varchar(255) NOT NULL,
  `nama_penuh` varchar(100) NOT NULL,
  `peranan` varchar(20) NOT NULL DEFAULT 'Peminjam',
  `avatar` varchar(255) DEFAULT NULL,
  `tarikh_dicipta` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Data dummy pengguna (admin & pelajar)
INSERT INTO `pengguna` (`username`, `password`, `nama_penuh`, `peranan`) VALUES
('admin', 'password', 'Admin Sistem', 'Admin'),
('pelajar', 'password', 'rere', 'Peminjam');

-- Struktur jadual untuk `inventori`
CREATE TABLE IF NOT EXISTS `inventori` (
  `id` varchar(20) NOT NULL,
  `nama_alatan` varchar(100) NOT NULL,
  `kategori` varchar(50) NOT NULL,
  `jumlah_stok` int(11) NOT NULL DEFAULT 0,
  `stok_tersedia` int(11) NOT NULL DEFAULT 0,
  `lokasi` varchar(100) DEFAULT NULL,
  `imej_url` varchar(255) DEFAULT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'Aktif',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Struktur jadual untuk `tempahan`
CREATE TABLE IF NOT EXISTS `tempahan` (
  `id` varchar(20) NOT NULL,
  `pengguna_username` varchar(50) NOT NULL,
  `inventori_id` varchar(20) NOT NULL,
  `kuantiti` int(11) NOT NULL DEFAULT 1,
  `tarikh_pinjam` date NOT NULL,
  `tarikh_pulang` date NOT NULL,
  `tujuan` text NOT NULL,
  `status` varchar(20) NOT NULL DEFAULT 'Pending',
  `admin_pelulus` varchar(50) DEFAULT NULL,
  `tarikh_mohon` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Struktur jadual untuk `log_aktiviti`
CREATE TABLE IF NOT EXISTS `log_aktiviti` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tindakan` varchar(100) NOT NULL,
  `keterangan` text NOT NULL,
  `jenis_log` varchar(20) NOT NULL,
  `pelaku` varchar(50) NOT NULL,
  `masa` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Struktur jadual untuk `log_masuk`
CREATE TABLE IF NOT EXISTS `log_masuk` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `username` varchar(50) NOT NULL,
  `ip_address` varchar(45) DEFAULT NULL,
  `peranti` varchar(100) DEFAULT NULL,
  `status` varchar(20) NOT NULL,
  `masa` timestamp DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
