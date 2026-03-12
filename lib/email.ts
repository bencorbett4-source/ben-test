import { Resend } from 'resend'

function getResend() {
  return new Resend(process.env.RESEND_API_KEY || 'placeholder')
}
const FROM = process.env.RESEND_FROM_EMAIL || 'noreply@lastmanstanding.app'
const APP_URL = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

export async function sendPickReminderEmail(
  to: string,
  name: string,
  leagueName: string,
  leagueId: string,
  gameweek: number,
  deadline: string
) {
  const deadlineDate = new Date(deadline).toLocaleString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  })

  await getResend().emails.send({
    from: FROM,
    to,
    subject: `⚽ Reminder: Make your GW${gameweek} pick for ${leagueName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #f1f5f9; padding: 32px; border-radius: 12px;">
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="color: #22c55e; font-size: 28px; margin: 0;">⚽ Last Man Standing</h1>
        </div>
        <h2 style="color: #f1f5f9;">Hi ${name},</h2>
        <p style="color: #94a3b8; font-size: 16px; line-height: 1.6;">
          Don't forget to make your pick for <strong style="color: #f1f5f9;">${leagueName}</strong> — Gameweek ${gameweek}.
        </p>
        <p style="color: #94a3b8; font-size: 16px;">
          ⏰ Deadline: <strong style="color: #fbbf24;">${deadlineDate}</strong>
        </p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${APP_URL}/leagues/${leagueId}/pick"
             style="background: #22c55e; color: #000; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 16px;">
            Make Your Pick Now →
          </a>
        </div>
        <p style="color: #475569; font-size: 14px; text-align: center;">
          If you don't pick, you'll be automatically eliminated.
        </p>
      </div>
    `,
  })
}

export async function sendResultEmail(
  to: string,
  name: string,
  leagueName: string,
  leagueId: string,
  gameweek: number,
  teamPicked: string,
  survived: boolean,
  activePlayers: number
) {
  const subject = survived
    ? `✅ You survived GW${gameweek} in ${leagueName}!`
    : `❌ You've been eliminated from ${leagueName}`

  const statusColor = survived ? '#22c55e' : '#ef4444'
  const statusText = survived ? '✅ SURVIVED' : '❌ ELIMINATED'
  const message = survived
    ? `You picked <strong>${teamPicked}</strong> and they won! You're through to the next round. There are <strong>${activePlayers} players</strong> left in the league.`
    : `You picked <strong>${teamPicked}</strong> but they didn't win. Better luck next time!`

  await getResend().emails.send({
    from: FROM,
    to,
    subject,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #f1f5f9; padding: 32px; border-radius: 12px;">
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="color: #22c55e; font-size: 28px; margin: 0;">⚽ Last Man Standing</h1>
        </div>
        <h2 style="color: #f1f5f9;">Hi ${name},</h2>
        <div style="background: #1e293b; border-radius: 8px; padding: 20px; margin: 24px 0; text-align: center;">
          <div style="font-size: 24px; font-weight: 700; color: ${statusColor};">${statusText}</div>
          <div style="color: #94a3b8; margin-top: 8px;">Gameweek ${gameweek} — ${leagueName}</div>
        </div>
        <p style="color: #94a3b8; font-size: 16px; line-height: 1.6;">${message}</p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${APP_URL}/leagues/${leagueId}"
             style="background: #22c55e; color: #000; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 16px;">
            View League Standings →
          </a>
        </div>
      </div>
    `,
  })
}

export async function sendLeagueInviteEmail(
  to: string,
  inviterName: string,
  leagueName: string,
  inviteCode: string
) {
  await getResend().emails.send({
    from: FROM,
    to,
    subject: `⚽ ${inviterName} invited you to ${leagueName}`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; background: #0f172a; color: #f1f5f9; padding: 32px; border-radius: 12px;">
        <div style="text-align: center; margin-bottom: 32px;">
          <h1 style="color: #22c55e; font-size: 28px; margin: 0;">⚽ Last Man Standing</h1>
        </div>
        <h2 style="color: #f1f5f9;">You've been invited!</h2>
        <p style="color: #94a3b8; font-size: 16px; line-height: 1.6;">
          <strong style="color: #f1f5f9;">${inviterName}</strong> has invited you to join
          <strong style="color: #f1f5f9;">${leagueName}</strong> on Last Man Standing.
        </p>
        <p style="color: #94a3b8; font-size: 16px;">
          Pick one Premier League team to win each week. If they win, you survive. If they lose or draw, you're out!
        </p>
        <div style="text-align: center; margin: 32px 0;">
          <a href="${APP_URL}/join/${inviteCode}"
             style="background: #22c55e; color: #000; padding: 14px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 16px;">
            Join the League →
          </a>
        </div>
        <p style="color: #475569; font-size: 14px; text-align: center;">
          Or use invite code: <strong style="color: #f1f5f9;">${inviteCode}</strong>
        </p>
      </div>
    `,
  })
}
