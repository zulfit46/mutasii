import { NextRequest, NextResponse } from 'next/server'

const GAS_URL = 'https://script.google.com/macros/s/AKfycbxB7ItiCuGkfEQFbsWZY99fUTsiZTBqKgQEkKWZQ5VD_cUkSBwEmG5qR3Snbdgt446oAA/exec'

// Default rombel options sebagai fallback
const DEFAULT_ROMBEL_OPTIONS = [
  '10 AKL 1', '10 AKL 2', '10 AKL 3',
  '10 Kuliner 1', '10 Kuliner 2',
  '10 MPLB 1', '10 MPLB 2', '10 MPLB 3',
  '10 PMS 1', '10 PMS 2', '10 PMS 3',
  '10 TJKT 1', '10 TJKT 2', '10 TJKT 3',
  '10 ULP',
  '11 AKL 1', '11 AKL 2', '11 AKL 3', '11 AKL 4',
  '11 Kuliner 1', '11 Kuliner 2',
  '11 MPLB 1', '11 MPLB 2', '11 MPLB 3', '11 MPLB 4',
  '11 PMS 1', '11 PMS 2', '11 PMS 3',
  '11 TJKT 1', '11 TJKT 2', '11 TJKT 3', '11 TJKT 4',
  '11 ULP',
  '12 AKL 1', '12 AKL 2', '12 AKL 3',
  '12 Kuliner 1', '12 Kuliner 2',
  '12 MPLB 1', '12 MPLB 2', '12 MPLB 3',
  '12 PMS 1', '12 PMS 2',
  '12 TJKT 1', '12 TJKT 2', '12 TJKT 3',
  '12 ULP',
]

// Helper function untuk fetch dengan timeout
async function fetchWithTimeout(url: string, options: RequestInit = {}, timeout = 10000) {
  const controller = new AbortController()
  const id = setTimeout(() => controller.abort(), timeout)
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    })
    clearTimeout(id)
    return response
  } catch (error) {
    clearTimeout(id)
    throw error
  }
}

// GET - Fetch all mutasi masuk or rombel options
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const action = searchParams.get('action')
    
    if (action === 'getRombel') {
      try {
        const response = await fetchWithTimeout(`${GAS_URL}?action=getRombel`, {}, 8000)
        const data = await response.json()
        
        // Jika data berhasil dan ada data, return data tersebut
        if (data.success && data.data && Array.isArray(data.data) && data.data.length > 0) {
          return NextResponse.json(data)
        }
        
        // Jika tidak ada data, return default options
        return NextResponse.json({ success: true, data: DEFAULT_ROMBEL_OPTIONS })
      } catch (fetchError) {
        console.error('Error fetching rombel from GAS, using default:', fetchError)
        // Return default options jika gagal fetch dari GAS
        return NextResponse.json({ success: true, data: DEFAULT_ROMBEL_OPTIONS })
      }
    }
    
    // Default: get all mutasi masuk
    const response = await fetchWithTimeout(`${GAS_URL}?action=getMasuk`, {}, 15000)
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching data:', error)
    return NextResponse.json([])
  }
}

// POST - Add new mutasi masuk
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Mapping field names dari camelCase ke snake_case
    const payload = {
      action: 'addMasuk',
      nisn: body.nisn,
      nama_siswa: body.namaSiswa,
      provinsi: body.provinsi,
      kab_kota: body.kabKota,
      kecamatan: body.kecamatan,
      nama_sekolah: body.namaSekolah,
      rombel_tujuan: body.rombelTujuan,
    }
    
    const response = await fetchWithTimeout(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }, 15000)
    
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error saving mutasi masuk:', error)
    return NextResponse.json({ error: 'Gagal menyimpan data' }, { status: 500 })
  }
}

// DELETE - Delete mutasi masuk
export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const row = searchParams.get('row')
    
    if (!row) {
      return NextResponse.json({ success: false, error: 'Row tidak ditemukan' }, { status: 400 })
    }
    
    const response = await fetchWithTimeout(`${GAS_URL}?action=deleteMasuk&row=${row}`, {}, 15000)
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error deleting mutasi masuk:', error)
    return NextResponse.json({ success: false, error: 'Gagal menghapus data' }, { status: 500 })
  }
}

// PUT - Update mutasi masuk
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Mapping field names dari camelCase ke snake_case
    const payload = {
      action: 'updateMasuk',
      row: body.row,
      nisn: body.nisn,
      nama_siswa: body.namaSiswa,
      provinsi: body.provinsi,
      kab_kota: body.kabKota,
      kecamatan: body.kecamatan,
      nama_sekolah: body.namaSekolah,
      rombel_tujuan: body.rombelTujuan,
      ket: body.ket,
    }
    
    const response = await fetchWithTimeout(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }, 15000)
    
    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error updating mutasi masuk:', error)
    return NextResponse.json({ error: 'Gagal mengupdate data' }, { status: 500 })
  }
}
