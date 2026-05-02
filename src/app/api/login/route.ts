import { NextRequest, NextResponse } from 'next/server'

const GAS_URL = 'https://script.google.com/macros/s/AKfycbxB7ItiCuGkfEQFbsWZY99fUTsiZTBqKgQEkKWZQ5VD_cUkSBwEmG5qR3Snbdgt446oAA/exec'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { password } = body

    if (!password) {
      return NextResponse.json({ 
        success: false, 
        error: 'Password harus diisi' 
      }, { status: 400 })
    }

    // Call Google Apps Script dengan POST untuk mengirim password secara aman
    const response = await fetch(GAS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'loginUser',
        password: password
      })
    })
    const data = await response.json()

    console.log('Login response from GAS:', data)

    if (data.success) {
      return NextResponse.json({
        success: true,
        message: data.message,
        nama: data.nama || 'User',
        status: data.status || '',
        isAdmin: data.isAdmin || false
      })
    } else {
      return NextResponse.json({
        success: false,
        error: data.error || 'Login gagal'
      }, { status: 401 })
    }
  } catch (error) {
    console.error('Login error:', error)
    return NextResponse.json({ 
      success: false, 
      error: 'Terjadi kesalahan saat login' 
    }, { status: 500 })
  }
}
