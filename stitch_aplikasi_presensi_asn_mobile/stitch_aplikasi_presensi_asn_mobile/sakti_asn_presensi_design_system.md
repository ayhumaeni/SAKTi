---
name: "SAKTI ASN Presensi"
description: "Sistem desain aplikasi mobile presensi, kinerja, tunjangan, dan penilaian 360 ASN berbasis kepercayaan publik yang bersih dan terstruktur."
---

## Overview

SAKTI (Sistem Absensi, Kinerja Dan Tunjangan Terintegrasi) adalah sistem desain untuk aplikasi mobile ASN (Aparatur Sipil Negara). Desain ini mengedepankan kejelasan informasi, keterbacaan tinggi di luar maupun dalam ruangan, serta nuansa birokrasi modern yang ramah dan terpercaya. Pendekatan visual menggunakan **Modern Civic Utility** dengan dominasi warna putih bersih, permukaan abu-abu kebiruan yang lembut, serta biru institusional sebagai jangkar identitas dan navigasi utama.

## Colors

Palet warna menggunakan **Biru Institusional** sebagai warna primer untuk header lengkung, tombol aksi utama, dan status aktif navigasi, dipadukan dengan **Hijau Terverifikasi** untuk status disetujui/hadir, **Kuning Amber** untuk status menunggu/belum dinilai, dan **Merah Peringatan** untuk status absen atau pembatalan.

- **Primary & Primary Container:** Menjadi identitas utama aplikasi pada header, tombol aksi primer (`Masuk`, `Unggah File`, `Tambah`), dan indikator tab aktif.
- **Secondary:** Menandakan status positif seperti `Disetujui`, `Diverifikasi`, `Hadir`, dan tombol `Simpan`.
- **Warning & Error:** Memberikan sinyal status `Belum Dinilai`, `Cuti`, `Absen`, dan tombol `Kembali` / `Batal & Tutup`.

```yaml
colors:
  brand-blue: "#1C8AE3"
  brand-green: "#27B85C"
  brand-amber: "#D97707"
  brand-red: "#EE3E38"
  light:
    primary: "#1170E9"
    on-primary: "#FFFFFF"
    primary-container: "#1170E9"
    on-primary-container: "#FFFFFF"
    secondary: "#006D34"
    on-secondary: "#FFFFFF"
    secondary-container: "#C4FFCC"
    on-secondary-container: "#003918"
    tertiary: "#853B00"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#FFE4D6"
    on-tertiary-container: "#532200"
    error: "#B81F15"
    on-error: "#FFFFFF"
    error-container: "#FFDAD5"
    on-error-container: "#690001"
    warning: "#904D00"
    on-warning: "#FFFFFF"
    warning-container: "#FFDCC3"
    on-warning-container: "#2F1500"
    background: "#F4F6FA"
    on-background: "#191C21"
    surface: "#F4F6FA"
    surface-dim: "#D8DAE2"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F2F3FB"
    surface-container: "#ECEDF6"
    surface-container-high: "#E6E8F0"
    surface-container-highest: "#E1E2EA"
    on-surface: "#191C21"
    surface-variant: "#DDE2F0"
    on-surface-variant: "#414752"
    outline: "#727783"
    outline-variant: "#C1C6D4"
    inverse-surface: "#2E3037"
    inverse-on-surface: "#EFF0F9"
    inverse-primary: "#A8C8FF"
  dark:
    primary: "#A8C8FF"
    on-primary: "#003062"
    primary-container: "#1170E9"
    on-primary-container: "#FFFFFF"
    secondary: "#74DC8E"
    on-secondary: "#003918"
    secondary-container: "#005226"
    on-secondary-container: "#D5FFD8"
    tertiary: "#FFB68C"
    on-tertiary: "#532200"
    tertiary-container: "#753400"
    on-tertiary-container: "#FFE4D6"
    error: "#FFB4A8"
    on-error: "#690001"
    error-container: "#930001"
    on-error-container: "#FFDAD5"
    warning: "#FFB77D"
    on-warning: "#4D2600"
    warning-container: "#6E3900"
    on-warning-container: "#FFDCC3"
    background: "#101319"
    on-background: "#E1E2EA"
    surface: "#101319"
    surface-dim: "#101319"
    surface-bright: "#363940"
    surface-container-lowest: "#0B0E14"
    surface-container-low: "#191C21"
    surface-container: "#1D2026"
    surface-container-high: "#272A30"
    surface-container-highest: "#32353B"
    on-surface: "#E1E2EA"
    surface-variant: "#414752"
    on-surface-variant: "#C1C6D4"
    outline: "#8B919E"
    outline-variant: "#414752"
    inverse-surface: "#E1E2EA"
    inverse-on-surface: "#2E3037"
    inverse-primary: "#005EB4"
```

## Typography

Tipografi menggunakan **Red Hat Text** untuk judul dan angka jam/statistik agar tampil tegas dan proporsional, dipadukan dengan **Instrument Sans** untuk label, formulir, dan daftar data yang padat agar mudah dipindai, serta **Red Hat Mono** untuk NIP dan stempel waktu.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Text"
    fontSize: 40px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Red Hat Text"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Red Hat Text"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 36px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Red Hat Text"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Red Hat Text"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Red Hat Text"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-md:
    fontFamily: "Red Hat Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Tata letak menggunakan **Fluid Grid** mobile-first dengan lebar kanvas 390px, margin halaman 16px (`page-margin`), dan jarak antar kartu 12px–16px. Skala spasi berbasis kelipatan 4px menjaga keselarasan vertikal antara header, kartu informasi, daftar pegawai/kinerja, serta bilah navigasi bawah 5 tab.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

Hierarki visual mengandalkan **Surface Contrast & Soft Ambient Shadows**: latar belakang `light-surface` (`#F4F6FA`) memisahkan kartu-kartu `light-surface-container-lowest` (`#FFFFFF`) yang diberi bayangan lembut (`shadow-sm` / `shadow-md`) tanpa garis tepi tebal. Header biru melengkung di bagian atas halaman Login, Beranda, dan Profil memberikan kedalaman berlapis dengan kartu utama yang mengambang sedikit menumpuk batas lengkungan.

## Shapes

Bahasa bentuk bersifat ramah dan modern dengan sudut membulat konsisten: kartu menggunakan `rounded-lg` (16px) hingga `rounded-xl` (20px), kolom input dan kartu daftar menggunakan `rounded-md` (12px), sementara tombol aksi utama, tombol filter, dan lencana status menggunakan `rounded-full` (pill shape).

```yaml
rounded:
  sm: 8px
  DEFAULT: 12px
  md: 14px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transisi antarmuka berjalan cepat dan fungsional untuk menjaga efisiensi kerja ASN. Perubahan status tombol dan tab terjadi dalam 120ms, sedangkan kemunculan modal verifikasi wajah atau lembar detail berlangsung dalam 220ms dengan kurva decelerate.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Nada Bahasa:** Formal, ringkas, dan jelas dalam Bahasa Indonesia baku pemerintahan.
- **Kapitalisasi:** Title Case untuk judul halaman, tombol aksi (`Masuk`, `Dinas Luar`, `Tambah Output Kerja`), dan label menu; Sentence case untuk pertanyaan penilaian BerAKHLAK dan petunjuk pengisian.
- **Format Data:** Tanggal menggunakan format Indonesia (`06 Desember 2026` atau `21-05-2026` pada rentang pengajuan), jam menggunakan format 24 jam (`20 : 25 : 34`), NIP ditampilkan utuh 18 digit dengan `tabular-nums`, dan nominal TPP menggunakan format `Rp 310.000`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
