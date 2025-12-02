# Bakul Tani Backend Server

Ini adalah kode backend server untuk aplikasi Bakul Tani. Backend ini memungkinkan data tersinkronisasi antar perangkat yang berbeda.

## Prasyarat
Pastikan Anda sudah menginstal **Node.js** di komputer Anda.

## Cara Menjalankan

1.  Buka terminal/command prompt.
2.  Masuk ke folder backend ini:
    ```bash
    cd backend
    ```
3.  Instal dependensi:
    ```bash
    npm install
    ```
4.  Jalankan server:
    ```bash
    npm start
    ```
    Server akan berjalan di `http://localhost:5000`.

## Menghubungkan Frontend ke Backend
Saat ini Frontend masih menggunakan `localStorage` (Mode Offline/Demo). Untuk menghubungkannya ke server ini, Anda perlu melakukan refactor pada file `context/AppContext.tsx` di Frontend untuk menggunakan `fetch()` atau `axios` ke alamat `http://localhost:5000/api/...` alih-alih menyimpan ke state lokal.
