import { NextResponse } from 'next/server'

const TELEGRAM_BOT_TOKEN = '8798086610:AAHTiioEb5YqjiEU6K6YFAWdf0f-zmpyp-I'
const TELEGRAM_CHAT_ID = '1027594762'

export async function GET() {
  try {
    const message = `🔔 TEST NOTIFIKASI

✅ Bot Telegram SMKN 1 Palopo berfungsi dengan baik!

📅 Waktu: ${new Date().toLocaleString('id-ID', { timeZone: 'Asia/Makassar' })}

— Sistem Mutasi Siswa`

    const response = await fetch(
      `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          chat_id: TELEGRAM_CHAT_ID,
          text: message,
          parse_mode: 'HTML'
        })
      }
    )

    const result = await response.json()

    if (!result.ok) {
      return NextResponse.json({ 
        success: false, 
        error: result.description,
        chat_id: TELEGRAM_CHAT_ID
      })
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Notifikasi test terkirim ke Telegram!',
      result 
    })
  } catch (error) {
    return NextResponse.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    })
  }
}
