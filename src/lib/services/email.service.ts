/**
 * Mock email service for MVP.
 * In production, this would use Resend, SendGrid, etc.
 */

export async function sendPasswordResetEmail(email: string, token: string) {
  const resetLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/reset-password?token=${token}`;
  
  console.log('====================================');
  console.log(`[EMAIL MOCK] Password Reset Email`);
  console.log(`To: ${email}`);
  console.log(`Link: ${resetLink}`);
  console.log('====================================');
}

export async function sendVerificationEmail(email: string, token: string) {
  const verifyLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/verify-email?token=${token}`;
  
  console.log('====================================');
  console.log(`[EMAIL MOCK] Email Verification`);
  console.log(`To: ${email}`);
  console.log(`Link: ${verifyLink}`);
  console.log('====================================');
}

export async function sendTeamInviteEmail(email: string, token: string, inviterName: string) {
  const inviteLink = `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/accept-invite?token=${token}`;
  
  console.log('====================================');
  console.log(`[EMAIL MOCK] Team Invitation`);
  console.log(`To: ${email}`);
  console.log(`From: ${inviterName}`);
  console.log(`Link: ${inviteLink}`);
  console.log('====================================');
}
